use serde_json::{json, Value};

const REQUEST_LIMIT: usize = 1_048_576;

pub fn call(request: &str) -> Result<String, String> {
    if request.len() > REQUEST_LIMIT {
        return Err("request is too large".to_string());
    }
    let value: Value = serde_json::from_str(request).map_err(|_| "request is not json".to_string())?;
    let op = value
        .get("op")
        .and_then(Value::as_str)
        .ok_or_else(|| "request is missing op".to_string())?;
    let answer = match op {
        "satisfied" => json!(satisfied(&value)?),
        "isReady" => json!(is_ready(&value)?),
        "slotCap" => json!(slot_cap(&value)?),
        "pairStatus" => json!(pair_status(&value)?),
        "mustEvolve" => json!(must_evolve(&value)?),
        _ => return Err("unknown book operation".to_string()),
    };
    serde_json::to_string(&json!({ "ok": true, "value": answer })).map_err(|_| "request is not json".to_string())
}

fn satisfied(value: &Value) -> Result<bool, String> {
    let held = string_set(value.get("held").ok_or_else(|| "request is missing held".to_string())?)?;
    let token = value.get("token").ok_or_else(|| "request is missing token".to_string())?;
    Ok(token_satisfied(token, &held))
}

fn is_ready(value: &Value) -> Result<bool, String> {
    let held = string_set(value.get("held").ok_or_else(|| "request is missing held".to_string())?)?;
    let ingredients = value
        .get("ingredients")
        .and_then(Value::as_array)
        .ok_or_else(|| "request is missing ingredients".to_string())?;
    Ok(ingredients.iter().all(|token| token_satisfied(token, &held)))
}

fn slot_cap(value: &Value) -> Result<u32, String> {
    let loadout = value.get("loadout").and_then(Value::as_str).unwrap_or("standard");
    let kind = value
        .get("kind")
        .and_then(Value::as_str)
        .ok_or_else(|| "request is missing kind".to_string())?;
    let (ball, passive) = match loadout {
        "ballbearer" => (10, 0),
        "hoary" => (2, 8),
        _ => (5, 5),
    };
    match kind {
        "ball" => Ok(ball),
        "passive" => Ok(passive),
        _ => Err("request is missing kind".to_string()),
    }
}

fn pair_status(value: &Value) -> Result<String, String> {
    let primary = character(value.get("primary"))?;
    let second = character(value.get("second"))?;
    let (Some(primary), Some(second)) = (primary, second) else {
        return Ok(String::new());
    };
    if primary.id == second.id {
        return Ok(String::new());
    }
    if second.never_partner {
        return Ok("refused".to_string());
    }
    if primary.partner_only_by_vote {
        return Ok("vote".to_string());
    }
    if primary.bans.iter().any(|id| id == &second.id) || second.bans.iter().any(|id| id == &primary.id) {
        return Ok("refused".to_string());
    }
    if let Some(allowed) = &primary.allows_all_except {
        if !allowed.iter().any(|id| id == &second.id) {
            return Ok("works".to_string());
        }
    }
    if let Some(allowed) = &second.allows_all_except {
        if !allowed.iter().any(|id| id == &primary.id) {
            return Ok("works".to_string());
        }
    }
    Ok("unknown".to_string())
}

fn must_evolve(value: &Value) -> Result<bool, String> {
    let a = value.get("a").and_then(Value::as_str).unwrap_or("");
    let b = value.get("b").and_then(Value::as_str).unwrap_or("");
    if a.is_empty() || b.is_empty() || a == b {
        return Ok(true);
    }
    let recipes = value
        .get("recipes")
        .and_then(Value::as_array)
        .ok_or_else(|| "request is missing recipes".to_string())?;
    for recipe in recipes {
        if recipe.get("kind").and_then(Value::as_str) != Some("ball") {
            continue;
        }
        let Some(ingredients) = recipe.get("ingredients").and_then(Value::as_array) else {
            continue;
        };
        if ingredients.len() != 2 {
            continue;
        }
        let Some(left) = ingredients.first() else { continue };
        let Some(right) = ingredients.get(1) else { continue };
        if left.is_null() || right.is_null() {
            continue;
        }
        let hit = |token: &Value, id: &str| token_ids(token).iter().any(|piece| piece == id);
        if (hit(left, a) && hit(right, b)) || (hit(left, b) && hit(right, a)) {
            return Ok(true);
        }
    }
    Ok(false)
}

