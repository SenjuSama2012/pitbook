#!/usr/bin/env python3
"""Build Pitbook's catalog from the Dexerto scrapes plus a cross-check.

Dexerto is the source the app is built from, including the Risen Ballbylon
lists. A June 2026 community dump is used only to drop rows that paste an
existing evolution onto the wrong parents (the Time table does this).
Base-ball effects that Dexerto never states come from the wiki.gg balls page.
"""

from __future__ import annotations

import json
import os
import re
import ssl
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
WS = Path(os.environ.get("PITBOOK_SCRAPE", ROOT / "tools" / "scrape"))
UPSTREAM = Path("/tmp/ballxpit-data.json")
IMG = ROOT / "images"
UA = {"User-Agent": "pitbook-local/0.1 (personal reference; offline cache)"}

# Effects Dexerto's recipe pages never state. Wiki.gg balls page, 2026-11-13.
BASE_EFFECTS = {
    "Bleed": "Inflicts 2 stacks of bleed. Bleeding enemies receive 1 damage per stack when hit by a ball (max 8 stacks).",
    "Brood Mother": "Has a 25% chance of birthing a baby ball each time it hits an enemy.",
    "Burn": "Add 1 stack of burn on hit for 3 seconds (max 3 stacks). Burnt units are dealt 4-8 damage per stack per second.",
    "Cell": "Splits into a clone on hit 2 times.",
    "Charm": "Each hit has a 4% chance of charming the enemy for 5 seconds. Charmed units walk up the board and attack enemies.",
    "Dark": "Deals 3.0x damage but destroys itself after hitting an enemy. Has a 3 second cooldown before it can be shot again.",
    "Earthquake": "Deals 5-13 damage to nearby units in a 3x3 tile square.",
    "Egg Sac": "Explodes into 2-4 baby balls on hitting an enemy. Has a 3 second cooldown before it can be shot again.",
    "Flesh": "Speed increases by 25% per bounce.",
    "Freeze": "Has a 4% chance to freeze enemies for 5.0 seconds. Frozen enemies receive 25% more damage.",
    "Ghost": "Passes through enemies.",
    "Iron": "Deals double damage but moves 40% slower.",
    "Laser (Horizontal)": "Deals 9-18 damage to all enemies in the same row.",
    "Laser (Vertical)": "Deals 9-18 damage to all enemies in the same column.",
    "Light": "Blinds enemies on hit for 3 seconds. Blinded units have a hard time detecting you and have a 50% chance of missing when they attack.",
    "Lightning": "Deals 1-20 damage to up to 3 nearby enemies.",
    "Stone": "Initially deals 300% damage. Damage erodes by 40% each time hitting an enemy (minimum 50%).",
    "Poison": "Applies 1 stack of poison on hit (max 5 stacks). Poison lasts for 6 seconds and each stack deals 1-4 damage per second.",
    "Time": "Explodes into a time snare upon hitting an enemy, which stays on the field for 20 seconds and freezes enemies inside it.",
    "Vampire": "Each hit has a 4.5% chance of healing 1 health.",
    "Wind": "Passes through enemies and slows them down by 30% for 5 seconds, but deals 25% less damage.",
    # Publisher one-liner (Nintendo / Steam store). Not a full combat readout.
    "Beast": "Latches onto enemies and damages them until they die.",
}

DLC_BASES = {"Beast", "Force", "Water", "Wood"}


