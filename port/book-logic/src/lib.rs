use std::io::{Read, Write};
use std::path::PathBuf;
use std::process::{Command, Stdio};

const REQUEST_LIMIT: usize = 1_048_576;

pub fn call(request: &str) -> Result<String, String> {
    if request.len() > REQUEST_LIMIT {
        return Err("request is too large".to_string());
    }
    let value: serde_json::Value =
        serde_json::from_str(request).map_err(|_| "request is not json".to_string())?;
    let op = value
        .get("op")
        .and_then(serde_json::Value::as_str)
        .ok_or_else(|| "request is missing op".to_string())?;
    if !matches!(
        op,
        "satisfied" | "isReady" | "slotCap" | "pairStatus" | "mustEvolve"
    ) {
        return Err("unknown book operation".to_string());
    }
    let root = repo_root().ok_or_else(|| "book core is not available".to_string())?;
    let payload = serde_json::to_string(&value).map_err(|_| "request is not json".to_string())?;
    let mut child = Command::new("bun")
        .arg("port/book-logic/runner.ts")
        .current_dir(&root)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|_| "bun is not available".to_string())?;
    let mut stdin = child
        .stdin
        .take()
        .ok_or_else(|| "could not write to the book core".to_string())?;
    stdin
        .write_all(payload.as_bytes())
        .map_err(|_| "could not write to the book core".to_string())?;
    drop(stdin);
    let stdout = child
        .stdout
        .take()
        .ok_or_else(|| "book core did not answer".to_string())?;
    let mut body = Vec::new();
    stdout
        .take(REQUEST_LIMIT as u64)
        .read_to_end(&mut body)
        .map_err(|_| "book core did not answer".to_string())?;
    let status = child
        .wait()
        .map_err(|_| "book core did not finish".to_string())?;
    if !status.success() {
        return Err("book core failed".to_string());
    }
    String::from_utf8(body).map_err(|_| "book core returned non-text".to_string())
}

fn repo_root() -> Option<PathBuf> {
    let mut dir = std::env::current_dir().ok()?;
    loop {
        let core = dir.join("src/book_logic.ts");
        let runner = dir.join("port/book-logic/runner.ts");
        if core.is_file() && runner.is_file() {
            return Some(dir);
        }
        if !dir.pop() {
            return None;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::call;

    #[test]
    fn forwards_a_held_token_to_the_typescript_core() {
        let body = match call("{\"op\":\"satisfied\",\"token\":\"bleed\",\"held\":[\"bleed\"]}") {
            Ok(body) => body,
            Err(err) => panic!("{err}"),
        };
        assert!(body.contains("\"ok\":true"));
        assert!(body.contains("\"value\":true"));
    }
}