fn token_satisfied(token: &Value, held: &[String]) -> bool {
    if let Some(ids) = token.get("any").and_then(Value::as_array) {
        return ids.iter().filter_map(Value::as_str).any(|id| held.iter().any(|held_id| held_id == id));
    }
    token.as_str().is_some_and(|id| held.iter().any(|held_id| held_id == id))
}

fn token_ids(token: &Value) -> Vec<String> {
    if let Some(ids) = token.get("any").and_then(Value::as_array) {
        return ids.iter().filter_map(|id| id.as_str().map(str::to_string)).collect();
    }
    token.as_str().map(|id| vec![id.to_string()]).unwrap_or_default()
}

struct Character {
    id: String,
    never_partner: bool,
    partner_only_by_vote: bool,
    bans: Vec<String>,
    allows_all_except: Option<Vec<String>>,
}

fn character(value: Option<&Value>) -> Result<Option<Character>, String> {
    let Some(value) = value else {
        return Ok(None);
    };
    if value.is_null() {
        return Ok(None);
    }
    let id = value
        .get("id")
        .and_then(Value::as_str)
        .ok_or_else(|| "request is missing character".to_string())?
        .to_string();
    let bans = string_list(value.get("bans"))?;
    let allows = match value.get("allowsAllExcept") {
        None | Some(Value::Null) => None,
        Some(list) => Some(string_list(Some(list))?),
    };
    Ok(Some(Character {
        id,
        never_partner: value.get("neverPartner").and_then(Value::as_bool).unwrap_or(false),
        partner_only_by_vote: value.get("partnerOnlyByVote").and_then(Value::as_bool).unwrap_or(false),
        bans,
        allows_all_except: allows,
    }))
}

fn string_list(value: Option<&Value>) -> Result<Vec<String>, String> {
    let Some(value) = value else {
        return Ok(Vec::new());
    };
    if value.is_null() {
        return Ok(Vec::new());
    }
    value
        .as_array()
        .ok_or_else(|| "request is missing list".to_string())?
        .iter()
        .map(|item| item.as_str().map(str::to_string).ok_or_else(|| "request is missing list".to_string()))
        .collect()
}

fn string_set(value: &Value) -> Result<Vec<String>, String> {
    string_list(Some(value))
}

#[cfg(test)]
mod tests {
    use super::call;

    #[test]
    fn a_held_token_is_satisfied() {
        let body = call("{\"op\":\"satisfied\",\"token\":\"bleed\",\"held\":[\"bleed\"]}").expect("call");
        assert!(body.contains("\"ok\":true"));
        assert!(body.contains("\"value\":true"));
    }

    #[test]
    fn a_pair_must_evolve_when_a_ball_recipe_matches() {
        let body = call(
            "{\"op\":\"mustEvolve\",\"a\":\"bleed\",\"b\":\"vampire\",\"recipes\":[{\"kind\":\"ball\",\"ingredients\":[\"bleed\",\"vampire\"]}]}",
        )
        .expect("call");
        assert!(body.contains("\"value\":true"));
    }

    #[test]
    fn vote_is_answered_before_a_ban() {
        let body = call(
            "{\"op\":\"pairStatus\",\"primary\":{\"id\":\"false-messiah\",\"partnerOnlyByVote\":true,\"bans\":[\"tactician\"]},\"second\":{\"id\":\"tactician\",\"bans\":[]}}",
        )
        .expect("call");
        assert!(body.contains("\"value\":\"vote\""));
    }
}
