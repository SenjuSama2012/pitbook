#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    match tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .run(tauri::generate_context!()) {
        Ok(()) => {}
        Err(_) => {
            eprintln!("error while running tauri application");
            std::process::exit(1);
        }
    }
}
