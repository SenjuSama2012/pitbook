package main

import (
	"embed"
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
)

//go:embed index.html app.css app.js catalog.js characters.js text.js store.js update.js pitbook.svg
//go:embed images fonts characters
var site embed.FS

func main() {
	root := os.Getenv("LOCALAPPDATA")
	if root == "" {
		root = os.TempDir()
	}
	dir := filepath.Join(root, "Pit X Book")
	if info, err := os.Lstat(dir); err == nil && info.Mode()&os.ModeSymlink != 0 {
		return
	}
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return
	}
	_ = fs.WalkDir(site, ".", func(name string, entry fs.DirEntry, err error) error {
		if err != nil || name == "." {
			return err
		}
		target := filepath.Join(dir, filepath.FromSlash(name))
		if skipsSymlink(dir, target) {
			if entry.IsDir() {
				return fs.SkipDir
			}
			return nil
		}
		if entry.IsDir() {
			if err := os.MkdirAll(target, 0o755); err != nil || !stillInside(dir, target) {
				return fs.SkipDir
			}
			return nil
		}
		data, err := site.ReadFile(name)
		if err != nil {
			return nil
		}
		parent := filepath.Dir(target)
		if err := os.MkdirAll(parent, 0o755); err != nil || !stillInside(dir, parent) {
			return nil
		}
		_ = writeNoSymlink(target, data, 0o644)
		return nil
	})
	exe, err := os.Executable()
	if err == nil {
		stable := filepath.Join(dir, "Pit X Book.exe")
		if !samePath(exe, stable) {
			if data, err := os.ReadFile(exe); err == nil {
				_ = writeNoSymlink(stable, data, 0o755)
			}
		}
		plantShortcut(stable)
	}
	openWindow(filepath.Join(dir, "index.html"), dir)
}

func samePath(a, b string) bool {
	aa, errA := filepath.Abs(a)
	bb, errB := filepath.Abs(b)
	if errA != nil || errB != nil {
		return strings.EqualFold(a, b)
	}
	return strings.EqualFold(aa, bb)
}

func openWindow(index, dir string) {
	url := "file:///" + filepath.ToSlash(index)
	profile := filepath.Join(dir, "window")
	args := []string{
		"--app=" + url,
		"--user-data-dir=" + profile,
		"--window-size=1440,900",
		"--no-first-run",
		"--disable-extensions",
	}
	for _, browser := range browsers() {
		if st, err := os.Stat(browser); err == nil && !st.IsDir() {
			_ = exec.Command(browser, args...).Start()
			return
		}
	}
	_ = exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", index).Start()
}

func browsers() []string {
	pf := os.Getenv("ProgramFiles")
	pf86 := os.Getenv("ProgramFiles(x86)")
	local := os.Getenv("LOCALAPPDATA")
	return []string{
		filepath.Join(pf86, "Microsoft", "Edge", "Application", "msedge.exe"),
		filepath.Join(pf, "Microsoft", "Edge", "Application", "msedge.exe"),
		filepath.Join(local, "Google", "Chrome", "Application", "chrome.exe"),
		filepath.Join(pf, "Google", "Chrome", "Application", "chrome.exe"),
		filepath.Join(pf86, "Google", "Chrome", "Application", "chrome.exe"),
	}
}

func skipsSymlink(root, target string) bool {
	rel, err := filepath.Rel(root, target)
	if err != nil || rel == ".." || strings.HasPrefix(rel, ".."+string(filepath.Separator)) {
		return true
	}
	cur := root
	for _, part := range strings.Split(rel, string(filepath.Separator)) {
		if part == "" || part == "." {
			continue
		}
		cur = filepath.Join(cur, part)
		info, err := os.Lstat(cur)
		if err != nil {
			return false
		}
		if info.Mode()&os.ModeSymlink != 0 {
			return true
		}
	}
	return false
}

func stillInside(root, path string) bool {
	resolvedRoot, err := filepath.EvalSymlinks(root)
	if err != nil {
		return false
	}
	resolved, err := filepath.EvalSymlinks(path)
	if err != nil {
		return false
	}
	rel, err := filepath.Rel(resolvedRoot, resolved)
	if err != nil || rel == ".." || strings.HasPrefix(rel, ".."+string(filepath.Separator)) {
		return false
	}
	return true
}

func writeNoSymlink(target string, data []byte, mode os.FileMode) error {
	if info, err := os.Lstat(target); err == nil && info.Mode()&os.ModeSymlink != 0 {
		return nil
	}
	return os.WriteFile(target, data, mode)
}

func plantShortcut(exe string) {
	desktop := filepath.Join(os.Getenv("USERPROFILE"), "Desktop")
	start := filepath.Join(os.Getenv("APPDATA"), "Microsoft", "Windows", "Start Menu", "Programs")
	script := `$w = New-Object -ComObject WScript.Shell
foreach ($p in @($env:PITBOOK_DESKTOP, $env:PITBOOK_START)) {
  if (-not $p) { continue }
  $s = $w.CreateShortcut((Join-Path $p 'Pit X Book.lnk'))
  $s.TargetPath = $env:PITBOOK_EXE
  $s.WorkingDirectory = Split-Path -Parent $env:PITBOOK_EXE
  $s.Description = 'Pit X Book'
  $s.Save()
}`
	cmd := exec.Command("powershell", "-NoProfile", "-Command", script)
	cmd.Env = append(os.Environ(), "PITBOOK_EXE="+exe, "PITBOOK_DESKTOP="+desktop, "PITBOOK_START="+start)
	_ = cmd.Start()
}
