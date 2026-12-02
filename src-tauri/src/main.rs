#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[tauri::command]
fn open_release_page() -> Result<(), String> {
    open_uri("https://github.com/LightningBlade/Lightning-Software/releases/latest")
}

#[tauri::command]
fn open_system_info() -> Result<(), String> {
    open_uri("msinfo32")
}

#[tauri::command]
fn open_windows_security() -> Result<(), String> {
    open_uri("windowsdefender:")
}

#[tauri::command]
fn open_privacy_settings() -> Result<(), String> {
    open_uri("ms-settings:privacy")
}

#[tauri::command]
fn open_task_manager() -> Result<(), String> {
    open_program("taskmgr.exe", &[])
}

#[tauri::command]
fn open_resource_monitor() -> Result<(), String> {
    open_program("resmon.exe", &[])
}

#[tauri::command]
fn open_downloads_folder() -> Result<(), String> {
    let profile = std::env::var_os("USERPROFILE")
        .ok_or_else(|| "Windows user profile is unavailable".to_string())?;
    open_program("explorer.exe", &[std::path::PathBuf::from(profile).join("Downloads").into_os_string()])
}

#[tauri::command]
fn open_temp_folder() -> Result<(), String> {
    let temp = std::env::var_os("TEMP")
        .ok_or_else(|| "Temporary folder path is unavailable".to_string())?;
    open_program("explorer.exe", &[temp])
}

#[cfg(target_os = "windows")]
fn open_uri(uri: &str) -> Result<(), String> {
    std::process::Command::new("cmd")
        .args(["/C", "start", "", uri])
        .spawn()
        .map(|_| ())
        .map_err(|error| format!("Could not open Windows tool: {error}"))
}

#[cfg(not(target_os = "windows"))]
fn open_uri(_uri: &str) -> Result<(), String> {
    Err("This feature is available on Windows only".into())
}

#[cfg(target_os = "windows")]
fn open_program(program: &str, args: &[std::ffi::OsString]) -> Result<(), String> {
    std::process::Command::new(program)
        .args(args)
        .spawn()
        .map(|_| ())
        .map_err(|error| format!("Could not launch {program}: {error}"))
}

#[cfg(not(target_os = "windows"))]
fn open_program(_program: &str, _args: &[std::ffi::OsString]) -> Result<(), String> {
    Err("This feature is available on Windows only".into())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            open_release_page,
            open_system_info,
            open_windows_security,
            open_privacy_settings,
            open_task_manager,
            open_resource_monitor,
            open_downloads_folder,
            open_temp_folder
        ])
        .run(tauri::generate_context!())
        .expect("error while running Lightning Software");
}
