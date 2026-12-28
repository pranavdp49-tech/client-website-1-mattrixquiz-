mod config;
mod data;
mod db;

use std::net::SocketAddr;
use std::path::PathBuf;

use askama::Template;
use axum::extract::State;
use axum::http::{header, HeaderMap, HeaderValue, StatusCode};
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
use crate::db::{is_valid_email, AuthUser, InsertResult, RegisterError, WaitlistDb};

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

#[derive(Deserialize)]
struct FeedbackRequest {
    #[serde(default = "default_rating")]
    rating: u8,
    #[serde(default)]
    email: String,
    message: String,
}

fn default_rating() -> u8 {
    5
}

#[derive(Serialize)]
struct FeedbackResponse {
    ok: bool,
    message: &'static str,
}

async fn api_feedback(
    State(state): State<AppState>,
    Json(payload): Json<FeedbackRequest>,
) -> Response {
    let msg = payload.message.trim();
    if msg.is_empty() {
        return (
            StatusCode::BAD_REQUEST,
            Json(FeedbackResponse {
                ok: false,
                message: "Please write a short message first.",
            }),
        )
            .into_response();
    }
    let clean_msg: String = msg.chars().take(1000).collect();

    let raw_email = payload.email.trim().to_ascii_lowercase();
    let email_opt = if raw_email.is_empty() {
        None
    } else if is_valid_email(&raw_email) {
        Some(raw_email)
    } else {
        return (
            StatusCode::BAD_REQUEST,
            Json(FeedbackResponse {
                ok: false,
                message: "Please enter a valid email or leave it blank.",
            }),
        )
            .into_response();
    };

    match state
        .db
        .insert_feedback(payload.rating, email_opt.as_deref(), &clean_msg)
    {
        Ok(_) => (
            StatusCode::CREATED,
            Json(FeedbackResponse {
                ok: true,
                message: "Thanks for your feedback!",
            }),
        )
            .into_response(),
        Err(err) => {
            eprintln!("feedback db error: {err}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(FeedbackResponse {
                    ok: false,
                    message: "Could not save feedback right now.",
                }),
            )
                .into_response()
        }
    }
}

#[derive(Deserialize)]
struct RegisterRequest {
    name: String,
    email: String,
    password: String,
}

#[derive(Deserialize)]
struct LoginRequest {
    email: String,
    password: String,
}

#[derive(Serialize)]
struct AuthResponse {
    ok: bool,
    message: &'static str,
    #[serde(skip_serializing_if = "Option::is_none")]
    user: Option<AuthUser>,
}

const SESSION_COOKIE: &str = "mq_session";

fn extract_cookie(headers: &HeaderMap, name: &str) -> Option<String> {
    let cookie_header = headers.get(header::COOKIE)?.to_str().ok()?;
    for part in cookie_header.split(';') {
        let trimmed = part.trim();
        if let Some(val) = trimmed.strip_prefix(&format!("{name}=")) {
            if !val.is_empty() {
                return Some(val.to_string());
            }
        }
    }
    None
}

fn build_session_cookie(token: &str) -> HeaderValue {
    HeaderValue::from_str(&format!(
        "{SESSION_COOKIE}={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={}",
        60 * 60 * 24 * 30
    ))
    .expect("valid cookie header")
}

fn clear_session_cookie() -> HeaderValue {
    HeaderValue::from_static("mq_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0")
}

async fn api_register(
    State(state): State<AppState>,
    Json(payload): Json<RegisterRequest>,
) -> Response {
    let name: String = payload.name.trim().chars().take(60).collect();
    if name.len() < 2 {
        return (
            StatusCode::BAD_REQUEST,
            Json(AuthResponse {
                ok: false,
                message: "Please enter your name (at least 2 characters).",
                user: None,
            }),
        )
            .into_response();
    }

    let email = payload.email.trim().to_ascii_lowercase();
    if !is_valid_email(&email) {
        return (
            StatusCode::BAD_REQUEST,
            Json(AuthResponse {
                ok: false,
                message: "Please enter a valid email address.",
                user: None,
            }),
        )
            .into_response();
    }

    if payload.password.len() < 6 {
        return (
            StatusCode::BAD_REQUEST,
            Json(AuthResponse {
                ok: false,
                message: "Password must be at least 6 characters.",
                user: None,
            }),
        )
            .into_response();
    }

    match state.db.register_user(&name, &email, &payload.password) {
        Ok((user, token)) => {
            let mut resp = (
                StatusCode::CREATED,
                Json(AuthResponse {
                    ok: true,
                    message: "Account created!",
                    user: Some(user),
                }),
            )
                .into_response();
            resp.headers_mut()
                .insert(header::SET_COOKIE, build_session_cookie(&token));
            resp
        }
        Err(RegisterError::DuplicateEmail) => (
            StatusCode::CONFLICT,
            Json(AuthResponse {
                ok: false,
                message: "An account with this email already exists.",
                user: None,
            }),
        )
            .into_response(),
        Err(RegisterError::Db(err)) => {
            eprintln!("register db error: {err}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(AuthResponse {
                    ok: false,
                    message: "Could not create account right now.",
                    user: None,
                }),
            )
                .into_response()
        }
    }
}

async fn api_login(
    State(state): State<AppState>,
    Json(payload): Json<LoginRequest>,
) -> Response {
    let email = payload.email.trim().to_ascii_lowercase();
    if !is_valid_email(&email) || payload.password.is_empty() {
        return (
            StatusCode::BAD_REQUEST,
            Json(AuthResponse {
                ok: false,
                message: "Enter your email and password.",
                user: None,
            }),
        )
            .into_response();
    }

    match state.db.login_user(&email, &payload.password) {
        Ok(Some((user, token))) => {
            let mut resp = (
                StatusCode::OK,
                Json(AuthResponse {
                    ok: true,
                    message: "Welcome back!",
                    user: Some(user),
                }),
            )
                .into_response();
            resp.headers_mut()
                .insert(header::SET_COOKIE, build_session_cookie(&token));
            resp
        }
        Ok(None) => (
            StatusCode::UNAUTHORIZED,
            Json(AuthResponse {
                ok: false,
                message: "Invalid email or password.",
                user: None,
            }),
        )
            .into_response(),
        Err(err) => {
            eprintln!("login db error: {err}");
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(AuthResponse {
                    ok: false,
                    message: "Could not sign in right now.",
                    user: None,
                }),
            )
                .into_response()
        }
    }
}

async fn api_logout(State(state): State<AppState>, headers: HeaderMap) -> Response {
    if let Some(token) = extract_cookie(&headers, SESSION_COOKIE) {
        let _ = state.db.delete_session(&token);
    }
    let mut resp = (
        StatusCode::OK,
        Json(AuthResponse {
            ok: true,
            message: "Signed out.",
            user: None,
        }),
    )
        .into_response();
    resp.headers_mut()
        .insert(header::SET_COOKIE, clear_session_cookie());
    resp
}

async fn api_me(State(state): State<AppState>, headers: HeaderMap) -> Response {
    let user = extract_cookie(&headers, SESSION_COOKIE)
        .and_then(|token| state.db.get_session_user(&token).ok().flatten());
    Json(AuthResponse {
        ok: user.is_some(),
        message: if user.is_some() {
            "Signed in."
        } else {
            "Not signed in."
        },
        user,
    })
    .into_response()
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
        .route("/api/feedback", post(api_feedback))
        .route("/api/auth/register", post(api_register))
        .route("/api/auth/login", post(api_login))
        .route("/api/auth/logout", post(api_logout))
        .route("/api/auth/me", get(api_me))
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
