pub mod graphics;

use graphics::{GraphicsInfo, StartupGraphics};

#[tauri::command]
fn get_graphics_mode(
    webview: tauri::Webview,
    state: tauri::State<'_, StartupGraphics>,
) -> Result<GraphicsInfo, String> {
    if webview.label() != "main" {
        return Err("Unauthorized webview.".to_string());
    }
    Ok(graphics::current_graphics_info(&state))
}

#[tauri::command]
fn set_graphics_mode(webview: tauri::Webview, mode: String) -> Result<(), String> {
    if webview.label() != "main" {
        return Err("Unauthorized webview.".to_string());
    }
    graphics::persist_graphics_mode(&mode)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let startup = graphics::apply_startup_graphics_mode();
    run_with(startup);
}

pub fn run_with(startup: StartupGraphics) {
    match tauri::Builder::default()
        .manage(startup)
        .invoke_handler(tauri::generate_handler![get_graphics_mode, set_graphics_mode])
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .run(tauri::generate_context!())
    {
        Ok(()) => {}
        Err(_) => {
            eprintln!("error while running tauri application");
            std::process::exit(1);
        }
    }
}