def norm_key(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", name.lower())


def slug(name: str) -> str:
    s = name.lower().replace("'", "").replace("'", "")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def clean_text(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def desc_key(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", (text or "").lower())[:160]


def fetch(url: str, timeout: int = 30) -> bytes:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout, context=ssl.create_default_context()) as res:
        return res.read()


def load_upstream():
    data = json.loads(UPSTREAM.read_text())
    by_key = {norm_key(item["name"]): item for item in data["items"]}
    recipes_by_result = {}
    desc_by_result = {}
    for item in data["items"]:
        desc_by_result[item["id"]] = item.get("description") or ""
    for recipe in data["recipes"]:
        recipes_by_result.setdefault(recipe["result"], []).append(
            frozenset(recipe["ingredients"])
        )
    return by_key, recipes_by_result, desc_by_result, data


def parse_dexerto():
    evo = json.loads((WS / "evolutions_raw.json").read_text())
    pas = json.loads((WS / "passives_raw.json").read_text())
    ball_rows = []
    for block in evo["blocks"]:
        if block.get("kind") != "table":
            continue
        for row in block["rows"][1:]:
            if len(row) < 4:
                continue
            combo, ball, desc, avail = (clean_text(c["text"]) for c in row[:4])
            if not combo or not ball or combo.upper() == "COMBINATION":
                continue
            img = ""
            for im in row[1].get("imgs") or []:
                if im.get("src"):
                    img = im["src"]
                    break
            ball_rows.append(
                {
                    "combo": combo,
                    "name": ball,
                    "description": desc,
                    "dlc": "risen" in avail.lower(),
                    "image": img,
                    "kind": "ball",
                }
            )
    passives = []
    evolutions = []
    for row in pas["tables"][0]["rows"][1:]:
        if len(row) < 4:
            continue
        name, desc, _needed, avail = (clean_text(c["text"]) for c in row[:4])
        if not name or name.upper() == "PASSIVE":
            continue
        img = ""
        for im in row[0].get("imgs") or []:
            if im.get("src"):
                img = im["src"]
                break
        passives.append(
            {
                "name": name,
                "description": desc,
                "dlc": "risen" in avail.lower(),
                "image": img,
                "tier": "base",
                "kind": "passive",
            }
        )
    for row in pas["tables"][1]["rows"][1:]:
        if len(row) < 4:
            continue
        name, combo, desc, avail = (clean_text(c["text"]) for c in row[:4])
        if not name or name.upper() == "EVOLUTION NAME":
            continue
        img = ""
        for im in row[0].get("imgs") or []:
            if im.get("src"):
                img = im["src"]
                break
        evolutions.append(
            {
                "combo": combo,
                "name": name,
                "description": desc,
                "dlc": "risen" in avail.lower(),
                "image": img,
                "kind": "passive",
            }
        )
    return ball_rows, passives, evolutions


def split_combo(combo: str) -> list[str]:
    parts = [clean_text(p) for p in re.split(r"\s+x\s+", combo, flags=re.I)]
    return [p for p in parts if p]


def ingredient_token(name: str, id_by_key: dict[str, str]) -> str | dict:
    if norm_key(name) == "laser":
        horiz = id_by_key.get(norm_key("Laser (Horizontal)"))
        vert = id_by_key.get(norm_key("Laser (Vertical)"))
        ids = [i for i in (horiz, vert) if i]
        if len(ids) == 2:
            return {"any": ids}
        if len(ids) == 1:
            return ids[0]
    known = id_by_key.get(norm_key(name))
    if known:
        return known
    return slug(name)


def token_ids(token) -> list[str]:
    if isinstance(token, dict):
        return list(token["any"])
    return [token]


def sets_match(dex_tokens: list, upstream_set: frozenset, id_by_key: dict[str, str]) -> bool:
    """A Dexerto 'Laser' matches either laser id in an upstream recipe."""
    required = []
    for token in dex_tokens:
        if isinstance(token, dict):
            required.append(set(token["any"]))
        else:
            required.append({token})
    if len(required) != len(upstream_set):
        return False
    # every upstream id must be claimable by one token, and every token claimed
    used = set()
    for uid in upstream_set:
        hit = None
        for i, options in enumerate(required):
            if i in used:
                continue
            if uid in options:
                hit = i
                break
        if hit is None:
            return False
        used.add(hit)
    return len(used) == len(required)


def ensure_item(items: dict, name: str, kind: str, id_by_key: dict[str, str]) -> str:
    key = norm_key(name)
    if key in id_by_key:
        return id_by_key[key]
    item_id = slug(name)
    if item_id in items and items[item_id]["name"] != name:
        item_id = f"{kind}-{item_id}"
    items[item_id] = {
        "id": item_id,
        "name": name,
        "kind": kind,
        "tier": "base",
        "dlc": name in DLC_BASES,
        "description": BASE_EFFECTS.get(name, ""),
        "image": None,
        "framed": False,
        "_src": None,
    }
    id_by_key[key] = item_id
    return item_id


def main() -> None:
    upstream_by_key, upstream_recipes, upstream_desc, upstream = load_upstream()
    ball_rows, passives, passive_evos = parse_dexerto()

    items: dict[str, dict] = {}
    id_by_key: dict[str, str] = {}

    for name in list(BASE_EFFECTS) + sorted(DLC_BASES):
        ensure_item(items, name, "ball", id_by_key)

    # Pull upstream names so lasers and anything Dexerto only mentions as an
    # ingredient still have the June description if we have nothing better.
    for item in upstream["items"]:
        if item["category"] not in ("ball", "passive"):
            continue
        ensure_item(items, item["name"], "ball" if item["category"] == "ball" else "passive", id_by_key)
        current = items[id_by_key[norm_key(item["name"])]]
        if not current["description"]:
            current["description"] = item.get("description") or ""
        if item.get("tier") == "evolution":
            current["tier"] = "evolved"

    for row in passives:
        item_id = ensure_item(items, row["name"], "passive", id_by_key)
        item = items[item_id]
        item["kind"] = "passive"
        item["tier"] = "base"
        item["dlc"] = row["dlc"]
        item["description"] = row["description"] or item["description"]
        if row["image"]:
            item["_src"] = row["image"]

    for row in passive_evos:
        item_id = ensure_item(items, row["name"], "passive", id_by_key)
        item = items[item_id]
        item["kind"] = "passive"
        item["tier"] = "evolved"
        item["dlc"] = row["dlc"]
        if len(row["description"]) > len(item["description"]):
            item["description"] = row["description"]
        if row["image"]:
            item["_src"] = row["image"]

    for row in ball_rows:
        item_id = ensure_item(items, row["name"], "ball", id_by_key)
        item = items[item_id]
        item["kind"] = "ball"
        item["tier"] = "evolved"
        if len(row["description"]) > len(item["description"]):
            item["description"] = row["description"]
        if row["image"]:
            item["_src"] = row["image"]

    def result_id(name: str, kind: str) -> str:
        return ensure_item(items, name, kind, id_by_key)

    raw_recipes = []
    for row in ball_rows:
        raw_recipes.append((row, "ball"))
    for row in passive_evos:
        raw_recipes.append((row, "passive"))

    dropped = []
    recipes = []
    seen = set()
    for row, kind in raw_recipes:
        parts = split_combo(row["combo"])
        if len(parts) < 2:
            dropped.append(f"{row['combo']} → {row['name']} (unparsed)")
            continue
        for part in parts:
            if norm_key(part) == "laser":
                continue
            if norm_key(part) not in id_by_key:
                ensure_item(items, part, kind, id_by_key)
        tokens = [ingredient_token(p, id_by_key) for p in parts]
        rid = result_id(row["name"], kind)
        # Cross-check against the June dump. Drop a row only when it assigns
        # an already-known result to parents that dump does not list, and the
        # text is the known result's text pasted across.
        upstream_sets = []
        up_item = upstream_by_key.get(norm_key(row["name"]))
        if up_item:
            upstream_sets = upstream_recipes.get(up_item["id"], [])
        confirmed = any(sets_match(tokens, s, id_by_key) for s in upstream_sets)
        if up_item and upstream_sets and not confirmed:
            pasted = desc_key(row["description"]) and desc_key(row["description"]) == desc_key(
                upstream_desc.get(up_item["id"], "")
            )
            # Also treat it as pasted when another kept row for the same result
            # already carries this exact text. Checked after the loop via a
            # second pass if needed. The upstream description match is the
            # reliable signal (Time x Burn uses Inferno's text).
            if pasted or desc_key(row["description"])[:80] == desc_key(upstream_desc.get(up_item["id"], ""))[:80]:
                if desc_key(row["description"])[:80]:
                    dropped.append(f"{row['combo']} → {row['name']}")
                    continue
        key = (rid, frozenset(token_key(t) for t in tokens))
        if key in seen:
            continue
        seen.add(key)
        recipes.append(
            {
                "id": f"{rid}-{len(recipes)+1}",
                "result": rid,
                "ingredients": tokens,
                "kind": kind,
                "dlc": row["dlc"],
            }
        )

    # Add June recipes Dexerto never listed, so a missing row is not a hole.
    name_by_id = {item["id"]: item["name"] for item in upstream["items"]}
    id_lookup = {item["id"]: id_by_key.get(norm_key(item["name"])) for item in upstream["items"]}
    for recipe in upstream["recipes"]:
        mapped = []
        ok = True
        for ing in recipe["ingredients"]:
            mid = id_lookup.get(ing)
            if not mid:
                ok = False
                break
            mapped.append(mid)
        rid = id_lookup.get(recipe["result"])
        if not ok or not rid:
            continue
        key = (rid, frozenset(token_key(t) for t in mapped))
        if key in seen:
            continue
        # skip if a laser-either recipe already covers this exact parent set
        covered = False
        for existing in recipes:
            if existing["result"] != rid:
                continue
            if sets_match(existing["ingredients"], frozenset(mapped), id_by_key):
                covered = True
                break
        if covered:
            continue
        seen.add(key)
        recipes.append(
            {
                "id": f"{rid}-up-{len(recipes)+1}",
                "result": rid,
                "ingredients": mapped,
                "kind": "passive" if recipe.get("kind") == "passive" else "ball",
                "dlc": False,
            }
        )
        _ = name_by_id

    produced = {r["result"] for r in recipes}
    for item in items.values():
        if item["id"] in produced:
            item["tier"] = "evolved"
        elif item["name"] in BASE_EFFECTS or item["name"] in DLC_BASES:
            item["tier"] = "base"
        if item["name"] in DLC_BASES:
            item["dlc"] = True
        if item["tier"] == "evolved":
            own = [r for r in recipes if r["result"] == item["id"]]
            if own and all(r["dlc"] for r in own):
                item["dlc"] = True

    download_images(items)

    public_items = []
    for item in sorted(items.values(), key=lambda i: (i["kind"], i["tier"], i["name"].lower())):
        public_items.append(
            {
                "id": item["id"],
                "name": item["name"],
                "kind": item["kind"],
                "tier": item["tier"],
                "dlc": bool(item["dlc"]),
                "description": item["description"],
                "image": item["image"],
            }
        )

    catalog = {
        "items": public_items,
        "recipes": recipes,
        "dropped": dropped,
    }
    (ROOT / "catalog.js").write_text("window.CATALOG = " + json.dumps(catalog, ensure_ascii=False) + ";\n")
    (ROOT / "data").mkdir(exist_ok=True)
    (ROOT / "data" / "catalog.json").write_text(json.dumps(catalog, indent=2, ensure_ascii=False))

    balls = [i for i in public_items if i["kind"] == "ball"]
    passives_n = [i for i in public_items if i["kind"] == "passive"]
    missing_img = [i["name"] for i in public_items if not i["image"]]
    missing_desc = [i["name"] for i in public_items if not i["description"]]
    print(f"items {len(public_items)} balls {len(balls)} passives {len(passives_n)} recipes {len(recipes)}")
    print(f"bases {sum(1 for i in balls if i['tier']=='base')} evolved balls {sum(1 for i in balls if i['tier']=='evolved')}")
    print(f"dlc items {sum(1 for i in public_items if i['dlc'])}")
    print(f"missing images {len(missing_img)}: {missing_img[:30]}")
    print(f"missing descriptions {len(missing_desc)}: {missing_desc}")
    print("DROPPED")
    for line in dropped:
        print(" -", line)
    must = ["Vampire Lord", "Hedgehog", "Ancient Ladle", "Bleed", "Nosferatu", "Beast", "Wood"]
    names = {i["name"] for i in public_items}
    missing = [n for n in must if n not in names]
    if missing:
        raise SystemExit(f"missing required items: {missing}")
    print("checks ok")


def token_key(token) -> str:
    if isinstance(token, dict):
        return "any:" + ",".join(sorted(token["any"]))
    return token


def download_images(items: dict) -> None:
    IMG.mkdir(exist_ok=True)
    jobs = []
    for item in items.values():
        src = item.get("_src")
        if not src:
            jobs.append((item, None))
            continue
        url = src.split("?")[0] + "?width=480&quality=80"
        jobs.append((item, url))

    def one(job):
        item, url = job
        dest = IMG / f"{item['id']}.png"
        if dest.exists() and dest.stat().st_size > 400:
            return item["id"], str(dest.relative_to(ROOT)), False
        data = None
        framed = False
        if url:
            try:
                data = fetch(url)
                framed = True
            except Exception as exc:
                print("img fail", item["name"], exc)
        # Wiki file names collide with ordinary words (Water.png is not the ball).
        # Only the base balls the wiki actually documents get that fallback.
        if data is None and item["name"] in BASE_EFFECTS and item["name"] not in DLC_BASES:
            data = wiki_image(item["name"])
            framed = False
        if not data:
            return item["id"], None, False
        raw = IMG / f"{item['id']}.bin"
        raw.write_bytes(data)
        try:
            im = Image.open(raw).convert("RGBA")
            if framed and min(im.size) >= 160:
                crop = max(8, int(min(im.size) * 0.045))
                im = im.crop((crop, crop, im.width - crop, im.height - crop))
            im.save(dest, "PNG")
        except Exception as exc:
            print("decode fail", item["name"], exc)
            raw.unlink(missing_ok=True)
            return item["id"], None, False
        raw.unlink(missing_ok=True)
        return item["id"], str(dest.relative_to(ROOT)), framed

    with ThreadPoolExecutor(max_workers=10) as pool:
        futures = [pool.submit(one, job) for job in jobs]
        for fut in as_completed(futures):
            item_id, rel, _framed = fut.result()
            if rel:
                items[item_id]["image"] = rel


def wiki_image(name: str) -> bytes | None:
    variants = []
    base = name.replace(" ", "_")
    variants.append(base)
    variants.append(base.replace("'", "%27"))
    variants.append(base.replace("'", ""))
    variants.append(base.replace("(", "").replace(")", ""))
    seen = set()
    for variant in variants:
        if variant in seen:
            continue
        seen.add(variant)
        url = "https://ballxpit.wiki.gg/wiki/Special:FilePath/" + urllib.parse.quote(variant) + ".png"
        try:
            data = fetch(url, timeout=20)
        except Exception:
            continue
        if data[:8] == b"\x89PNG\r\n\x1a\n" or data[:2] == b"\xff\xd8":
            return data
    return None


import urllib.parse  # noqa: E402

if __name__ == "__main__":
    main()
