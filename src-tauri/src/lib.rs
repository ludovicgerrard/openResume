use serde::Serialize;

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
    // Debug console: none needed in code. Debug builds (console-subsystem
    // exe, see main.rs) get WebView DevTools automatically via F12/right-click
    // inspect; production must have no debug surface (OpenDM pattern).
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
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
