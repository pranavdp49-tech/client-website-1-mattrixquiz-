use std::fs;
use std::path::Path;
use std::sync::{Arc, Mutex};
use std::time::{SystemTime, UNIX_EPOCH};

use rusqlite::{params, Connection};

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
