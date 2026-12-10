#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    match tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .run(tauri::generate_context!()) {
        Ok(()) => {}
        Err(_) => {
            eprintln!("error while running tauri application");
            std::process::exit(1);
        }
    }
}
