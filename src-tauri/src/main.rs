#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;
use sysinfo::{Disks, System};

#[derive(Serialize)]
struct SystemMetrics {
    cpu_percent: f32,
    memory_used_mb: u64,
    memory_total_mb: u64,
    memory_percent: f32,
    disk_used_gb: u64,
    disk_total_gb: u64,
    disk_percent: f32,
    uptime_seconds: u64,
}

#[tauri::command]
fn get_system_metrics() -> SystemMetrics {
    let mut system = System::new();
    system.refresh_cpu_usage();
    system.refresh_memory();

    let cpu_percent = system.global_cpu_usage().clamp(0.0, 100.0);
    let memory_total = system.total_memory();
    let memory_used = system.used_memory();
    let disks = Disks::new_with_refreshed_list();
    let system_disk = disks.list().iter()
        .find(|disk| disk.mount_point().to_string_lossy().to_ascii_uppercase().starts_with("C:"))
        .or_else(|| disks.list().first());

    let (disk_total, disk_used) = system_disk.map(|disk| {
        let total = disk.total_space();
        (total, total.saturating_sub(disk.available_space()))
    }).unwrap_or((0, 0));

    SystemMetrics {
        cpu_percent,
        memory_used_mb: memory_used / 1024 / 1024,
        memory_total_mb: memory_total / 1024 / 1024,
        memory_percent: if memory_total > 0 { memory_used as f32 * 100.0 / memory_total as f32 } else { 0.0 },
        disk_used_gb: disk_used / 1024 / 1024 / 1024,
        disk_total_gb: disk_total / 1024 / 1024 / 1024,
        disk_percent: if disk_total > 0 { disk_used as f32 * 100.0 / disk_total as f32 } else { 0.0 },
        uptime_seconds: System::uptime(),
    }
}

#[tauri::command]
fn open_release_page() -> Result<(), String> {
    open_uri("https://github.com/LightningBlade/Lightning-Software/releases/latest")
}
#[tauri::command]
fn open_system_info() -> Result<(), String> { open_uri("msinfo32") }
#[tauri::command]
fn open_windows_security() -> Result<(), String> { open_uri("windowsdefender:") }
#[tauri::command]
fn open_privacy_settings() -> Result<(), String> { open_uri("ms-settings:privacy") }
#[tauri::command]
fn open_task_manager() -> Result<(), String> { open_program("taskmgr.exe", &[]) }
#[tauri::command]
fn open_resource_monitor() -> Result<(), String> { open_program("resmon.exe", &[]) }
#[tauri::command]
fn open_downloads_folder() -> Result<(), String> {
    let profile = std::env::var_os("USERPROFILE").ok_or_else(|| "Windows user profile is unavailable".to_string())?;
    open_program("explorer.exe", &[std::path::PathBuf::from(profile).join("Downloads").into_os_string()])
}
#[tauri::command]
fn open_temp_folder() -> Result<(), String> {
    let temp = std::env::var_os("TEMP").ok_or_else(|| "Temporary folder path is unavailable".to_string())?;
    open_program("explorer.exe", &[temp])
}

#[cfg(target_os = "windows")]
fn open_uri(uri: &str) -> Result<(), String> {
    std::process::Command::new("cmd").args(["/C", "start", "", uri]).spawn()
        .map(|_| ()).map_err(|error| format!("Could not open Windows tool: {error}"))
}
#[cfg(not(target_os = "windows"))]
fn open_uri(_uri: &str) -> Result<(), String> { Err("This feature is available on Windows only".into()) }

#[cfg(target_os = "windows")]
fn open_program(program: &str, args: &[std::ffi::OsString]) -> Result<(), String> {
    std::process::Command::new(program).args(args).spawn()
        .map(|_| ()).map_err(|error| format!("Could not launch {program}: {error}"))
}
#[cfg(not(target_os = "windows"))]
fn open_program(_program: &str, _args: &[std::ffi::OsString]) -> Result<(), String> {
    Err("This feature is available on Windows only".into())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            get_system_metrics, open_release_page, open_system_info, open_windows_security,
            open_privacy_settings, open_task_manager, open_resource_monitor,
            open_downloads_folder, open_temp_folder
        ])
        .run(tauri::generate_context!())
        .expect("error while running Lightning Software");
}
