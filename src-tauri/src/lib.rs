use serde::Serialize;
use serde_json::Value;
use std::io::Write;
use std::path::{Path, PathBuf};

/// Response payload for the `ping` health command.
///
/// Mirrors `PingResponse` in `src/infrastructure/tauri.ts`; this pair is
/// the Phase 0 proof of the typed TypeScript <-> Rust contract (SDD §2.5).
#[derive(Debug, Serialize)]
pub struct PingResponse {
    pub status: &'static str,
    pub app: &'static str,
    pub version: &'static str,
}

#[tauri::command]
fn ping() -> PingResponse {
    PingResponse {
        status: "ok",
        app: "Resume Studio",
        version: env!("CARGO_PKG_VERSION"),
    }
}

/// Load a `.cv.json` document file. Rust only checks `schemaVersion`;
/// full validation is the frontend Zod schema (DECISIONS.md D-011).
fn load_from(path: &Path) -> Result<Value, String> {
    let raw = std::fs::read_to_string(path)
        .map_err(|e| format!("Could not read {}: {e}", path.display()))?;
    let value: Value = serde_json::from_str(&raw)
        .map_err(|e| format!("{} is not valid JSON: {e}", path.display()))?;
    let version = value.get("schemaVersion").and_then(Value::as_u64);
    if version != Some(1) {
        return Err(format!(
            "Unsupported schemaVersion {:?} in {} (expected 1)",
            value.get("schemaVersion"),
            path.display()
        ));
    }
    Ok(value)
}

/// Atomically save a document: write `<path>.tmp`, back the previous
/// file up to `<path>.bak`, then rename over the target.
fn save_to(path: &Path, content: &Value) -> Result<(), String> {
    let pretty = serde_json::to_string_pretty(content)
        .map_err(|e| format!("Could not serialize document: {e}"))?;
    if let Some(parent) = path.parent()
        && !parent.as_os_str().is_empty()
    {
        std::fs::create_dir_all(parent)
            .map_err(|e| format!("Could not create {}: {e}", parent.display()))?;
    }
    let tmp: PathBuf = format!("{}.tmp", path.display()).into();
    let backup: PathBuf = format!("{}.bak", path.display()).into();
    {
        let mut file = std::fs::File::create(&tmp)
            .map_err(|e| format!("Could not write {}: {e}", tmp.display()))?;
        file.write_all(pretty.as_bytes())
            .and_then(|()| file.sync_all())
            .map_err(|e| format!("Could not write {}: {e}", tmp.display()))?;
    }
    if path.exists() {
        std::fs::copy(path, &backup)
            .map_err(|e| format!("Could not back up {}: {e}", path.display()))?;
        // Windows rename does not reliably replace an existing file.
        std::fs::remove_file(path)
            .map_err(|e| format!("Could not replace {}: {e}", path.display()))?;
    }
    std::fs::rename(&tmp, path).map_err(|e| {
        format!(
            "Could not save {}: {e} (temporary file left at {})",
            path.display(),
            tmp.display()
        )
    })
}

#[tauri::command]
fn load_document(path: String) -> Result<Value, String> {
    load_from(Path::new(&path))
}

#[tauri::command]
fn save_document(path: String, content: Value) -> Result<(), String> {
    save_to(Path::new(&path), &content)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Debug console: none needed in code. Debug builds (console-subsystem
    // exe, see main.rs) get WebView DevTools automatically via F12/right-click
    // inspect; production must have no debug surface (OpenDM pattern, D-010).
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![ping, load_document, save_document])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use std::time::{SystemTime, UNIX_EPOCH};

    #[test]
    fn ping_reports_ok_status_and_package_version() {
        let response = ping();
        assert_eq!(response.status, "ok");
        assert_eq!(response.app, "Resume Studio");
        assert_eq!(response.version, env!("CARGO_PKG_VERSION"));
    }

    fn temp_path(name: &str) -> PathBuf {
        let nanos = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0);
        std::env::temp_dir().join(format!(
            "resume-studio-{name}-{}-{nanos}.cv.json",
            std::process::id()
        ))
    }

    #[test]
    fn save_then_load_round_trips_and_keeps_backup() {
        let path = temp_path("roundtrip");
        let first = json!({"schemaVersion": 1, "language": "en"});
        save_to(&path, &first).expect("first save");
        assert_eq!(load_from(&path).expect("load"), first);

        let second = json!({"schemaVersion": 1, "language": "fr"});
        save_to(&path, &second).expect("second save");
        assert_eq!(load_from(&path).expect("reload"), second);

        let backup: PathBuf = format!("{}.bak", path.display()).into();
        let backed_up: Value =
            serde_json::from_str(&std::fs::read_to_string(&backup).expect("backup exists"))
                .expect("backup parses");
        assert_eq!(backed_up, first);

        let _ = std::fs::remove_file(&path);
        let _ = std::fs::remove_file(&backup);
    }

    #[test]
    fn load_rejects_missing_file_and_unsupported_version() {
        let missing = temp_path("missing");
        assert!(load_from(&missing).is_err());

        let path = temp_path("future");
        std::fs::write(&path, r#"{"schemaVersion": 99}"#).expect("write fixture");
        let err = load_from(&path).expect_err("future version must be rejected");
        assert!(err.contains("Unsupported schemaVersion"), "got: {err}");
        let _ = std::fs::remove_file(&path);
    }
}
