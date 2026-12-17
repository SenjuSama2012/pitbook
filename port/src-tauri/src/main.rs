// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    let startup = port_lib::graphics::apply_startup_graphics_mode();
    port_lib::run_with(startup);
}
