use serde::Serialize;
use tauri::Manager;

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
        app: "CV Studio",
        version: env!("CARGO_PKG_VERSION"),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // Debug console for testing/debugging only (scripts/dev-windows.ps1).
            // Release builds never open DevTools; the `devtools` feature is
            // required for this API and is harmless when not called.
            #[cfg(debug_assertions)]
            if let Some(window) = app.get_webview_window("main") {
                window.open_devtools();
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![ping])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ping_reports_ok_status_and_package_version() {
        let response = ping();
        assert_eq!(response.status, "ok");
        assert_eq!(response.app, "CV Studio");
        assert_eq!(response.version, env!("CARGO_PKG_VERSION"));
    }
}
