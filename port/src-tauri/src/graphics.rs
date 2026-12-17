use serde::Serialize;
use std::ffi::OsStr;
use std::fs::{self, OpenOptions};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};

pub const APP_DATA_DIR_NAME: &str = "app.pitbook.shell";
pub const GRAPHICS_MODE_FILE: &str = "graphics_mode";
pub const VALID_MODES: [&str; 4] = ["auto", "wayland-gpu", "xwayland-gpu", "compat"];

const MAX_CONFIG_BYTES: u64 = 64;
const MAX_VENDOR_BYTES: u64 = 32;

static TEMP_COUNTER: AtomicU64 = AtomicU64::new(0);

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StartupGraphics {
    pub active_mode: String,
    pub is_linux: bool,
    pub hybrid_detected: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GraphicsInfo {
    pub configured_mode: String,
    pub active_mode: String,
    pub is_linux: bool,
    pub hybrid_detected: bool,
}

#[derive(Debug, Clone, Default)]
pub struct EnvSnapshot {
    pub explicit_sync: Option<String>,
    pub gdk_backend: Option<String>,
    pub disable_dmabuf: Option<String>,
    pub wayland_display: Option<String>,
    pub x_display: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct StartupPlan {
    pub set_explicit_sync: bool,
    pub set_gdk_backend_x11: bool,
    pub set_disable_dmabuf: bool,
    pub active_mode: String,
}

pub fn normalize_mode(raw: &str) -> Option<&'static str> {
    let trimmed = raw.trim();
    VALID_MODES.iter().copied().find(|&m| m == trimmed)
}

pub fn resolve_linux_app_data_dir(
    xdg_data_home: Option<&OsStr>,
    home: Option<&OsStr>,
) -> Option<PathBuf> {
    if let Some(xdg) = xdg_data_home.filter(|v| !v.is_empty()) {
        let path = PathBuf::from(xdg);
        if path.is_absolute() {
            return Some(path.join(APP_DATA_DIR_NAME));
        }
    }
    if let Some(h) = home.filter(|v| !v.is_empty()) {
        let path = PathBuf::from(h);
        if path.is_absolute() {
            return Some(path.join(".local").join("share").join(APP_DATA_DIR_NAME));
        }
    }
    None
}

pub fn read_configured_mode(app_data_dir: &Path) -> String {
    let Ok(dir_meta) = fs::symlink_metadata(app_data_dir) else {
        return "auto".to_string();
    };
    if dir_meta.file_type().is_symlink() || !dir_meta.is_dir() {
        return "auto".to_string();
    }
    let file_path = app_data_dir.join(GRAPHICS_MODE_FILE);
    let Ok(file_meta) = fs::symlink_metadata(&file_path) else {
        return "auto".to_string();
    };
    if file_meta.file_type().is_symlink() || !file_meta.is_file() {
        return "auto".to_string();
    }
    let Ok(file) = fs::File::open(&file_path) else {
        return "auto".to_string();
    };
    let mut buf = String::new();
    if file.take(MAX_CONFIG_BYTES).read_to_string(&mut buf).is_err() {
        return "auto".to_string();
    }
    normalize_mode(&buf).unwrap_or("auto").to_string()
}

pub fn write_configured_mode(app_data_dir: &Path, mode: &str) -> Result<(), String> {
    let Some(valid) = normalize_mode(mode) else {
        return Err("Unsupported graphics mode.".to_string());
    };
    if !app_data_dir.exists() {
        fs::create_dir_all(app_data_dir)
            .map_err(|_| "Could not prepare application data directory.".to_string())?;
    }
    let dir_meta = fs::symlink_metadata(app_data_dir)
        .map_err(|_| "Could not verify application data directory.".to_string())?;
    if dir_meta.file_type().is_symlink() || !dir_meta.is_dir() {
        return Err("Application data directory is not a regular directory.".to_string());
    }
    let target_path = app_data_dir.join(GRAPHICS_MODE_FILE);
    if let Ok(target_meta) = fs::symlink_metadata(&target_path) {
        if target_meta.file_type().is_symlink() || !target_meta.is_file() {
            return Err("Graphics mode file is not a regular file.".to_string());
        }
    }
    let seq = TEMP_COUNTER.fetch_add(1, Ordering::Relaxed);
    let tmp_path = app_data_dir.join(format!(
        ".{GRAPHICS_MODE_FILE}.tmp.{}.{seq}",
        std::process::id()
    ));
    let mut tmp = OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&tmp_path)
        .map_err(|_| "Could not write graphics mode setting.".to_string())?;
    let write_res = tmp
        .write_all(format!("{valid}\n").as_bytes())
        .and_then(|_| tmp.sync_all());
    drop(tmp);
    if write_res.is_err() {
        let _ = fs::remove_file(&tmp_path);
        return Err("Could not save graphics mode setting.".to_string());
    }
    if let Ok(target_meta) = fs::symlink_metadata(&target_path) {
        if target_meta.file_type().is_symlink() || !target_meta.is_file() {
            let _ = fs::remove_file(&tmp_path);
            return Err("Graphics mode file is not a regular file.".to_string());
        }
    }
    if fs::rename(&tmp_path, &target_path).is_err() {
        let _ = fs::remove_file(&tmp_path);
        return Err("Could not finalize graphics mode setting.".to_string());
    }
    Ok(())
}

