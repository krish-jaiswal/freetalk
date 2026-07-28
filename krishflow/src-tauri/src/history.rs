use rusqlite::{Connection, params};
use std::path::PathBuf;
use crate::state::TranscriptionRecord;

pub struct HistoryStore {
    conn: Connection,
}

impl HistoryStore {
    pub fn new() -> Result<Self, String> {
        let db_path = get_db_path()?;

        if let Some(parent) = db_path.parent() {
            std::fs::create_dir_all(parent)
                .map_err(|e| format!("Failed to create data directory: {}", e))?;
        }

        let conn = Connection::open(&db_path)
            .map_err(|e| format!("Failed to open database: {}", e))?;

        conn.execute_batch(
            "CREATE TABLE IF NOT EXISTS transcriptions (
                id TEXT PRIMARY KEY,
                text TEXT NOT NULL,
                raw_text TEXT,
                timestamp INTEGER NOT NULL,
                duration_ms INTEGER NOT NULL DEFAULT 0,
                engine TEXT NOT NULL DEFAULT 'offline',
                model TEXT NOT NULL DEFAULT '',
                language TEXT NOT NULL DEFAULT 'en',
                application TEXT,
                tags TEXT NOT NULL DEFAULT '[]',
                is_favorite INTEGER NOT NULL DEFAULT 0
            );

            CREATE INDEX IF NOT EXISTS idx_timestamp ON transcriptions(timestamp);
            CREATE INDEX IF NOT EXISTS idx_text ON transcriptions(text);
            CREATE INDEX IF NOT EXISTS idx_favorite ON transcriptions(is_favorite);

            CREATE VIRTUAL TABLE IF NOT EXISTS transcriptions_fts USING fts5(
                text, raw_text, content='transcriptions', content_rowid='rowid'
            );

            CREATE TRIGGER IF NOT EXISTS transcriptions_ai AFTER INSERT ON transcriptions BEGIN
                INSERT INTO transcriptions_fts(rowid, text, raw_text)
                VALUES (new.rowid, new.text, new.raw_text);
            END;

            CREATE TRIGGER IF NOT EXISTS transcriptions_ad AFTER DELETE ON transcriptions BEGIN
                INSERT INTO transcriptions_fts(transcriptions_fts, rowid, text, raw_text)
                VALUES ('delete', old.rowid, old.text, old.raw_text);
            END;

            CREATE TRIGGER IF NOT EXISTS transcriptions_au AFTER UPDATE ON transcriptions BEGIN
                INSERT INTO transcriptions_fts(transcriptions_fts, rowid, text, raw_text)
                VALUES ('delete', old.rowid, old.text, old.raw_text);
                INSERT INTO transcriptions_fts(rowid, text, raw_text)
                VALUES (new.rowid, new.text, new.raw_text);
            END;",
        )
        .map_err(|e| format!("Failed to initialize database: {}", e))?;

