#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    match tauri::Builder::default().run(tauri::generate_context!()) {
        Ok(()) => {}
        Err(_) => {
            eprintln!("error while running tauri application");
            std::process::exit(1);
        }
    }
}