pub fn detect_hybrid_gpu_in(drm_root: &Path) -> bool {
    let Ok(entries) = fs::read_dir(drm_root) else {
        return false;
    };
    let mut has_nvidia = false;
    let mut has_igpu = false;
    for entry in entries.flatten() {
        let name = entry.file_name();
        let Some(name_str) = name.to_str() else {
            continue;
        };
        if !name_str.starts_with("card") || name_str.contains('-') {
            continue;
        }
        let vendor_path = entry.path().join("device").join("vendor");
        let Ok(file) = fs::File::open(vendor_path) else {
            continue;
        };
        let mut raw = String::new();
        if file.take(MAX_VENDOR_BYTES).read_to_string(&mut raw).is_err() {
            continue;
        }
        let vendor = raw.trim().to_ascii_lowercase();
        if vendor == "0x10de" {
            has_nvidia = true;
        } else if vendor == "0x1002" || vendor == "0x8086" {
            has_igpu = true;
        }
    }
    has_nvidia && has_igpu
}

pub fn compute_linux_startup_plan(
    configured_mode: &str,
    env: &EnvSnapshot,
    hybrid_detected: bool,
) -> StartupPlan {
    let set_explicit_sync = env.explicit_sync.is_none();
    let has_wayland = env.wayland_display.as_deref().is_some_and(|v| !v.is_empty());
    let has_x11 = env.x_display.as_deref().is_some_and(|v| !v.is_empty());

    // Respect explicit user environment overrides first.
    if env.disable_dmabuf.as_deref() == Some("1") {
        return StartupPlan {
            set_explicit_sync,
            set_gdk_backend_x11: false,
            set_disable_dmabuf: false,
            active_mode: "compat".to_string(),
        };
    }
    if env.gdk_backend.as_deref() == Some("x11") {
        return StartupPlan {
            set_explicit_sync,
            set_gdk_backend_x11: false,
            set_disable_dmabuf: false,
            active_mode: "xwayland-gpu".to_string(),
        };
    }

    let user_locked_backend = env.gdk_backend.is_some();
    let user_locked_dmabuf = env.disable_dmabuf.is_some();

    match configured_mode {
        "compat" if !user_locked_dmabuf => StartupPlan {
            set_explicit_sync,
            set_gdk_backend_x11: false,
            set_disable_dmabuf: true,
            active_mode: "compat".to_string(),
        },
        "xwayland-gpu" if !user_locked_backend && has_x11 => StartupPlan {
            set_explicit_sync,
            set_gdk_backend_x11: true,
            set_disable_dmabuf: false,
            active_mode: "xwayland-gpu".to_string(),
        },
        "wayland-gpu" => StartupPlan {
            set_explicit_sync,
            set_gdk_backend_x11: false,
            set_disable_dmabuf: false,
            active_mode: "wayland-gpu".to_string(),
        },
        "auto" if hybrid_detected && has_wayland && has_x11 && !user_locked_backend => {
            StartupPlan {
                set_explicit_sync,
                set_gdk_backend_x11: true,
                set_disable_dmabuf: false,
                active_mode: "xwayland-gpu".to_string(),
            }
        }
        _ => StartupPlan {
            set_explicit_sync,
            set_gdk_backend_x11: false,
            set_disable_dmabuf: false,
            active_mode: "wayland-gpu".to_string(),
        },
    }
}