        Ok(Self { conn })
    }

    pub fn save_record(&self, record: &TranscriptionRecord) -> Result<(), String> {
        let tags = serde_json::to_string(&record.tags).unwrap_or_default();
        self.conn.execute(
            "INSERT OR REPLACE INTO transcriptions
            (id, text, raw_text, timestamp, duration_ms, engine, model, language, application, tags, is_favorite)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)",
            params![
                record.id,
                record.text,
                record.raw_text,
                record.timestamp,
                record.duration_ms,
                format!("{:?}", record.engine).to_lowercase(),
                record.model,
                record.language,
                record.application,
                tags,
                record.is_favorite as i32,
            ],
        )
        .map_err(|e| format!("Failed to save record: {}", e))?;
        Ok(())
    }

    pub fn get_records(&self, limit: usize, offset: usize) -> Result<Vec<TranscriptionRecord>, String> {
        let mut stmt = self.conn.prepare(
            "SELECT id, text, raw_text, timestamp, duration_ms, engine, model, language, application, tags, is_favorite
             FROM transcriptions ORDER BY timestamp DESC LIMIT ?1 OFFSET ?2",
        )
        .map_err(|e| format!("Failed to prepare query: {}", e))?;

        let records = stmt
            .query_map(params![limit as i64, offset as i64], |row| {
                let tags_str: String = row.get(9)?;
                let tags: Vec<String> = serde_json::from_str(&tags_str).unwrap_or_default();
                Ok(TranscriptionRecord {
                    id: row.get(0)?,
                    text: row.get(1)?,
                    raw_text: row.get(2)?,
                    timestamp: row.get(3)?,
                    duration_ms: row.get(4)?,
                    engine: match row.get::<_, String>(5)?.as_str() {
                        "cloud" => crate::state::TranscriptionEngine::Cloud,
                        _ => crate::state::TranscriptionEngine::Offline,
                    },
                    model: row.get(6)?,
                    language: row.get(7)?,
                    application: row.get(8)?,
                    tags,
                    is_favorite: row.get::<_, i32>(10)? != 0,
                })
            })
            .map_err(|e| format!("Query failed: {}", e))?
            .filter_map(|r| r.ok())
            .collect();

        Ok(records)
    }

    pub fn get_record(&self, id: &str) -> Result<TranscriptionRecord, String> {
        self.conn
            .query_row(
                "SELECT id, text, raw_text, timestamp, duration_ms, engine, model, language, application, tags, is_favorite
                 FROM transcriptions WHERE id = ?1",
                params![id],
                |row| {
                    let tags_str: String = row.get(9)?;
                    let tags: Vec<String> = serde_json::from_str(&tags_str).unwrap_or_default();
                    Ok(TranscriptionRecord {
                        id: row.get(0)?,
                        text: row.get(1)?,
                        raw_text: row.get(2)?,
                        timestamp: row.get(3)?,
                        duration_ms: row.get(4)?,
                        engine: match row.get::<_, String>(5)?.as_str() {
                            "cloud" => crate::state::TranscriptionEngine::Cloud,
                            _ => crate::state::TranscriptionEngine::Offline,
                        },
                        model: row.get(6)?,
                        language: row.get(7)?,
                        application: row.get(8)?,
                        tags,
                        is_favorite: row.get::<_, i32>(10)? != 0,
                    })
                },
            )
            .map_err(|e| format!("Record not found: {}", e))
    }

    pub fn get_all(&self) -> Result<Vec<TranscriptionRecord>, String> {
        self.get_records(usize::MAX, 0)
    }

    pub fn search(&self, query: &str) -> Result<Vec<TranscriptionRecord>, String> {
        let mut stmt = self.conn.prepare(
            "SELECT t.id, t.text, t.raw_text, t.timestamp, t.duration_ms, t.engine, t.model, t.language, t.application, t.tags, t.is_favorite
             FROM transcriptions t
             JOIN transcriptions_fts fts ON t.rowid = fts.rowid
             WHERE transcriptions_fts MATCH ?1
             ORDER BY rank
             LIMIT 100",
        )
        .map_err(|e| format!("Failed to prepare search: {}", e))?;

        let records = stmt
            .query_map(params![query], |row| {
                let tags_str: String = row.get(9)?;
                let tags: Vec<String> = serde_json::from_str(&tags_str).unwrap_or_default();
                Ok(TranscriptionRecord {
                    id: row.get(0)?,
                    text: row.get(1)?,
                    raw_text: row.get(2)?,
                    timestamp: row.get(3)?,
                    duration_ms: row.get(4)?,
                    engine: match row.get::<_, String>(5)?.as_str() {
                        "cloud" => crate::state::TranscriptionEngine::Cloud,
                        _ => crate::state::TranscriptionEngine::Offline,
                    },
                    model: row.get(6)?,
                    language: row.get(7)?,
                    application: row.get(8)?,
                    tags,
                    is_favorite: row.get::<_, i32>(10)? != 0,
                })
            })
            .map_err(|e| format!("Search failed: {}", e))?
            .filter_map(|r| r.ok())
            .collect();

        Ok(records)
    }

    pub fn delete_record(&self, id: &str) -> Result<(), String> {
        self.conn
            .execute("DELETE FROM transcriptions WHERE id = ?1", params![id])
            .map_err(|e| format!("Failed to delete record: {}", e))?;
        Ok(())
    }

    pub fn clear_all(&self) -> Result<(), String> {
        self.conn
            .execute("DELETE FROM transcriptions", [])
            .map_err(|e| format!("Failed to clear history: {}", e))?;
        Ok(())
    }
}

fn get_db_path() -> Result<PathBuf, String> {
    let dir = dirs::data_dir()
        .ok_or("Could not find data directory")?
        .join("KrishFlow");

    std::fs::create_dir_all(&dir)
        .map_err(|e| format!("Failed to create data directory: {}", e))?;

    Ok(dir.join("history.db"))
}
