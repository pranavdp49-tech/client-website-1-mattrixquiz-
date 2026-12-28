mod config;
mod data;
mod db;

use std::net::SocketAddr;
use std::path::PathBuf;

use askama::Template;
use axum::extract::State;
use axum::http::{header, HeaderValue, StatusCode};
use axum::response::{Html, IntoResponse, Response};
use axum::routing::{get, post};
use axum::{Json, Router};
use serde::{Deserialize, Serialize};
use tower_http::compression::CompressionLayer;
use tower_http::services::ServeDir;
use tower_http::set_header::SetResponseHeaderLayer;

use crate::config::{COMPARISON_ROWS, PRICING_TIERS, SITE_CONFIG, ComparisonRow, PricingTier, SiteConfig};
use crate::data::{
    APP_GALLERY, CAROUSEL_COLUMNS, FAQ_ITEMS, HERO_FLASHCARDS, IMPORT_MODES,
    QUICK_PRACTICE_QUESTIONS, CarouselFeature, FaqItem, GalleryShot, ImportMode,
};
use crate::db::{is_valid_email, InsertResult, WaitlistDb};

#[derive(Clone)]
struct AppState {
    db: WaitlistDb,
    quiz_json: String,
    flashcards_json: String,
}

#[derive(Template)]
#[template(path = "home.html")]
struct HomeTemplate<'a> {
    cfg: &'static SiteConfig,
    carousel_columns: &'static [&'static [CarouselFeature]],
    import_modes: &'static [ImportMode],
    gallery: &'static [GalleryShot],
    tiers: &'static [PricingTier],
    comparison_rows: &'static [ComparisonRow],
    faq_items: &'static [FaqItem],
    quiz_json: &'a str,
    flashcards_json: &'a str,
    pro_price_yearly: &'static str,
    pro_price_monthly: &'static str,
    page_title: &'static str,
    meta_description: &'static str,
    is_home: bool,
}

#[derive(Template)]
#[template(path = "legal.html")]
struct LegalTemplate {
    cfg: &'static SiteConfig,
    route_key: &'static str,
    title: &'static str,
    updated: &'static str,
    page_title: &'static str,
    meta_description: &'static str,
    is_home: bool,
}

fn render_template<T: Template>(tpl: &T) -> Response {
    match tpl.render() {
        Ok(html) => Html(html).into_response(),
        Err(err) => {
            eprintln!("template render error: {err}");
            (StatusCode::INTERNAL_SERVER_ERROR, "Template render error").into_response()
        }
    }
}

async fn home(State(state): State<AppState>) -> Response {
    let pro = &PRICING_TIERS[1];
    let tpl = HomeTemplate {
        cfg: &SITE_CONFIG,
        carousel_columns: CAROUSEL_COLUMNS,
        import_modes: IMPORT_MODES,
        gallery: APP_GALLERY,
        tiers: PRICING_TIERS,
        comparison_rows: COMPARISON_ROWS,
        faq_items: FAQ_ITEMS,
        quiz_json: &state.quiz_json,
        flashcards_json: &state.flashcards_json,
        pro_price_yearly: pro.price_yearly.unwrap_or("₹—"),
        pro_price_monthly: pro.price_monthly.unwrap_or("₹—"),
        page_title: "MatrixQuiz — Turn Your Notes into an AI Study Kit",
        meta_description: "MatrixQuiz turns scans, images, Docx files, and pasted notes into interactive flashcards, adaptive quizzes, and smart notes. Launching on Google Play.",
        is_home: true,
    };
    render_template(&tpl)
}

async fn privacy() -> Response {
    render_template(&LegalTemplate {
        cfg: &SITE_CONFIG,
        route_key: "privacy",
        title: "Privacy Policy",
        updated: "December 26, 2026",
        page_title: "Privacy Policy — MatrixQuiz",
        meta_description: "How MatrixQuiz processes study materials, account data, and waitlist signups.",
        is_home: false,
    })
}

async fn terms() -> Response {
    render_template(&LegalTemplate {
        cfg: &SITE_CONFIG,
        route_key: "terms",
        title: "Terms of Service",
        updated: "December 26, 2026",
        page_title: "Terms of Service — MatrixQuiz",
        meta_description: "Terms of Service for using the MatrixQuiz Android app and website.",
        is_home: false,
    })
}

