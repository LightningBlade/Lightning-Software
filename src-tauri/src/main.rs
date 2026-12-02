#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
#[tauri::command]
fn open_system_info() -> Result<(),String> {
 #[cfg(target_os="windows")]
 std::process::Command::new("cmd").args(["/C","start","","msinfo32"]).spawn().map(|_|()).map_err(|e|e.to_string())?;
 Ok(())
}
#[tauri::command]
fn open_windows_security() -> Result<(),String> {
 #[cfg(target_os="windows")]
 std::process::Command::new("cmd").args(["/C","start","","windowsdefender:"]).spawn().map(|_|()).map_err(|e|e.to_string())?;
 Ok(())
}
#[tauri::command]
fn open_privacy_settings() -> Result<(),String> {
 #[cfg(target_os="windows")]
 std::process::Command::new("cmd").args(["/C","start","","ms-settings:privacy"]).spawn().map(|_|()).map_err(|e|e.to_string())?;
 Ok(())
}
fn main(){tauri::Builder::default().invoke_handler(tauri::generate_handler![open_system_info,open_windows_security,open_privacy_settings]).run(tauri::generate_context!()).expect("error while running Lightning Software");}
