use std::io::Read;

fn main() {
    let mut request = String::new();
    if std::io::stdin().read_to_string(&mut request).is_err() {
        println!("{{\"ok\":false,\"error\":\"could not read request\"}}");
        std::process::exit(1);
    }
    match pitbook_book_logic::call(&request) {
        Ok(body) => {
            print!("{body}");
            if !body.ends_with('\n') {
                println!();
            }
        }
        Err(message) => match serde_json::to_string(&message) {
            Ok(encoded) => {
                println!("{{\"ok\":false,\"error\":{encoded}}}");
                std::process::exit(1);
            }
            Err(_) => {
                println!("{{\"ok\":false,\"error\":\"book core failed\"}}");
                std::process::exit(1);
            }
        },
    }
}