async fn delete_account() -> Response {
    render_template(&LegalTemplate {
        cfg: &SITE_CONFIG,
        route_key: "delete-account",
        title: "Account & Data Deletion",
        updated: "December 26, 2026",
        page_title: "Account & Data Deletion — MatrixQuiz",
        meta_description: "Request permanent deletion of your MatrixQuiz account and study sets.",
        is_home: false,
    })
}

async fn support() -> Response {
    render_template(&LegalTemplate {
        cfg: &SITE_CONFIG,
        route_key: "support",
        title: "Support & Contact",
        updated: "December 26, 2026",
        page_title: "Support & Contact — MatrixQuiz",
        meta_description: "Reach the MatrixQuiz team for support, feedback, or bug reports.",
        is_home: false,
    })
}

#[derive(Deserialize)]
struct WaitlistRequest {
    email: String,
    #[serde(default)]
    source: String,
}

#[derive(Serialize)]
struct WaitlistResponse {
    ok: bool,
    status: &'static str,
    message: &'static str,
    #[serde(skip_serializing_if = "Option::is_none")]
    count: Option<i64>,
}

async fn api_waitlist(
    State(state): State<AppState>,
    Json(payload): Json<WaitlistRequest>,
) -> Response {
    let email = payload.email.trim().to_ascii_lowercase();
    if !is_valid_email(&email) {
        return (
            StatusCode::BAD_REQUEST,
            Json(WaitlistResponse {
                ok: false,
                status: "invalid_email",
                message: "Please enter a valid email address.",
                count: None,
            }),
        )
            .into_response();
    }

    let source_clean: String = payload
        .source
        .trim()
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-')
        .take(48)
        .collect();
    let source = if source_clean.is_empty() {
        "unknown"
    } else {
        &source_clean
    };

    match state.db.insert(&email, source) {
        Ok(InsertResult::Added { count }) => (
            StatusCode::CREATED,
            Json(WaitlistResponse {
                ok: true,
                status: "added",
                message: "You're on the list!",
                count: Some(count),
            }),
        )
            .into_response(),
        Ok(InsertResult::Duplicate { count }) => (
            StatusCode::OK,
            Json(WaitlistResponse {
                ok: true,
                status: "duplicate",
                message: "Already on the list!",
                count: Some(count),
            }),
        )
            .into_response(),
        Err(err) => {
            eprintln!("waitlist db error: {err}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(WaitlistResponse {
                    ok: false,
                    status: "error",
                    message: "Could not save your email right now.",
                    count: None,
                }),
            )
                .into_response()
        }
    }
}

async fn health() -> &'static str {
    "ok"
}

#[tokio::main]
async fn main() {
    let db_path = std::env::var("MATRIXQUIZ_DB")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from("data/waitlist.db"));

    let db = WaitlistDb::open(&db_path).expect("failed to initialize SQLite waitlist DB");
    let quiz_json = serde_json::to_string(QUICK_PRACTICE_QUESTIONS)
        .expect("failed to serialize quiz questions");
    let flashcards_json = serde_json::to_string(HERO_FLASHCARDS)
        .expect("failed to serialize flashcards");

    let state = AppState { db, quiz_json, flashcards_json };

    let static_router = Router::new()
        .fallback_service(ServeDir::new("static"))
        .layer(SetResponseHeaderLayer::if_not_present(
            header::CACHE_CONTROL,
            HeaderValue::from_static("public, max-age=86400"),
        ));

    let app = Router::new()
        .route("/", get(home))
        .route("/privacy", get(privacy))
        .route("/terms", get(terms))
        .route("/delete-account", get(delete_account))
        .route("/support", get(support))
        .route("/api/waitlist", post(api_waitlist))
        .route("/health", get(health))
        .nest("/static", static_router)
        .layer(CompressionLayer::new())
        .with_state(state);

    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|s| s.parse().ok())
        .unwrap_or(8080);

    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("failed to bind TCP listener");

    println!("MatrixQuiz Rust server listening on http://{addr}");

    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal())
        .await
        .expect("server error");
}

async fn shutdown_signal() {
    let _ = tokio::signal::ctrl_c().await;
    println!("Shutting down cleanly...");
}