pub fn apply_startup_graphics_mode() -> StartupGraphics {
    #[cfg(target_os = "linux")]
    {
        let app_dir = resolve_linux_app_data_dir(
            std::env::var_os("XDG_DATA_HOME").as_deref(),
            std::env::var_os("HOME").as_deref(),
        );
        let configured = app_dir
            .as_deref()
            .map(read_configured_mode)
            .unwrap_or_else(|| "auto".to_string());
        let env = EnvSnapshot {
            explicit_sync: std::env::var("__NV_DISABLE_EXPLICIT_SYNC").ok(),
            gdk_backend: std::env::var("GDK_BACKEND").ok(),
            disable_dmabuf: std::env::var("WEBKIT_DISABLE_DMABUF_RENDERER").ok(),
            wayland_display: std::env::var("WAYLAND_DISPLAY").ok(),
            x_display: std::env::var("DISPLAY").ok(),
        };
        let hybrid = detect_hybrid_gpu_in(Path::new("/sys/class/drm"));
        let plan = compute_linux_startup_plan(&configured, &env, hybrid);
        if plan.set_explicit_sync {
            std::env::set_var("__NV_DISABLE_EXPLICIT_SYNC", "1");
        }
        if plan.set_gdk_backend_x11 {
            std::env::set_var("GDK_BACKEND", "x11");
        }
        if plan.set_disable_dmabuf {
            std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
        }
        StartupGraphics {
            active_mode: plan.active_mode,
            is_linux: true,
            hybrid_detected: hybrid,
        }
    }
    #[cfg(not(target_os = "linux"))]
    {
        StartupGraphics {
            active_mode: "native".to_string(),
            is_linux: false,
            hybrid_detected: false,
        }
    }
}

pub fn current_graphics_info(startup: &StartupGraphics) -> GraphicsInfo {
    #[cfg(target_os = "linux")]
    let configured_mode = resolve_linux_app_data_dir(
        std::env::var_os("XDG_DATA_HOME").as_deref(),
        std::env::var_os("HOME").as_deref(),
    )
    .as_deref()
    .map(read_configured_mode)
    .unwrap_or_else(|| "auto".to_string());

    #[cfg(not(target_os = "linux"))]
    let configured_mode = "auto".to_string();

    GraphicsInfo {
        configured_mode,
        active_mode: startup.active_mode.clone(),
        is_linux: startup.is_linux,
        hybrid_detected: startup.hybrid_detected,
    }
}

