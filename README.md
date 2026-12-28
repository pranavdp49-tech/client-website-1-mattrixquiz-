# MatrixQuiz — Launch Website (`matrixquiz-rust`)

Official launch website for **MatrixQuiz** (by **Mevronix**), built with **Rust**, **Axum**, **Askama**, and **SQLite**.

> Turn your notes into a complete AI study kit — scan textbook pages, drop screenshots, upload `.docx` files, or paste raw text to generate flashcards, MCQ quizzes, and structured Smart Notes.

![Rust](https://img.shields.io/badge/Rust-2024%20Edition-orange?style=flat-square&logo=rust)
![Axum](https://img.shields.io/badge/Axum-0.8-22c55e?style=flat-square)
![Askama](https://img.shields.io/badge/Askama-0.14-34e0a1?style=flat-square)
![SQLite](https://img.shields.io/badge/SQLite-bundled-003B57?style=flat-square&logo=sqlite)

---

## Screenshots

### Hero & Global Launch Globe (Light Mode)
![MatrixQuiz Hero — Light Mode](docs/screenshots/hero-light.png)

### Hero & Global Launch Globe (Legacy Dark Mode)
![MatrixQuiz Hero — Dark Mode](docs/screenshots/hero-dark.png)

### Interactive Quiz & 3D Flashcards
![MatrixQuiz Interactive Quiz and 3D Flashcards](docs/screenshots/quiz-and-flashcards.png)

### Pricing & Paywall (Dark Mode)
![MatrixQuiz Pricing and Paywall](docs/screenshots/pricing-dark.png)

---

## Highlights

- **Fast Rust SSR Backend:** Powered by `axum` + `askama` templates with gzip & Brotli compression (`tower-http`).
- **Dual Visual Themes:** Clean **Light Mode** and **Legacy Emerald Dark Mode** with floating pill navigation and an interactive WebGL globe (`cobe.esm.js`).
- **Interactive Study Demos:** Try the adaptive MCQ quiz (with instant feedback) and swipeable/flippable 3D flashcards with Web Audio readout right on the landing page.
- **Launch Countdown & Pricing / Paywall:** Pre-launch countdown timer, Monthly / Yearly (`Save 40%`) billing toggle, tier switcher (`Starter`, `MatrixQuiz Pro`, `Exam Pass`), and interactive Pro paywall button.
- **Built-in SQLite Persistence:** Bundled `rusqlite` database for waitlist signups, feedback submissions, and user auth (`argon2` password hashing).
- **Google Play Compliance Pages:** Dedicated `/privacy`, `/terms`, `/delete-account`, and `/support` routes.

---

## Routes & API Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Main MatrixQuiz launch landing page |
| `GET` | `/privacy` | Privacy Policy |
| `GET` | `/terms` | Terms of Service |
| `GET` | `/delete-account` | Account & Data Deletion instructions |
| `GET` | `/support` | Support & Contact page |
| `GET` | `/health` | Health check (`ok`) |
| `POST` | `/api/waitlist` | Save waitlist email signup to SQLite |
| `POST` | `/api/feedback` | Submit user feedback |
| `POST` | `/api/auth/register` | Register a new account (`argon2`) |
| `POST` | `/api/auth/login` | Log in to an existing account |
| `POST` | `/api/auth/logout` | Log out of the current session |
| `GET` | `/api/auth/me` | Fetch the current authenticated user |

---

## Project Structure

```text
.
├── Cargo.toml                  # Dependencies & release profile
├── Cargo.lock
├── docs/
│   └── screenshots/            # README screenshots
├── src/
│   ├── main.rs                 # Axum server, routes & API handlers
│   ├── config.rs               # Site settings, launch toggle & pricing tiers
│   ├── data.rs                 # Quiz questions, flashcards, import modes & FAQ
│   └── db.rs                   # SQLite waitlist, feedback & auth store
├── templates/
│   ├── base.html               # Shared layout, navbar & footer
│   ├── home.html               # Landing page template
│   └── legal.html              # Legal & support page template
└── static/
    ├── css/styles.css          # Light & dark themes, animations & components
    ├── js/app.js               # Quiz, flashcards, modals, pricing & theme logic
    ├── js/globe.js             # Interactive global launch globe
    ├── vendor/cobe.esm.js      # Bundled Cobe WebGL globe library
    └── img/                    # Logo, favicon & app WebP screenshots
```

---

## Quick Start

### Prerequisites
- [Rust toolchain](https://rustup.rs/) (edition `2024`)

### Run locally
```bash
git clone https://github.com/pranavdp49-tech/client-website-1-mattrixquiz-.git
cd client-website-1-mattrixquiz-
cargo run
```
The server starts on **`http://127.0.0.1:8080`**.

### Release build
```bash
cargo build --release
./target/release/matrixquiz-rust
```

### Environment Variables
| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8080` | Port to bind the HTTP server on |
| `MATRIXQUIZ_DB` | `data/waitlist.db` | Path to the SQLite database file |

---

## Configuration

Update launch details, Google Play URL, contact email, and final pricing tiers in [`src/config.rs`](src/config.rs):
- Flip `is_live` to `true` when MatrixQuiz goes live on Google Play.
- Replace `None` values in `PRICING_TIERS` (`price_monthly` / `price_yearly`) once final launch prices are set.

---

Built by **Mevronix** · MatrixQuiz
