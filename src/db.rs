use std::fs;
use std::path::Path;
use std::sync::{Arc, Mutex};
use std::time::{SystemTime, UNIX_EPOCH};

use argon2::password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString};
use argon2::Argon2;
use rand::RngCore;
use rusqlite::{params, Connection, OptionalExtension};

#[derive(Clone, serde::Serialize)]
pub struct AuthUser {
    pub id: i64,
    pub name: String,
    pub email: String,
}

pub enum RegisterError {
    DuplicateEmail,
    Db(rusqlite::Error),
}

#[derive(Clone)]
pub struct WaitlistDb {
    conn: Arc<Mutex<Connection>>,
}

#[derive(Debug)]
pub enum InsertResult {
    Added { count: i64 },
    Duplicate { count: i64 },
}

impl WaitlistDb {
    pub fn open(db_path: &Path) -> Result<Self, rusqlite::Error> {
        if let Some(parent) = db_path.parent() {
            let _ = fs::create_dir_all(parent);
        }

        let conn = Connection::open(db_path)?;
        conn.pragma_update(None, "journal_mode", "WAL")?;
        conn.pragma_update(None, "busy_timeout", 5000)?;

        conn.execute_batch(
            "CREATE TABLE IF NOT EXISTS waitlist (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                email      TEXT NOT NULL UNIQUE COLLATE NOCASE,
                source     TEXT NOT NULL DEFAULT 'unknown',
                created_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS feedback (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                rating     INTEGER NOT NULL DEFAULT 5,
                email      TEXT,
                message    TEXT NOT NULL,
                created_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS users (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                name          TEXT NOT NULL,
                email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
                password_hash TEXT NOT NULL,
                created_at    INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token      TEXT PRIMARY KEY,
                user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL
            );",
        )?;

        Ok(Self {
            conn: Arc::new(Mutex::new(conn)),
        })
    }

    pub fn insert(&self, email: &str, source: &str) -> Result<InsertResult, rusqlite::Error> {
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs() as i64;

        let conn = self.conn.lock().expect("waitlist db mutex poisoned");

        let affected = conn.execute(
            "INSERT OR IGNORE INTO waitlist (email, source, created_at) VALUES (?1, ?2, ?3)",
            params![email, source, now],
        )?;

        let count: i64 = conn.query_row("SELECT COUNT(*) FROM waitlist", [], |row| row.get(0))?;

        if affected == 0 {
            Ok(InsertResult::Duplicate { count })
        } else {
            Ok(InsertResult::Added { count })
        }
    }

    pub fn insert_feedback(
        &self,
        rating: u8,
        email: Option<&str>,
        message: &str,
    ) -> Result<i64, rusqlite::Error> {
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs() as i64;
        let clamped_rating = rating.clamp(1, 5) as i64;
        let conn = self.conn.lock().expect("waitlist db mutex poisoned");
        conn.execute(
            "INSERT INTO feedback (rating, email, message, created_at) VALUES (?1, ?2, ?3, ?4)",
            params![clamped_rating, email, message, now],
        )?;
        Ok(conn.last_insert_rowid())
    }

    pub fn register_user(
        &self,
        name: &str,
        email: &str,
        password: &str,
    ) -> Result<(AuthUser, String), RegisterError> {
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs() as i64;

        let mut salt_bytes = [0u8; 16];
        rand::thread_rng().fill_bytes(&mut salt_bytes);
        let salt = SaltString::encode_b64(&salt_bytes).expect("valid salt bytes");
        let hash = Argon2::default()
            .hash_password(password.as_bytes(), &salt)
            .expect("argon2 hash failed")
            .to_string();

        let conn = self.conn.lock().expect("waitlist db mutex poisoned");
        let affected = conn
            .execute(
                "INSERT OR IGNORE INTO users (name, email, password_hash, created_at) VALUES (?1, ?2, ?3, ?4)",
                params![name, email, hash, now],
            )
            .map_err(RegisterError::Db)?;

        if affected == 0 {
            return Err(RegisterError::DuplicateEmail);
        }

        let user_id = conn.last_insert_rowid();
        let token = generate_session_token();
        let expires_at = now + 60 * 60 * 24 * 30; // 30 days

        conn.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?1, ?2, ?3)",
            params![token, user_id, expires_at],
        )
        .map_err(RegisterError::Db)?;

        Ok((
            AuthUser {
                id: user_id,
                name: name.to_string(),
                email: email.to_string(),
            },
            token,
        ))
    }

    pub fn login_user(
        &self,
        email: &str,
        password: &str,
    ) -> Result<Option<(AuthUser, String)>, rusqlite::Error> {
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs() as i64;

        let conn = self.conn.lock().expect("waitlist db mutex poisoned");
        let row: Option<(i64, String, String, String)> = conn
            .query_row(
                "SELECT id, name, email, password_hash FROM users WHERE email = ?1",
                params![email],
                |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)),
            )
            .optional()?;

        let Some((id, name, stored_email, stored_hash)) = row else {
            return Ok(None);
        };

        let Ok(parsed) = PasswordHash::new(&stored_hash) else {
            return Ok(None);
        };
        if Argon2::default()
            .verify_password(password.as_bytes(), &parsed)
            .is_err()
        {
            return Ok(None);
        }

        let token = generate_session_token();
        let expires_at = now + 60 * 60 * 24 * 30;
        conn.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?1, ?2, ?3)",
            params![token, id, expires_at],
        )?;

        Ok(Some((
            AuthUser {
                id,
                name,
                email: stored_email,
            },
            token,
        )))
    }

    pub fn get_session_user(&self, token: &str) -> Result<Option<AuthUser>, rusqlite::Error> {
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs() as i64;

        let conn = self.conn.lock().expect("waitlist db mutex poisoned");
        conn.query_row(
            "SELECT u.id, u.name, u.email
             FROM sessions s
             JOIN users u ON u.id = s.user_id
             WHERE s.token = ?1 AND s.expires_at > ?2",
            params![token, now],
            |r| {
                Ok(AuthUser {
                    id: r.get(0)?,
                    name: r.get(1)?,
                    email: r.get(2)?,
                })
            },
        )
        .optional()
    }

    pub fn delete_session(&self, token: &str) -> Result<(), rusqlite::Error> {
        let conn = self.conn.lock().expect("waitlist db mutex poisoned");
        conn.execute("DELETE FROM sessions WHERE token = ?1", params![token])?;
        Ok(())
    }
}

fn generate_session_token() -> String {
    let mut bytes = [0u8; 32];
    rand::thread_rng().fill_bytes(&mut bytes);
    let mut hex = String::with_capacity(64);
    for b in bytes {
        use std::fmt::Write;
        let _ = write!(&mut hex, "{b:02x}");
    }
    hex
}

pub fn is_valid_email(raw: &str) -> bool {
    let email = raw.trim();
    if email.len() < 5 || email.len() > 254 || email.contains(char::is_whitespace) {
        return false;
    }
    let Some((local, domain)) = email.split_once('@') else {
        return false;
    };
    if local.is_empty() || domain.is_empty() || domain.contains('@') {
        return false;
    }
    let Some((host, tld)) = domain.rsplit_once('.') else {
        return false;
    };
    !host.is_empty()
        && !host.starts_with('.')
        && !host.ends_with('.')
        && tld.len() >= 2
        && tld.chars().all(|c| c.is_ascii_alphabetic())
}