pub fn persist_graphics_mode(mode: &str) -> Result<(), String> {
    #[cfg(target_os = "linux")]
    {
        let Some(dir) = resolve_linux_app_data_dir(
            std::env::var_os("XDG_DATA_HOME").as_deref(),
            std::env::var_os("HOME").as_deref(),
        ) else {
            return Err("Could not resolve application data directory.".to_string());
        };
        write_configured_mode(&dir, mode)
    }
    #[cfg(not(target_os = "linux"))]
    {
        let _ = mode;
        Err("Graphics mode selection is only supported on Linux.".to_string())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn resolves_only_non_empty_absolute_paths() {
        assert_eq!(
            resolve_linux_app_data_dir(Some(OsStr::new("/tmp/xdg")), Some(OsStr::new("/tmp/home"))),
            Some(PathBuf::from("/tmp/xdg/app.pitbook.shell"))
        );
        assert_eq!(
            resolve_linux_app_data_dir(Some(OsStr::new("rel")), Some(OsStr::new("/tmp/home"))),
            Some(PathBuf::from("/tmp/home/.local/share/app.pitbook.shell"))
        );
        assert_eq!(
            resolve_linux_app_data_dir(None, Some(OsStr::new("relative-home"))),
            None
        );
        assert_eq!(resolve_linux_app_data_dir(None, None), None);
    }

    #[test]
    fn hybrid_wayland_auto_requires_x_display() {
        let hybrid_with_x = EnvSnapshot {
            wayland_display: Some("wayland-1".to_string()),
            x_display: Some(":0".to_string()),
            ..Default::default()
        };
        let plan = compute_linux_startup_plan("auto", &hybrid_with_x, true);
        assert!(plan.set_explicit_sync);
        assert!(plan.set_gdk_backend_x11);
        assert!(!plan.set_disable_dmabuf);
        assert_eq!(plan.active_mode, "xwayland-gpu");

        let pure_wayland = EnvSnapshot {
            wayland_display: Some("wayland-1".to_string()),
            x_display: None,
            ..Default::default()
        };
        let plan_pure = compute_linux_startup_plan("auto", &pure_wayland, true);
        assert!(!plan_pure.set_gdk_backend_x11);
        assert_eq!(plan_pure.active_mode, "wayland-gpu");

        let x11_no_display = compute_linux_startup_plan("xwayland-gpu", &pure_wayland, false);
        assert!(!x11_no_display.set_gdk_backend_x11);
        assert_eq!(x11_no_display.active_mode, "wayland-gpu");
    }

    #[test]
    fn explicit_env_overrides_are_respected() {
        let env = EnvSnapshot {
            explicit_sync: Some("0".to_string()),
            disable_dmabuf: Some("1".to_string()),
            ..Default::default()
        };
        let plan = compute_linux_startup_plan("wayland-gpu", &env, false);
        assert!(!plan.set_explicit_sync);
        assert!(!plan.set_disable_dmabuf);
        assert_eq!(plan.active_mode, "compat");
    }

    #[test]
    fn detect_hybrid_gpu_reads_drm_vendors() {
        let root = std::env::temp_dir().join(format!("pitbook-drm-test-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(root.join("card0/device")).expect("mkdir card0");
        fs::create_dir_all(root.join("card1/device")).expect("mkdir card1");
        fs::write(root.join("card0/device/vendor"), "0x1002\n").expect("write amd");
        fs::write(root.join("card1/device/vendor"), "0x10de\n").expect("write nvidia");
        assert!(detect_hybrid_gpu_in(&root));

        fs::write(root.join("card0/device/vendor"), "0x10de\n").expect("write nvidia");
        assert!(!detect_hybrid_gpu_in(&root));
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn read_and_write_mode_validate_allowlist_and_reject_symlinks() {
        let root = std::env::temp_dir().join(format!("pitbook-gfx-test-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        let dir = root.join(APP_DATA_DIR_NAME);

        assert_eq!(read_configured_mode(&dir), "auto");
        assert!(write_configured_mode(&dir, "invalid-mode").is_err());
        assert!(write_configured_mode(&dir, "compat").is_ok());
        assert_eq!(read_configured_mode(&dir), "compat");

        #[cfg(unix)]
        {
            let target = root.join("outside");
            fs::write(&target, "compat\n").expect("write outside");
            let flag = dir.join(GRAPHICS_MODE_FILE);
            fs::remove_file(&flag).expect("rm flag");
            std::os::unix::fs::symlink(&target, &flag).expect("symlink");
            assert_eq!(read_configured_mode(&dir), "auto");
            assert!(write_configured_mode(&dir, "xwayland-gpu").is_err());
        }

        let _ = fs::remove_dir_all(&root);
    }
}
