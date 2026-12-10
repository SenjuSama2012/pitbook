"use strict";
function satisfied(token, held) {
    if (typeof token === "object")
        return token.any.some((id) => held.has(id));
    return held.has(token);
}
function isReady(ingredients, held) {
    return ingredients.every((token) => satisfied(token, held));
}
function slotCap(loadout, kind) {
    const table = {
        standard: { ball: 5, passive: 5 },
        ballbearer: { ball: 10, passive: 0 },
        hoary: { ball: 2, passive: 8 },
    };
    const layout = table[loadout] ?? table.standard;
    return layout[kind];
}
function pairStatus(primary, second) {
    if (!primary || !second || primary.id === second.id)
        return "";
    if (second.neverPartner)
        return "refused";
    if (primary.partnerOnlyByVote)
        return "vote";
    if ((primary.bans || []).includes(second.id) || (second.bans || []).includes(primary.id))
        return "refused";
    if (primary.allowsAllExcept && !primary.allowsAllExcept.includes(second.id))
        return "works";
    if (second.allowsAllExcept && !second.allowsAllExcept.includes(primary.id))
        return "works";
    return "unknown";
}
function tokenIds(token) {
    return typeof token === "object" ? token.any : [token];
}
function mustEvolve(recipes, a, b) {
    if (!a || !b || a === b)
        return true;
    for (const recipe of recipes) {
        if (recipe.kind !== "ball" || recipe.ingredients.length !== 2)
            continue;
        const t0 = recipe.ingredients[0];
        const t1 = recipe.ingredients[1];
        if (!t0 || !t1)
            continue;
        const hit = (token, id) => tokenIds(token).includes(id);
        if ((hit(t0, a) && hit(t1, b)) || (hit(t0, b) && hit(t1, a)))
            return true;
    }
    return false;
}
globalThis.PitBook = { satisfied, isReady, slotCap, pairStatus, mustEvolve };

"use strict";
(function () {
    const catalog = window.CATALOG;
    if (!catalog) {
        document.body.textContent = "Catalog missing. Run tools/build_catalog.py.";
        return;
    }
    function needQuery(selector) {
        const node = document.querySelector(selector);
        if (!(node instanceof HTMLElement))
            throw new Error(selector);
        return node;
    }
    function need(id) {
        const node = document.getElementById(id);
        if (!(node instanceof HTMLElement))
            throw new Error(id);
        return node;
    }
    function needInput(id) {
        const node = document.getElementById(id);
        if (!(node instanceof HTMLInputElement))
            throw new Error(id);
        return node;
    }
    function field(node, key) {
        return node.dataset[key] ?? "";
    }
    function clicked(event, selector) {
        const target = event.target;
        if (!(target instanceof Element))
            return null;
        const found = target.closest(selector);
        return found instanceof HTMLElement ? found : null;
    }
    function htmlNodes(selector, root = document) {
        return Array.from(root.querySelectorAll(selector)).filter((node) => node instanceof HTMLElement);
    }
    const catalogOrder = new Map(catalog.items.map((item, index) => [item.id, index]));
    const items = new Map(catalog.items.map((item) => [item.id, item]));
    const q = needInput("q");
    const shelf = need("shelf");
    const bench = need("bench");
    const heldEl = need("held");
    const readyEl = need("ready");
    const readyRow = need("ready-row");
    const countEl = need("count");
    const help = need("help");
    const hideRisen = need("hide-risen");
    function fusionFrom(row) {
        if (!row || typeof row !== "object")
            return null;
        const aDesc = Object.getOwnPropertyDescriptor(row, "a");
        const bDesc = Object.getOwnPropertyDescriptor(row, "b");
        const a = aDesc && "value" in aDesc ? aDesc.value : undefined;
        const b = bDesc && "value" in bDesc ? bDesc.value : undefined;
        if (typeof a !== "string" || typeof b !== "string" || a === b)
            return null;
        const left = items.get(a);
        const right = items.get(b);
        if (!left || !right || left.kind !== "ball" || right.kind !== "ball")
            return null;
        return { id: "fuse:" + a + "+" + b, a, b };
    }
    const state = {
        view: "home",
        rank: localStorage.getItem("pitbook-rank") || "all",
        shelfSort: localStorage.getItem("pitbook-shelf-sort") || "game",
        pitSort: localStorage.getItem("pitbook-sort") || "game",
        filter: localStorage.getItem("pitbook-filter") || "balls",
        hideRisen: localStorage.getItem("pitbook-hide-risen") === "1",
        selected: null,
        held: new Set(PitStore.idList(localStorage, "pitbook-held").filter((id) => items.has(id))),
        cursor: 0,
        runFocus: null,
        makeView: localStorage.getItem("pitbook-make-view") || "split",
        makeKind: localStorage.getItem("pitbook-make-kind") || "ball",
        slotNote: "",
        dropAsk: null,
        castId: localStorage.getItem("pitbook-cast") || "warrior",
        partnerId: localStorage.getItem("pitbook-partner") || "",
        loadout: (function () {
            const saved = localStorage.getItem("pitbook-loadout");
            return saved === "ballbearer" || saved === "hoary" ? saved : "standard";
        })(),
        fusions: PitStore.rows(localStorage, "pitbook-fusions").flatMap((row) => {
            const fuse = fusionFrom(row);
            return fuse ? [fuse] : [];
        }),
        parked: PitStore.idList(localStorage, "pitbook-parked").filter((id) => items.has(id)),
    };
    for (const fuse of state.fusions) {
        state.held.delete(fuse.a);
        state.held.delete(fuse.b);
    }
    state.parked = state.parked.filter((id) => !state.held.has(id) && !state.fusions.some((fuse) => fuse.a === id || fuse.b === id));
    const LOADOUTS = {
        standard: { ball: 5, passive: 5, line: "Five ball slots. Five passive slots." },
        ballbearer: { ball: 10, passive: 0, line: "All balls. No passive slots." },
        hoary: { ball: 2, passive: 8, line: "Two ball slots. The rest are passive." },
    };
    const NAME_FIX = { "tormenters-mask": "Tormentor's Mask" };
    function displayName(item) {
        return item ? NAME_FIX[item.id] || item.name : "";
    }
    function sentence(text) {
        const value = (text || "").trim();
        if (!value)
            return "";
        const capped = value[0].toUpperCase() + value.slice(1);
        return /[.!?]$/.test(capped) ? capped : capped + ".";
    }
    function norm(text) {
        return (text || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
    }
    function satisfied(token) {
        return PitBook.satisfied(token, state.held);
    }
    function tokenIds(token) {
        return token && typeof token === "object" ? token.any : [token];
    }
    function depthOf(id, stack = new Set()) {
        if (depthMemo.has(id))
            return depthMemo.get(id) ?? 0;
        const item = items.get(id);
        if (!item || item.tier === "base") {
            depthMemo.set(id, 0);
            return 0;
        }
        if (stack.has(id))
            return 1;
        stack.add(id);
        const recipes = catalog.recipes.filter((recipe) => recipe.result === id);
        if (!recipes.length) {
            depthMemo.set(id, 1);
            return 1;
        }
        let best = 9;
        for (const recipe of recipes) {
            let step = 0;
            for (const token of recipe.ingredients) {
                step = Math.max(step, depthOf(tokenIds(token)[0] ?? "", stack));
            }
            best = Math.min(best, step + 1);
        }
        depthMemo.set(id, best);
        return best;
    }
    const depthMemo = new Map();
    function tokenName(token) {
        if (token && typeof token === "object")
            return "Laser";
        return displayName(items.get(token)) || token;
    }
    function tokenImage(token) {
        const rawId = token && typeof token === "object" ? token.any[0] : token;
        const id = rawId ?? "";
        return items.get(id)?.image || null;
    }
    function recipesOf(id) {
        return catalog.recipes.filter((recipe) => recipe.result === id);
    }
    function recipesUsing(id) {
        return catalog.recipes.filter((recipe) => recipe.ingredients.some((token) => tokenIds(token).includes(id)));
    }
    function isReady(recipe) {
        return PitBook.isReady(recipe.ingredients, state.held);
    }
    function missingCount(recipe) {
        return recipe.ingredients.filter((token) => !satisfied(token)).length;
    }
    function pairedIds() {
        const ids = new Set();
        for (const recipe of readyRecipes()) {
            for (const token of recipe.ingredients) {
                const id = resolveToken(token, state.held);
                if (id && state.held.has(id))
                    ids.add(id);
            }
        }
        return ids;
    }
    function readyRecipes() {
        if (!state.held.size)
            return [];
        const seen = new Set();
        const out = [];
        for (const recipe of catalog.recipes) {
            if (!isReady(recipe) || seen.has(recipe.result))
                continue;
            seen.add(recipe.result);
            out.push(recipe);
        }
        return out.sort((a, b) => (items.get(a.result)?.name ?? "").localeCompare(items.get(b.result)?.name ?? ""));
    }
    function reachableIds() {
        if (!state.held.size)
            return null;
        const ids = new Set(state.held);
        for (const recipe of catalog.recipes) {
            const missing = recipe.ingredients.filter((token) => !satisfied(token));
            if (missing.length === 0)
                ids.add(recipe.result);
            if (missing.length === 1) {
                ids.add(recipe.result);
                tokenIds(missing[0]).forEach((id) => ids.add(id));
            }
        }
        return ids;
    }
    // Run tray.
    function saveHeld() {
        localStorage.setItem("pitbook-held", JSON.stringify([...state.held]));
        localStorage.setItem("pitbook-fusions", JSON.stringify(state.fusions));
        localStorage.setItem("pitbook-parked", JSON.stringify(state.parked));
    }
    // Search and shelf.
    function visibleItems() {
        const query = norm(q.value);
        const reach = reachableIds();
        let list = catalog.items.filter((item) => {
            if (state.filter === "balls" && item.kind !== "ball")
                return false;
            if (state.filter === "passives" && item.kind !== "passive")
                return false;
            if (state.hideRisen && item.dlc)
                return false;
            const depth = depthOf(item.id);
            if (state.rank === "base" && depth !== 0)
                return false;
            if (state.rank === "evolved" && depth !== 1)
                return false;
            if (state.rank === "deep" && depth < 2)
                return false;
            if (!query)
                return true;
            if (norm(item.name).includes(query) || norm(item.description).includes(query))
                return true;
            return recipesOf(item.id).some((recipe) => recipe.ingredients.some((token) => norm(tokenName(token)).includes(query)));
        });
        if (query) {
            list.sort((a, b) => rank(a, query) - rank(b, query) || a.name.localeCompare(b.name));
        }
        else if (state.shelfSort === "az") {
            list.sort((a, b) => a.name.localeCompare(b.name));
        }
        return list;
        function rank(item, query) {
            const name = norm(item.name);
            if (name.startsWith(query))
                return 0;
            if (name.includes(query))
                return 1;
            if (norm(item.description).includes(query))
                return 2;
            return 3;
        }
    }
    function wellHTML(item, size) {
        const src = safeSrc(item && item.image);
        const px = Number(size);
        const dim = Number.isFinite(px) ? String(px) : "84";
        const img = src
            ? `<img src="${escapeHTML(src)}" alt="" width="${dim}" height="${dim}">`
            : `<span class="mono">${escapeHTML((item && item.name || "?").slice(0, 1))}</span>`;
        const mark = item.dlc ? `<span class="risen-mark" title="Risen Ballbylon"></span>` : "";
        return `<span class="well ${Number(size) < 60 ? "mini" : ""}">${img}${mark}</span>`;
    }
    function buttonFor(id, extra = "") {
        const item = items.get(id);
        return item ? ballButton(item, extra) : "";
    }
    function ballButton(item, extra = "") {
        const selected = state.selected === item.id ? ' aria-selected="true"' : ' aria-selected="false"';
        const classes = ["ball"];
        if (state.held.has(item.id))
            classes.push("held");
        if (extra)
            classes.push(extra);
        const reach = state.view === "lookup" ? reachableIds() : null;
        if (reach && !reach.has(item.id) && !state.held.has(item.id))
            classes.push("dim");
        if (reach && readyRecipes().some((recipe) => recipe.result === item.id))
            classes.push("ready");
        // Names are local catalog strings, escaped before they touch innerHTML.
        return `<button type="button" class="${classes.join(" ")}" role="option" data-id="${escapeHTML(item.id)}"${selected}>${wellHTML(item, 84)}<span class="name">${escapeHTML(displayName(item))}</span></button>`;
    }
    // Search and shelf.
    function renderShelf() {
        const list = visibleItems();
        countEl.textContent = String(list.length);
        const query = norm(q.value);
        if (!list.length) {
            shelf.innerHTML = `<p class="bench-desc quiet">Nothing named that.</p>`;
            return;
        }
        if (query) {
            shelf.innerHTML = `<div class="wells">${list.map((item) => ballButton(item)).join("")}</div>`;
            return;
        }
        const groups = [];
        const readyIds = state.view === "lookup" && state.held.size
            ? new Set(readyRecipes().map((recipe) => recipe.result))
            : new Set();
        const order = [
            ["Ready Now", (item) => readyIds.has(item.id)],
            ["Base Balls", (item) => item.kind === "ball" && item.tier === "base" && !readyIds.has(item.id)],
            ["Evolutions", (item) => item.kind === "ball" && item.tier === "evolved" && !readyIds.has(item.id)],
            ["Passives", (item) => item.kind === "passive" && item.tier === "base" && !readyIds.has(item.id)],
            ["Passive Evolutions", (item) => item.kind === "passive" && item.tier === "evolved" && !readyIds.has(item.id)],
        ];
        for (const [label, test] of order) {
            const group = list.filter(test).sort((a, b) => a.name.localeCompare(b.name));
            if (!group.length)
                continue;
            groups.push(`<h2 class="group-label">${label}</h2><div class="wells">${group.map((item) => ballButton(item)).join("")}</div>`);
        }
        shelf.innerHTML = groups.join("");
    }
    function ingredientButton(token, ghost) {
        const rawId = token && typeof token === "object" ? token.any[0] : token;
        const id = rawId ?? "";
        const item = items.get(id);
        const name = tokenName(token);
        const either = token && typeof token === "object" ? `<span class="either">Either</span>` : "";
        const safeName = escapeHTML(name);
        const img = tokenImage(token);
        const src = safeSrc(img);
        const picture = src
            ? `<span class="well mini${ghost ? " ghost" : ""}"><img src="${escapeHTML(src)}" alt=""></span>`
            : `<span class="well mini${ghost ? " ghost" : ""}"><span class="mono">${escapeHTML(name.slice(0, 1))}</span></span>`;
        return `<button type="button" class="ball${ghost ? " ghost" : ""}" data-id="${escapeHTML(id)}"><span class="stack">${picture}<span class="mini-name">${safeName}</span>${either}</span></button>`;
    }
    function missingTokens(recipe) {
        return recipe.ingredients.filter((token) => !satisfied(token));
    }
    function oneAwayGroups() {
        const groups = new Map();
        const seen = new Set();
        for (const recipe of catalog.recipes) {
            const missing = missingTokens(recipe);
            const missingToken = missing[0];
            if (missing.length !== 1 || !missingToken)
                continue;
            const key = tokenName(missingToken);
            const stamp = recipe.result + ":" + key;
            if (seen.has(stamp))
                continue;
            seen.add(stamp);
            const group = groups.get(key);
            if (!group)
                groups.set(key, { token: missingToken, recipes: [recipe] });
            else
                group.recipes.push(recipe);
        }
        return [...groups.values()].sort((a, b) => b.recipes.length - a.recipes.length || tokenName(a.token).localeCompare(tokenName(b.token)));
    }
    function twoAway() {
        const seen = new Set();
        const out = [];
        for (const recipe of catalog.recipes) {
            const missing = missingTokens(recipe);
            if (missing.length !== 2 || seen.has(recipe.result))
                continue;
            if (!recipe.ingredients.some(satisfied))
                continue;
            seen.add(recipe.result);
            out.push({ recipe, missing });
        }
        return out.slice(0, 16);
    }
    function chainTouchesHeld(id, seen = new Set()) {
        if (seen.has(id))
            return false;
        seen.add(id);
        if (state.held.has(id))
            return true;
        const item = items.get(id);
        if (!item || item.tier === "base" || !recipesOf(id).length)
            return false;
        return recipesOf(id).some((recipe) => recipe.ingredients.some((token) => tokenIds(token).some((piece) => chainTouchesHeld(piece, seen))));
    }
    function shortestMissing(id, held, seen = new Set()) {
        if (held.has(id) || seen.has(id))
            return [];
        const item = items.get(id);
        if (!item)
            return [];
        if (item.tier === "base" || !recipesOf(id).length)
            return [id];
        seen.add(id);
        let best = null;
        for (const recipe of recipesOf(id)) {
            const bag = [];
            const branch = new Set(seen);
            for (const token of recipe.ingredients) {
                const piece = resolveToken(token, held);
                if (!piece || held.has(piece))
                    continue;
                bag.push(...shortestMissing(piece, held, branch));
            }
            if (!best || bag.length < best.length)
                best = bag;
        }
        return best || [];
    }
    function furtherTargets() {
        const shown = new Set([
            ...readyRecipes().map((recipe) => recipe.result),
            ...oneAwayGroups().flatMap((group) => group.recipes.map((recipe) => recipe.result)),
        ]);
        const out = [];
        for (const item of catalog.items) {
            if (depthOf(item.id) < 2 || state.held.has(item.id) || shown.has(item.id))
                continue;
            if (!chainTouchesHeld(item.id))
                continue;
            out.push({ item, plan: analyze(item.id) });
        }
        out.sort((a, b) => a.plan.picks - b.plan.picks || a.item.name.localeCompare(b.item.name));
        return out;
    }
    function furtherCard(entry) {
        const missing = [...new Set(shortestMissing(entry.item.id, state.held))];
        const faces = missing.map((id) => {
            const piece = items.get(id);
            return `<span class="need miss"><span class="pit-frame">${piece ? pitArt(piece) : ""}</span><span class="pit-name">${escapeHTML(displayName(piece))}</span></span>`;
        }).join("");
        const n = entry.plan.picks;
        const word = n === 1 ? "1 still to pick" : `${n} still to pick`;
        const on = state.runFocus === entry.item.id ? " on" : "";
        return `<button type="button" class="upgrade further${on}" data-act="card" data-id="${escapeHTML(entry.item.id)}">
      <span class="pit-frame art">${pitArt(entry.item)}</span>
      <span class="upgrade-name">${escapeHTML(displayName(entry.item))}</span>
      <span class="reach">${escapeHTML(word)}</span>
      <span class="pair-line">${faces}</span>
    </button>`;
    }
    // Forecast.
    function renderForecast() {
        if (!state.held.size) {
            bench.innerHTML = `<p class="empty-bench">Click the balls you have. What you can make, and what you are one piece from, shows up here.</p>`;
            return;
        }
        const ready = readyRecipes();
        const groups = oneAwayGroups();
        const later = twoAway();
        const readyHTML = ready.length
            ? `<h2 class="group-label">Ready Now</h2><div class="wells forecast-wells">${ready.map((recipe) => buttonFor(recipe.result, "ready")).join("")}</div>`
            : `<p class="bench-desc quiet">Nothing is ready yet. The next picks are below.</p>`;
        const oneHTML = groups.length
            ? `<h2 class="group-label">One Away</h2>${groups.map((group) => `
          <div class="pick-group">
            <span class="recipe-label">If You Pick</span>
            <div class="recipe">${ingredientButton(group.token, false)}</div>
            <div class="wells forecast-wells">${group.recipes.map((recipe) => buttonFor(recipe.result)).join("")}</div>
          </div>`).join("")}`
            : "";
        const twoHTML = later.length
            ? `<h2 class="group-label">Two Away</h2>${later.map(({ recipe, missing }) => `
          <div class="recipe">${ingredientButton(recipe.result, false)}<span class="op">Needs</span>${missing.map((token) => ingredientButton(token, true)).join('<span class="op">And</span>')}</div>`).join("")}`
            : "";
        bench.innerHTML = `<div class="forecast">${readyHTML}${oneHTML}${twoHTML}</div>`;
        htmlNodes("[data-id]", bench).forEach((button) => {
            button.addEventListener("click", (event) => {
                event.stopPropagation();
                state.view = "lookup";
                localStorage.setItem("pitbook-view", "lookup");
                select(field(button, "id"));
            });
        });
    }
    function eqPiece(token, role, mode = "") {
        const rawId = token && typeof token === "object" ? token.any[0] : token;
        const id = rawId ?? "";
        const have = role === "check" && satisfied(token);
        const klass = role === "check" ? (have ? "have" : "miss") : role;
        const word = role === "check" ? (have ? "Have" : "Need") : role === "this" ? "This" : "Makes";
        const name = tokenName(token);
        const img = tokenImage(token);
        const src = safeSrc(img);
        const art = src
            ? `<span class="eq-art"><img src="${escapeHTML(src)}" alt=""></span>`
            : `<span class="eq-art"><span class="mono">${escapeHTML(name.slice(0, 1))}</span></span>`;
        const either = token && typeof token === "object" ? `<span class="eq-either">Either</span>` : "";
        const body = `${art}<span class="eq-name">${escapeHTML(name)}</span><span class="eq-flag">${word}</span>${either}`;
        const compact = mode ? " compact" : "";
        if (role === "this")
            return `<span class="eq-piece this${compact}">${body}</span>`;
        const hook = mode === "pit" ? `data-step="${escapeHTML(id)}"` : `data-id="${escapeHTML(id)}"`;
        return `<button type="button" class="eq-piece ${klass}${compact}" ${hook}>${body}</button>`;
    }
    function stepNodes(id, seen = new Set(), out = []) {
        if (seen.has(id))
            return out;
        const item = items.get(id);
        const recipes = recipesOf(id);
        if (!item || item.tier === "base" || !recipes.length)
            return out;
        seen.add(id);
        for (const recipe of recipes) {
            for (const token of recipe.ingredients) {
                for (const piece of tokenIds(token))
                    stepNodes(piece, seen, out);
            }
        }
        out.push(id);
        return out;
    }
    function stepsHTML(id, mode) {
        if (depthOf(id) < 2)
            return "";
        const rows = stepNodes(id).map((nodeId, index) => {
            const lines = recipesOf(nodeId).map((recipe, recipeIndex) => {
                const bits = recipe.ingredients.map((token) => eqPiece(token, "check", mode)).join('<span class="op">+</span>');
                const or = recipeIndex ? `<span class="eq-or">or</span>` : "";
                return `${or}<div class="eq-row">${bits}<span class="op">=</span>${eqPiece(nodeId, nodeId === id ? "this" : "check", mode)}</div>`;
            }).join("");
            return `<li><span class="step-num">${index + 1}</span><span class="step-body">${lines}</span></li>`;
        }).join("");
        return `<div class="steps"><span class="recipe-label">Steps</span><p class="eq-caption">Do these in order. The last line is this ball.</p><ol class="step-list">${rows}</ol></div>`;
    }
    // Bench.
    function renderBench() {
        if (state.view === "run")
            return;
        bench.classList.toggle("open", Boolean(state.selected) || window.innerWidth > 980);
        const item = state.selected ? items.get(state.selected) : null;
        if (!item) {
            const ready = readyRecipes();
            if (ready.length) {
                bench.innerHTML = `<h2 class="bench-name">You can make ${ready.length}</h2><div class="wells">${ready
                    .map((recipe) => buttonFor(recipe.result, "ready"))
                    .join("")}</div>`;
                return;
            }
            bench.innerHTML = `<p class="empty-bench">Pick a ball. Hold it for this run.</p>`;
            return;
        }
        const made = recipesOf(item.id);
        const becomes = recipesUsing(item.id);
        const held = state.held.has(item.id);
        const risen = item.dlc ? `<span class="risen-word">Risen</span>` : "";
        const desc = item.description
            ? `<p class="bench-desc">${escapeHTML(sentence(item.description))}</p>`
            : `<p class="bench-desc quiet">The source pages list what this becomes, not what it does on its own.</p>`;
        const steps = stepsHTML(item.id, "wiki");
        const key = steps || made.length || becomes.length
            ? `<p class="eq-key">Green is in this run. Rose is not. This is the ball above.</p>`
            : "";
        const madeHTML = steps
            ? ""
            : made.length
                ? `<div class="wiki-eq"><span class="recipe-label">These make this</span><p class="eq-caption">The two on the left make the ball above.</p>${made
                    .map((recipe, index) => {
                    const bits = recipe.ingredients.map((token) => eqPiece(token, "check")).join('<span class="op">+</span>');
                    const or = index ? `<span class="eq-or">or</span>` : "";
                    return `${or}<div class="eq-row">${bits}<span class="op">=</span>${eqPiece(item.id, "this")}</div>`;
                })
                    .join("")}</div>`
                : "";
        const becomesHTML = becomes.length
            ? `<div class="wiki-eq"><span class="recipe-label">This plus that</span><p class="eq-caption">The ball above, plus the middle one, makes the one on the right.</p>${becomes
                .map((recipe) => {
                const others = recipe.ingredients.filter((token) => !tokenIds(token).includes(item.id));
                const partner = others.map((token) => eqPiece(token, "check")).join('<span class="op">+</span>');
                return `<div class="eq-row">${eqPiece(item.id, "this")}<span class="op">+</span>${partner}<span class="op">=</span>${eqPiece(recipe.result, "makes")}</div>`;
            })
                .join("")}</div>`
            : "";
        bench.innerHTML = `
      <div class="portrait settle">${wellHTML(item, 196)}</div>
      <h2 class="bench-name">${escapeHTML(displayName(item))}${risen}</h2>
      ${desc}
      <div class="bench-actions">
        <button type="button" id="hold" class="add-run" aria-pressed="${held}">${held ? "Drop" : "Add to Run"}</button>
      </div>
      <p class="bench-desc quiet">Level each piece to 3, then take it at a Fusion Reactor.</p>
      ${key}
      ${steps}
      ${madeHTML}
      ${becomesHTML}
    `;
        const portrait = bench.querySelector(".portrait");
        requestAnimationFrame(() => portrait && portrait.classList.remove("settle"));
        need("hold").addEventListener("click", () => toggleHold(item.id));
        htmlNodes("[data-id]", bench).forEach((button) => {
            button.addEventListener("click", (event) => {
                event.stopPropagation();
                select(field(button, "id"));
            });
        });
    }
    // Run tray.
    function renderTray() {
        const held = [...state.held].map((id) => items.get(id)).filter((item) => !!item);
        const fuseWells = state.fusions.map((fuse) => `<button type="button" class="ball held" data-id="${escapeHTML(fuse.id)}" aria-label="${escapeHTML(fuseName(fuse))}"><span class="well mini fuse-well">${artFor(fuse.a)}${artFor(fuse.b)}</span></button>`);
        heldEl.innerHTML = (held.length || fuseWells.length)
            ? fuseWells.join("") + held.map((item) => `<button type="button" class="ball held" data-id="${escapeHTML(item.id)}" aria-label="${escapeHTML(item.name)}">${wellHTML(item, 48)}</button>`).join("")
            : `<span class="either">None yet</span>`;
        const ready = readyRecipes();
        readyRow.hidden = ready.length === 0;
        readyEl.innerHTML = ready
            .map((recipe) => {
            const item = items.get(recipe.result);
            if (!item)
                return "";
            return `<button type="button" class="ball ready" data-id="${escapeHTML(item.id)}" aria-label="${escapeHTML(item.name)}">${wellHTML(item, 48)}</button>`;
        })
            .join("");
    }
    function artFor(id) {
        const item = items.get(id);
        return item ? pitArt(item) : "";
    }
    function pitArt(item) {
        const name = displayName(item);
        const src = item && safeSrc(item.image);
        if (src)
            return `<img src="${escapeHTML(src)}" alt="" draggable="false">`;
        return `<span class="pit-letter">${escapeHTML((name || "?").slice(0, 1))}</span>`;
    }
    function resolveToken(token, held) {
        const ids = tokenIds(token);
        const have = ids.find((id) => held.has(id));
        if (have)
            return have;
        return ids.slice().sort((a, b) => (items.get(a)?.tier === "base" ? 0 : 1) - (items.get(b)?.tier === "base" ? 0 : 1))[0];
    }
    function countKind(set, kind) {
        let n = 0;
        for (const id of set)
            if (items.get(id)?.kind === kind)
                n++;
        return n;
    }
    // Reach is a slot-and-depth fit, not a drop rate. Evolving frees a slot, so
    // the peak is how many you must hold at once. Five ball slots, five passive slots.
    function analyze(targetId) {
        function craft(id, held, visiting) {
            const item = items.get(id);
            if (!item || visiting.has(id))
                return { ok: false, picks: 99, depth: 9, peakB: 9, peakP: 9 };
            if (held.has(id))
                return { ok: true, picks: 0, depth: 0, peakB: countKind(held, "ball"), peakP: countKind(held, "passive") };
            if (item.tier === "base") {
                const next = new Set(held);
                next.add(id);
                const peakB = countKind(next, "ball");
                const peakP = countKind(next, "passive");
                return { ok: roomOk(peakB, peakP), picks: 1, depth: 0, peakB, peakP };
            }
            let best = null;
            for (const recipe of recipesOf(id)) {
                const snapshot = new Set(held);
                let picks = 0;
                let depth = 1;
                let peakB = countKind(snapshot, "ball");
                let peakP = countKind(snapshot, "passive");
                let ok = true;
                const seen = new Set(visiting);
                seen.add(id);
                for (const token of recipe.ingredients) {
                    const ing = resolveToken(token, snapshot);
                    if (!ing || snapshot.has(ing))
                        continue;
                    const sub = craft(ing, snapshot, seen);
                    if (!sub.ok) {
                        ok = false;
                        break;
                    }
                    picks += sub.picks;
                    depth = Math.max(depth, sub.depth + 1);
                    peakB = Math.max(peakB, sub.peakB, countKind(snapshot, "ball"));
                    peakP = Math.max(peakP, sub.peakP, countKind(snapshot, "passive"));
                    snapshot.add(ing);
                    peakB = Math.max(peakB, countKind(snapshot, "ball"));
                    peakP = Math.max(peakP, countKind(snapshot, "passive"));
                }
                if (!ok || !roomOk(peakB, peakP))
                    continue;
                const plan = { ok: true, picks, depth, peakB, peakP };
                if (!best || plan.picks < best.picks || (plan.picks === best.picks && plan.depth < best.depth))
                    best = plan;
            }
            return best || { ok: false, picks: 99, depth: 9, peakB: 9, peakP: 9 };
        }
        return craft(targetId, new Set(state.held), new Set());
    }
    function reachPercent(plan) {
        if (!plan || !plan.ok)
            return 0;
        if (plan.picks === 0)
            return 100;
        const score = 100 * Math.pow(0.78, plan.picks) * Math.pow(0.62, Math.max(0, plan.depth - 1));
        return Math.max(1, Math.min(99, Math.round(score)));
    }
    function slotCap(kind) {
        return PitBook.slotCap(state.loadout, kind);
    }
    function roomOk(peakB, peakP) {
        return peakB + state.fusions.length <= slotCap("ball") && peakP <= slotCap("passive");
    }
    function isFusionId(id) {
        return typeof id === "string" && id.startsWith("fuse:");
    }
    function fusionById(id) {
        return state.fusions.find((fuse) => fuse.id === id) || null;
    }
    function fuseName(fuse) {
        return displayName(items.get(fuse.a)) + " + " + displayName(items.get(fuse.b));
    }
    function mustEvolve(a, b) {
        return PitBook.mustEvolve(catalog.recipes, a, b);
    }
    function unfusedBalls() {
        return [...state.held].map((id) => items.get(id)).filter((item) => !!item && item.kind === "ball");
    }
    function fusePairs() {
        const balls = unfusedBalls();
        const pairs = [];
        for (let i = 0; i < balls.length; i++) {
            for (let j = i + 1; j < balls.length; j++) {
                const left = balls[i];
                const right = balls[j];
                if (!left || !right || mustEvolve(left.id, right.id))
                    continue;
                pairs.push([left, right]);
            }
        }
        return pairs;
    }
    function commitFusion(a, b) {
        if (!items.has(a) || !items.has(b) || a === b)
            return false;
        if (!state.held.has(a) || !state.held.has(b))
            return false;
        const left = items.get(a);
        const right = items.get(b);
        if (!left || !right || left.kind !== "ball" || right.kind !== "ball")
            return false;
        if (mustEvolve(a, b)) {
            state.slotNote = "Those two have an evolution. Take that, not a fusion.";
            return false;
        }
        const id = "fuse:" + a + "+" + b;
        if (state.fusions.some((fuse) => fuse.id === id))
            return false;
        state.held.delete(a);
        state.held.delete(b);
        state.fusions.push({ id, a, b });
        state.runFocus = id;
        state.dropAsk = null;
        state.slotNote = "Fused. One ball slot opened.";
        saveHeld();
        return true;
    }
    function swapHeld(id, targetId) {
        const order = [...state.held];
        const from = order.indexOf(id);
        const to = order.indexOf(targetId);
        if (from < 0 || to < 0)
            return;
        [order[from], order[to]] = [order[to], order[from]];
        state.held = new Set(order);
        state.dropAsk = null;
        state.slotNote = "";
        saveHeld();
    }
    function splitFusion(id) {
        const fuse = fusionById(id);
        if (!fuse)
            return;
        state.fusions = state.fusions.filter((row) => row.id !== id);
        if (state.runFocus === id)
            state.runFocus = fuse.a;
        for (const part of [fuse.a, fuse.b]) {
            if (heldCount("ball") < slotCap("ball"))
                state.held.add(part);
            else if (!state.parked.includes(part))
                state.parked.push(part);
        }
        state.slotNote = "Split. Both balls are back, if a slot was open.";
        saveHeld();
    }
    function refitSlots() {
        const back = [];
        for (const id of state.parked) {
            const item = items.get(id);
            if (!item)
                continue;
            if (heldCount(item.kind) < slotCap(item.kind))
                state.held.add(id);
            else
                back.push(id);
        }
        const balls = [...state.held].filter((id) => items.get(id)?.kind === "ball");
        const ballRoom = Math.max(0, slotCap("ball") - state.fusions.length);
        if (balls.length > ballRoom) {
            for (const id of balls.slice(ballRoom)) {
                state.held.delete(id);
                back.push(id);
            }
        }
        while (heldCount("ball") > slotCap("ball") && state.fusions.length) {
            const fuse = state.fusions.pop();
            if (!fuse)
                break;
            back.push(fuse.a, fuse.b);
        }
        const passives = [...state.held].filter((id) => items.get(id)?.kind === "passive");
        if (passives.length > slotCap("passive")) {
            for (const id of passives.slice(slotCap("passive"))) {
                state.held.delete(id);
                back.push(id);
            }
        }
        state.parked = [...new Set(back.filter((id) => items.has(id) && !state.held.has(id)))];
        saveHeld();
    }
    function restoreParked(id) {
        const item = items.get(id);
        if (!item || !state.parked.includes(id))
            return;
        if (heldCount(item.kind) >= slotCap(item.kind)) {
            state.runFocus = id;
            state.slotNote = "No room for that on this character.";
            return;
        }
        state.parked = state.parked.filter((row) => row !== id);
        state.held.add(id);
        state.slotNote = "";
        saveHeld();
    }
    function syncLoadout() {
        const select = document.getElementById("loadout");
        if (select instanceof HTMLSelectElement && select.value !== state.loadout)
            select.value = state.loadout;
        const line = need("loadout-line");
        if (line)
            line.textContent = (LOADOUTS[state.loadout] || LOADOUTS.standard).line;
    }
    function fusionSlot(fuse) {
        const a = items.get(fuse.a);
        const b = items.get(fuse.b);
        return `<button type="button" class="slot fused" draggable="true" data-act="drop" data-kind="ball" data-id="${escapeHTML(fuse.id)}">
      <span class="pit-frame fuse-frame">${a ? pitArt(a) : ""}${b ? pitArt(b) : ""}</span>
      <span class="slot-name">${escapeHTML(fuseName(fuse))}</span>
    </button>`;
    }
    function parkedHTML() {
        if (!state.parked.length)
            return "";
        const bits = state.parked.map((id) => {
            const item = items.get(id);
            if (!item)
                return "";
            return `<button type="button" class="pit-icon parked" data-act="parked" data-id="${escapeHTML(id)}"><span class="pit-frame icon-frame">${pitArt(item)}</span><span class="pit-name">${escapeHTML(displayName(item))}</span></button>`;
        }).join("");
        return `<div class="slot-band"><h3 class="pit-kicker">Doesn't fit</h3><p class="pit-empty">This character has no room. Switch back and they return if a slot is open.</p><div class="pit-matches">${bits}</div></div>`;
    }
    function fuseCard(a, b) {
        const name = displayName(a) + " + " + displayName(b);
        return `<button type="button" class="upgrade fuse-card" draggable="true" data-act="fuse" data-a="${escapeHTML(a.id)}" data-b="${escapeHTML(b.id)}" data-id="fuse:${escapeHTML(a.id)}+${escapeHTML(b.id)}">
      <span class="fuse-art"><span class="pit-frame">${pitArt(a)}</span><span class="plus">+</span><span class="pit-frame">${pitArt(b)}</span></span>
      <span class="upgrade-name">${escapeHTML(name)}</span>
      <span class="reach">Opens a slot</span>
    </button>`;
    }
    function fuseBand() {
        const balls = unfusedBalls();
        const pairs = fusePairs();
        const lead = `<h3 class="pit-kicker make-band">Fuse</h3>`;
        if (balls.length < 2) {
            return `${lead}<p class="pit-empty">Drop one ball on the other. They become one slot. A fused ball cannot fuse again.</p>`;
        }
        if (!pairs.length) {
            return `${lead}<p class="pit-empty">These two have an evolution. Take that. Drop is for two balls with no evolution together.</p>`;
        }
        return `${lead}<p class="pit-empty">Drop one ball on the other in the slots. They become one, and a slot opens.</p><div class="upgrade-grid fuse-grid">${pairs.map(([a, b]) => fuseCard(a, b)).join("")}</div>`;
    }
    function halfBlock(item) {
        if (!item)
            return "";
        const made = recipesOf(item.id).slice(0, 2).map((recipe) => recipe.ingredients.map((token) => tokenName(token)).join(" + ")).join(" or ");
        const madeHTML = made ? `<p class="plaque-becomes">Made from ${escapeHTML(made)}.</p>` : "";
        return `<div class="plaque-piece have">
      <span class="pit-frame">${pitArt(item)}</span>
      <div class="plaque-copy">
        <strong>${escapeHTML(displayName(item))}</strong>
        <span class="plaque-flag">In the fuse</span>
        <p>${escapeHTML(sentence(item.description) || "The pages list the recipe, not a separate effect.")}</p>
        ${madeHTML}
      </div>
    </div>`;
    }
    function fusionPlaque(fuse) {
        const a = items.get(fuse.a);
        const b = items.get(fuse.b);
        return `<div class="plaque-head">
      <span class="pit-frame plaque-art fuse-frame">${a ? pitArt(a) : ""}${b ? pitArt(b) : ""}</span>
      <div class="plaque-copy">
        <strong>${escapeHTML(fuseName(fuse))}</strong>
        <p>Keeps both effects. A fused ball cannot fuse again. The open slot can take another ball, and that one can still evolve.</p>
      </div>
    </div>
    ${halfBlock(a)}
    ${halfBlock(b)}
    ${a ? stepsHTML(a.id, "pit") : ""}
    ${b ? stepsHTML(b.id, "pit") : ""}`;
    }
    // Pit.
    function renderPit() {
        const shelfEl = need("pit-shelf");
        const slotsEl = need("pit-slots");
        const boardEl = need("pit-board");
        const list = visibleItems();
        if (state.pitSort === "az")
            list.sort((a, b) => a.name.localeCompare(b.name));
        else
            list.sort((a, b) => (catalogOrder.get(a.id) ?? 0) - (catalogOrder.get(b.id) ?? 0));
        htmlNodes("[data-pit-sort]").forEach((button) => {
            button.setAttribute("aria-pressed", String(field(button, "pitSort") === state.pitSort));
        });
        const balls = list.filter((item) => item.kind === "ball");
        const passives = list.filter((item) => item.kind === "passive");
        const paired = pairedIds();
        const icon = (item) => `
      <button type="button" class="pit-icon${state.held.has(item.id) ? " in-run" : ""}${paired.has(item.id) ? " paired" : ""}" draggable="true" data-act="pick" data-id="${escapeHTML(item.id)}">
        <span class="pit-frame icon-frame">${pitArt(item)}</span>
        <span class="pit-name">${escapeHTML(displayName(item))}</span>
      </button>`;
        shelfEl.innerHTML = (balls.length ? `<h3 class="pit-kicker">Balls</h3><div class="pit-matches">${balls.map(icon).join("")}</div>` : "")
            + (passives.length ? `<h3 class="pit-kicker">Passives</h3><div class="pit-matches">${passives.map(icon).join("")}</div>` : "")
            || `<p class="pit-empty">Nothing named that.</p>`;
        const held = [...state.held].map((id) => items.get(id)).filter((item) => !!item);
        const band = (kind, title) => {
            const cap = slotCap(kind);
            if (!cap)
                return "";
            const mine = held.filter((item) => item.kind === kind);
            const slots = [];
            if (kind === "ball") {
                for (const fuse of state.fusions)
                    slots.push(fusionSlot(fuse));
            }
            for (const item of mine) {
                slots.push(`
        <button type="button" class="slot${paired.has(item.id) ? " paired" : ""}" draggable="true" data-act="drop" data-kind="${kind}" data-id="${escapeHTML(item.id)}">
          <span class="pit-frame">${pitArt(item)}</span>
          <span class="slot-name">${escapeHTML(displayName(item))}</span>
        </button>`);
            }
            while (slots.length < cap)
                slots.push(`<div class="slot empty pit-frame" data-kind="${kind}"></div>`);
            const count = mine.length + (kind === "ball" ? state.fusions.length : 0);
            const cols = Math.min(5, cap);
            return `<div class="slot-band"><h3 class="pit-kicker">${title} ${count}/${cap}</h3><div class="five" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr))">${slots.join("")}</div></div>`;
        };
        // Names and ids come from the local catalog. escapeHTML covers every interpolated string.
        slotsEl.innerHTML = band("ball", "Balls") + band("passive", "Passives")
            + parkedHTML()
            + (state.slotNote ? `<p class="slot-note">${escapeHTML(state.slotNote)}</p>` : "");
        syncLoadout();
        const ask = need("drop-ask");
        const askLine = need("drop-ask-line");
        const pending = state.dropAsk;
        const dragItem = pending ? items.get(pending.drag) : null;
        const targetItem = pending ? items.get(pending.target) : null;
        if (ask && askLine && pending && dragItem && targetItem && state.held.has(pending.drag) && state.held.has(pending.target)) {
            ask.hidden = false;
            askLine.textContent = displayName(dragItem) + " on " + displayName(targetItem) + ". Fuse them, or just swap?";
            const fuseBtn = ask.querySelector("[data-ask=\"fuse\"]");
            if (fuseBtn instanceof HTMLElement && !ask.contains(document.activeElement))
                fuseBtn.focus();
        }
        else if (ask) {
            ask.hidden = true;
        }
        const ready = readyRecipes();
        const away = oneAwayGroups().flatMap((group) => group.recipes);
        const further = furtherTargets();
        const fuseFocus = isFusionId(state.runFocus) ? fusionById(state.runFocus) : null;
        const focus = fuseFocus ? null : (state.runFocus ? items.get(state.runFocus) : null);
        const block = (kind, title) => {
            const readyHere = ready.filter((recipe) => items.get(recipe.result)?.kind === kind);
            const awayHere = away.filter((recipe) => items.get(recipe.result)?.kind === kind);
            const deepHere = further.filter((entry) => entry.item.kind === kind);
            if (!readyHere.length && !awayHere.length && !deepHere.length)
                return "";
            return `<h3 class="pit-kicker pane-kind">${title}</h3>`
                + (readyHere.length ? `<h3 class="pit-kicker make-band">Ready</h3><div class="upgrade-grid">${readyHere.map((recipe) => upgradeCard(recipe, true)).join("")}</div>` : "")
                + (awayHere.length ? `<h3 class="pit-kicker make-band">One Piece Away</h3><div class="upgrade-grid">${awayHere.map((recipe) => upgradeCard(recipe, false)).join("")}</div>` : "")
                + (deepHere.length ? `<h3 class="pit-kicker make-band top-line">Top line</h3><p class="pit-empty">More than one fusion. Click one. The steps open in the blue box.</p><div class="upgrade-grid">${deepHere.map(furtherCard).join("")}</div>` : "");
        };
        const plaqueEl = need("pit-plaque");
        plaqueEl.innerHTML = `<div class="plaque-scroll">${fuseFocus
            ? fusionPlaque(fuseFocus)
            : focus
                ? plaqueHTML(focus)
                : `<p class="plaque-wait">Click a picture to read it. Drop one ball on another and they become one slot.</p>`}</div>`;
        const one = state.makeView === "one";
        htmlNodes("[data-make-view]").forEach((button) => {
            button.setAttribute("aria-pressed", String(field(button, "makeView") === state.makeView));
        });
        htmlNodes("[data-make-kind]").forEach((button) => {
            button.setAttribute("aria-pressed", String(field(button, "makeKind") === state.makeKind));
        });
        need("make-kind").hidden = !one;
        const showBalls = !one || state.makeKind !== "passive";
        const showPassives = !one || state.makeKind === "passive";
        const column = (kind, title, empty) => {
            if (slotCap(kind) === 0) {
                return `<div class="make-col"><h3 class="pit-kicker pane-kind">${title}</h3><p class="pit-empty">This character has no ${kind} slots.</p></div>`;
            }
            const body = block(kind, title);
            const fuse = kind === "ball" ? fuseBand() : "";
            const main = body || `<h3 class="pit-kicker pane-kind">${title}</h3><p class="pit-empty">${empty}</p>`;
            return `<div class="make-col">${main}${fuse}</div>`;
        };
        const setBoard = (html) => {
            const tops = htmlNodes(".make-col", boardEl).map((col) => col.scrollTop);
            boardEl.innerHTML = html;
            htmlNodes(".make-col", boardEl).forEach((col, index) => {
                if (tops[index])
                    col.scrollTop = tops[index];
            });
        };
        if (!state.held.size && !state.fusions.length) {
            setBoard(`<div class="make-split${one ? " is-one" : ""}">${showBalls ? column("ball", "Balls", "Mark what you are holding.") : ""}${showPassives ? column("passive", "Passives", "Passives show up here.") : ""}</div>`);
            return;
        }
        const ballCol = column("ball", "Balls", "No ball pairs yet.");
        const passiveCol = column("passive", "Passives", "No passive pairs yet.");
        if (!ready.length && !away.length && !further.length) {
            setBoard(`<div class="make-split${one ? " is-one" : ""}">${showBalls ? column("ball", "Balls", "Nothing is one piece away yet.") : ""}${showPassives ? column("passive", "Passives", "Nothing is one piece away yet.") : ""}</div>`);
            return;
        }
        setBoard(`<div class="make-split${one ? " is-one" : ""}">${showBalls ? ballCol : ""}${showPassives ? passiveCol : ""}</div>`);
    }
    function plaqueHTML(item) {
        const recipes = recipesOf(item.id)
            .slice()
            .sort((a, b) => missingCount(a) - missingCount(b))
            .slice(0, 2);
        const pairs = recipes.map((recipe) => {
            const bits = recipe.ingredients.map((token) => {
                const id = resolveToken(token, state.held);
                const piece = items.get(id);
                const have = satisfied(token);
                const desc = piece && piece.description
                    ? sentence(piece.description)
                    : "The pages list the recipe, not a separate effect.";
                return `<div class="plaque-piece ${have ? "have" : "miss"}">
          <span class="pit-frame">${piece ? pitArt(piece) : ""}</span>
          <div class="plaque-copy">
            <strong>${escapeHTML(tokenName(token))}</strong>
            <span class="plaque-flag">${have ? "Have" : "Need"}</span>
            <p>${escapeHTML(desc)}</p>
          </div>
        </div>`;
            }).join("");
            return `<div class="plaque-pair">${bits}</div>`;
        }).join("");
        const own = sentence(item.description) || "The pages list the recipe, not a separate effect.";
        const becomes = recipes.length
            ? ""
            : recipesUsing(item.id).slice(0, 6).map((recipe) => {
                const result = items.get(recipe.result);
                return result ? escapeHTML(displayName(result)) : "";
            }).filter(Boolean).join(", ");
        const becomesHTML = becomes ? `<p class="plaque-becomes">Becomes ${becomes}.</p>` : "";
        return `<div class="plaque-head">
      <span class="pit-frame plaque-art">${pitArt(item)}</span>
      <div class="plaque-copy">
        <strong>${escapeHTML(displayName(item))}</strong>
        <p>${escapeHTML(own)}</p>
      </div>
    </div>
    ${stepsHTML(item.id, "pit")}
    ${pairs}
    ${becomesHTML}`;
    }
    function recipeBits(recipe) {
        return recipe.ingredients.map((token, index) => {
            const id = resolveToken(token, state.held);
            const piece = items.get(id);
            const have = satisfied(token);
            const plus = index ? `<span class="plus">+</span>` : "";
            return `${plus}<span class="need ${have ? "have" : "miss"}"><span class="pit-frame">${piece ? pitArt(piece) : ""}</span><span class="pit-name">${escapeHTML(tokenName(token))}</span><span class="pit-name">${have ? "Have" : "Need"}</span></span>`;
        }).join("");
    }
    function upgradeCard(recipe, ready) {
        const item = items.get(recipe.result);
        if (!item)
            return "";
        const plan = analyze(item.id);
        const pct = reachPercent(plan);
        const on = state.runFocus === item.id ? " on" : "";
        const reach = pct === 0 ? "No Room" : pct + "%";
        return `<button type="button" class="upgrade${ready ? " ready" : ""}${on}" draggable="true" data-act="card" data-id="${escapeHTML(item.id)}">
      <span class="pit-frame art">${pitArt(item)}</span>
      <span class="upgrade-name">${escapeHTML(displayName(item))}</span>
      <span class="pair-line">${recipeBits(recipe)}</span>
      <span class="reach">${ready ? "Ready" : "Reach"} ${escapeHTML(reach)}</span>
    </button>`;
    }
    const castBook = window.CHARACTERS || { characters: [], guides: [] };
    const castById = new Map(castBook.characters.map((row) => [row.id, row]));
    function pairStatus(primary, second) {
        return PitBook.pairStatus(primary, second);
    }
    function castArt(row) {
        const src = row && safeSrc(row.portrait);
        if (!src)
            return `<span class="pit-letter">?</span>`;
        const photo = src.endsWith(".jpg") ? " class=\"photo\"" : "";
        return `<img${photo} src="${escapeHTML(src)}" alt="">`;
    }
    function ballByName(name) {
        if (!name)
            return null;
        const want = name.toLowerCase();
        return [...items.values()].find((item) => item.name.toLowerCase() === want) || null;
    }
    // Roster.
    function renderCast() {
        const query = q.value.trim().toLowerCase();
        const rows = castBook.characters.filter((row) => !query || row.name.toLowerCase().includes(query) || (row.ball || "").toLowerCase().includes(query))
            .sort((a, b) => a.name.localeCompare(b.name));
        if (!rows.some((row) => row.id === state.castId) && rows[0])
            state.castId = rows[0].id;
        const roster = need("cast-roster");
        const sheet = need("cast-sheet");
        roster.innerHTML = `<div class="cast-grid">${rows.map((row) => `<button type="button" class="cast-card${row.id === state.castId ? " on" : ""}" data-cast="${escapeHTML(row.id)}"><span class="pit-frame">${castArt(row)}</span><span class="cast-name">${escapeHTML(row.name.replace(/^The /, ""))}</span></button>`).join("")}</div>`;
        const who = castById.get(state.castId);
        if (!who) {
            sheet.innerHTML = "";
            countEl.textContent = "0";
            return;
        }
        const ball = ballByName(who.ball);
        const guides = (castBook.guides || []).filter((pair) => pair.includes(who.id)).map((pair) => castById.get(pair.find((id) => id !== who.id) ?? "")).filter((row) => !!row);
        const partner = castById.get(state.partnerId);
        const status = pairStatus(who, partner);
        const statusLine = !partner ? "Shift-click a portrait to test them as the second. A normal click opens them."
            : status === "refused" ? `${partner.name} cannot be the second character with ${who.name}.`
                : status === "vote" ? `${who.name} only takes a partner if the Twitch vote is on. The Matchmaker cannot add one.`
                    : status === "works" ? `${who.name} can run with ${partner.name} as the second.`
                        : `The published pages do not say whether ${who.name} can take ${partner.name}. The wiki's ban table is still empty.`;
        const refused = castBook.characters.filter((row) => row.id !== who.id && ((who.bans || []).includes(row.id) || (row.bans || []).includes(who.id)));
        sheet.innerHTML = `
      <div class="cast-portrait pit-frame">${castArt(who)}</div>
      <h2 class="pit-title">${escapeHTML(who.name)}</h2>
      <p class="pair-note">${escapeHTML(who.flavor)}</p>
      <h3 class="cast-kicker">Does</h3>
      <p class="pair-note">${escapeHTML(who.ability)}</p>
      <h3 class="cast-kicker">Starts with</h3>
      <p class="pair-note">${who.ball ? `<button type="button" class="pit-text" data-ball="${escapeHTML(ball ? ball.id : "")}">${escapeHTML(who.ball)}</button>` : "No starter ball."}</p>
      <h3 class="cast-kicker">Unlock</h3>
      <p class="pair-note">${escapeHTML(who.unlock)}</p>
      <h3 class="cast-kicker">Refused</h3>
      ${refused.length ? `<div class="pair-row">${refused.map((row) => `<button type="button" class="pair-chip refused" data-partner="${escapeHTML(row.id)}"><span class="pit-frame">${castArt(row)}</span><span class="cast-name">${escapeHTML(row.name.replace(/^The /, ""))}</span></button>`).join("")}</div>` : `<p class="pair-note">No named ban is published for this character.</p>`}
      <p class="pair-note">The False Messiah can never be picked as the second character. As the lead, they only get a partner if the Twitch vote is on.</p>
      <h3 class="cast-kicker">Guides pair this with</h3>
      ${guides.length ? `<div class="pair-row">${guides.map((row) => `<button type="button" class="pair-chip" data-partner="${escapeHTML(row.id)}"><span class="pit-frame">${castArt(row)}</span><span class="cast-name">${escapeHTML(row.name.replace(/^The /, ""))}</span></button>`).join("")}</div><p class="pair-note">A guide recommendation. Not a rule about who the game allows.</p>` : `<p class="pair-note">No guide pair is filed for this character.</p>`}
      <h3 class="cast-kicker">Check a partner</h3>
      <p class="pair-note">${escapeHTML(statusLine)}</p>`;
        countEl.textContent = String(rows.length);
    }
    function render() {
        const app = needQuery(".app");
        app.classList.toggle("is-home", state.view === "home");
        app.classList.toggle("is-run", state.view === "run");
        app.classList.toggle("is-cast", state.view === "cast");
        app.classList.toggle("is-settings", state.view === "settings");
        need("pit").hidden = state.view !== "run";
        need("cast").hidden = state.view !== "cast";
        q.placeholder = state.view === "cast" ? "Type a character" : "Type a ball";
        htmlNodes("[data-filter]").forEach((button) => {
            button.setAttribute("aria-pressed", String(field(button, "filter") === state.filter));
        });
        htmlNodes("[data-view]").forEach((button) => {
            button.setAttribute("aria-pressed", String(field(button, "view") === state.view));
        });
        hideRisen.setAttribute("aria-pressed", String(state.hideRisen));
        htmlNodes("#rank, #pit-rank").forEach((select) => {
            if (select instanceof HTMLSelectElement)
                select.value = state.rank;
        });
        htmlNodes("[data-shelf-sort]").forEach((button) => {
            button.setAttribute("aria-pressed", String(field(button, "shelfSort") === state.shelfSort));
        });
        if (state.view === "lookup") {
            const list = visibleItems();
            if (!list.some((item) => item.id === state.selected)) {
                const pick = list.find((item) => item.image) || list[0];
                if (pick)
                    state.selected = pick.id;
            }
        }
        if (state.view === "run")
            renderPit();
        else if (state.view === "cast")
            renderCast();
        else if (state.view !== "home" && state.view !== "settings") {
            renderShelf();
            renderBench();
            renderTray();
        }
        const buttons = htmlNodes(".ball", shelf);
        if (state.selected) {
            const index = buttons.findIndex((button) => field(button, "id") === state.selected);
            if (index >= 0)
                state.cursor = index;
        }
    }
    function select(id) {
        state.selected = id;
        render();
        const button = shelf.querySelector(`[data-id="${CSS.escape(id)}"]`);
        if (button)
            button.scrollIntoView({ block: "nearest" });
    }
    function toggleHold(id) {
        if (!items.has(id))
            return;
        const item = items.get(id);
        if (!item)
            return;
        if (state.held.has(id)) {
            state.held.delete(id);
            state.slotNote = "";
        }
        else if (heldCount(item.kind) >= slotCap(item.kind)) {
            state.slotNote = slotCap(item.kind) === 0
                ? (item.kind === "ball" ? "This character has no ball slots." : "This character has no passive slots.")
                : (item.kind === "ball" ? "Ball slots are full." : "Passive slots are full.");
        }
        else {
            state.held.add(id);
            state.slotNote = "";
        }
        saveHeld();
        render();
    }
    function heldCount(kind) {
        let n = 0;
        for (const id of state.held)
            if (items.get(id)?.kind === kind)
                n++;
        if (kind === "ball")
            n += state.fusions.length;
        return n;
    }
    function escapeHTML(text) {
        return PitText.escapeHTML(text);
    }
    function safeSrc(src) {
        return PitText.safeSrc(src);
    }
    function move(dx, dy) {
        const buttons = htmlNodes(".ball", shelf);
        if (!buttons.length)
            return;
        const wells = shelf.querySelector(".wells");
        const width = wells instanceof HTMLElement ? wells.offsetWidth : 0;
        const columns = Math.max(1, Math.round(width / 108) || 1);
        let index = buttons.findIndex((button) => field(button, "id") === state.selected);
        if (index < 0)
            index = state.cursor || 0;
        const next = dy ? index + dy * columns : index + dx;
        const clamped = Math.max(0, Math.min(buttons.length - 1, next));
        state.cursor = clamped;
        const picked = buttons[clamped];
        if (picked)
            select(field(picked, "id"));
    }
    shelf.addEventListener("click", (event) => {
        const button = clicked(event, "[data-id]");
        if (!button)
            return;
        if (state.view === "run") {
            toggleHold(field(button, "id"));
            return;
        }
        if (event.shiftKey)
            toggleHold(field(button, "id"));
        else
            select(field(button, "id"));
    });
    heldEl.addEventListener("click", (event) => {
        const button = clicked(event, "[data-id]");
        if (!button)
            return;
        if (isFusionId(field(button, "id"))) {
            state.view = "run";
            state.runFocus = field(button, "id");
            localStorage.setItem("pitbook-view", "run");
            render();
            return;
        }
        if (event.shiftKey)
            toggleHold(field(button, "id"));
        else
            select(field(button, "id"));
    });
    readyEl.addEventListener("click", (event) => {
        const button = clicked(event, "[data-id]");
        if (button)
            select(field(button, "id"));
    });
    htmlNodes("[data-filter]").forEach((button) => {
        button.addEventListener("click", () => {
            state.filter = field(button, "filter");
            localStorage.setItem("pitbook-filter", state.filter);
            render();
            q.focus();
        });
    });
    // View router.
    htmlNodes("[data-view]").forEach((button) => {
        button.addEventListener("click", () => {
            state.view = field(button, "view");
            localStorage.setItem("pitbook-view", state.view);
            render();
            q.focus();
        });
    });
    let slotClickTimer = 0;
    need("pit").addEventListener("click", (event) => {
        const viewBtn = clicked(event, "[data-make-view]");
        if (viewBtn) {
            state.makeView = field(viewBtn, "makeView");
            localStorage.setItem("pitbook-make-view", state.makeView);
            renderPit();
            return;
        }
        const kindBtn = clicked(event, "[data-make-kind]");
        if (kindBtn) {
            state.makeKind = field(kindBtn, "makeKind");
            localStorage.setItem("pitbook-make-kind", state.makeKind);
            renderPit();
            return;
        }
        if (didDrag) {
            didDrag = false;
            return;
        }
        const fuseBtn = clicked(event, "[data-act=\"fuse\"]");
        if (fuseBtn) {
            commitFusion(field(fuseBtn, "a"), field(fuseBtn, "b"));
            render();
            return;
        }
        const step = clicked(event, "[data-step]");
        if (step) {
            state.runFocus = field(step, "step");
            renderPit();
            return;
        }
        const button = clicked(event, "[data-id]");
        if (!button)
            return;
        const id = field(button, "id");
        if (field(button, "act") === "card") {
            state.runFocus = state.runFocus === id ? null : id;
            renderPit();
            return;
        }
        if (field(button, "act") === "parked") {
            restoreParked(id);
            render();
            return;
        }
        if (field(button, "act") === "drop") {
            clearTimeout(slotClickTimer);
            if (isFusionId(id)) {
                if (event.detail >= 2) {
                    splitFusion(id);
                    render();
                    return;
                }
                slotClickTimer = setTimeout(() => {
                    state.runFocus = id;
                    renderPit();
                }, 220);
                return;
            }
            if (event.detail >= 2) {
                toggleHold(id);
                return;
            }
            slotClickTimer = setTimeout(() => {
                state.runFocus = id;
                renderPit();
            }, 220);
            return;
        }
        if (field(button, "act") === "pick") {
            state.runFocus = id;
            if (depthOf(id) >= 2 && !event.shiftKey) {
                renderPit();
                return;
            }
            toggleHold(id);
            return;
        }
        toggleHold(id);
    });
    need("drop-ask").addEventListener("click", (event) => {
        const ask = need("drop-ask");
        const choice = clicked(event, "[data-ask]");
        if (!state.dropAsk)
            return;
        if (!choice && event.target !== ask)
            return;
        event.stopPropagation();
        const pending = state.dropAsk;
        state.dropAsk = null;
        if (choice && field(choice, "ask") === "fuse") {
            commitFusion(pending.target, pending.drag);
        }
        else if (choice && field(choice, "ask") === "swap") {
            swapHeld(pending.drag, pending.target);
        }
        render();
    });
    need("pit-clear").addEventListener("click", () => {
        state.held.clear();
        state.fusions = [];
        state.parked = [];
        state.dropAsk = null;
        state.runFocus = null;
        saveHeld();
        render();
    });
    need("tray-label").addEventListener("click", () => {
        state.view = "run";
        localStorage.setItem("pitbook-view", "run");
        render();
    });
    hideRisen.addEventListener("click", () => {
        state.hideRisen = !state.hideRisen;
        localStorage.setItem("pitbook-hide-risen", state.hideRisen ? "1" : "0");
        render();
    });
    need("clear-run").addEventListener("click", () => {
        state.held.clear();
        state.fusions = [];
        state.parked = [];
        state.dropAsk = null;
        state.runFocus = null;
        saveHeld();
        render();
    });
    q.addEventListener("input", () => {
        state.selected = null;
        if (state.view === "run")
            renderPit();
        else if (state.view === "cast")
            renderCast();
        else {
            renderShelf();
            renderBench();
        }
    });
    need("search-form").addEventListener("submit", (event) => {
        event.preventDefault();
        const first = shelf.querySelector(".ball");
        if (first instanceof HTMLElement)
            select(field(first, "id"));
    });
    function showHelpPage(name) {
        htmlNodes("[data-help]").forEach((button) => {
            button.setAttribute("aria-pressed", String(field(button, "help") === name));
        });
        htmlNodes("[data-help-page]").forEach((page) => {
            page.hidden = field(page, "helpPage") !== name;
        });
    }
    function openHelp(open) {
        help.hidden = !open;
        if (open) {
            const pages = { home: "home", lookup: "pit", run: "run", cast: "roster" };
            const page = pages[state.view] || "home";
            showHelpPage(page);
            need("help-close").focus();
        }
        else
            q.focus();
    }
    const helpTabs = document.querySelector(".help-tabs");
    if (helpTabs)
        helpTabs.addEventListener("click", (event) => {
            const button = clicked(event, "[data-help]");
            if (button)
                showHelpPage(field(button, "help"));
        });
    need("help-open").addEventListener("click", () => openHelp(true));
    need("help-close").addEventListener("click", () => openHelp(false));
    help.addEventListener("click", (event) => {
        if (event.target === help)
            openHelp(false);
    });
    const dropped = catalog.dropped || [];
    const droppedNote = need("dropped-note");
    if (droppedNote) {
        droppedNote.textContent = dropped.length
            ? `Left out ${dropped.length} rows that did not parse into a recipe.`
            : "";
    }
    document.addEventListener("keydown", (event) => {
        const typing = document.activeElement === q;
        if (event.key === "?" || (event.key === "/" && !typing)) {
            if (event.key === "?") {
                event.preventDefault();
                openHelp(help.hidden);
                return;
            }
            event.preventDefault();
            q.focus();
            q.select();
            return;
        }
        if (event.key === "Escape") {
            const ask = need("drop-ask");
            if (ask && !ask.hidden && state.dropAsk) {
                state.dropAsk = null;
                render();
                return;
            }
            if (!help.hidden) {
                openHelp(false);
                return;
            }
            if (q.value) {
                q.value = "";
                q.dispatchEvent(new Event("input"));
                return;
            }
            if (state.selected) {
                state.selected = null;
                render();
                return;
            }
        }
        if (event.key === "Enter" && !typing) {
            const buttons = htmlNodes(".ball", shelf);
            const current = buttons[state.cursor];
            if (current)
                select(field(current, "id"));
        }
        if ((event.key === "h" || event.key === "H" || event.key === " ") && !typing && state.selected && !event.ctrlKey) {
            event.preventDefault();
            toggleHold(state.selected);
        }
        if (event.key === "Backspace" && !typing && !q.value && state.selected && state.held.has(state.selected)) {
            event.preventDefault();
            toggleHold(state.selected);
        }
        if (event.key === "1" && !typing)
            setFilter("all");
        if (event.key === "2" && !typing)
            setFilter("balls");
        if (event.key === "3" && !typing)
            setFilter("passives");
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key) && !event.metaKey && !event.ctrlKey) {
            event.preventDefault();
            const map = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
            const step = map[event.key];
            if (step)
                move(step[0], step[1]);
        }
    });
    function setFilter(filter) {
        state.filter = filter;
        localStorage.setItem("pitbook-filter", filter);
        render();
    }
    if (location.hash && items.has(location.hash.slice(1))) {
        state.selected = location.hash.slice(1);
    }
    need("cast").addEventListener("click", (event) => {
        const ball = clicked(event, "[data-ball]");
        if (ball && field(ball, "ball")) {
            state.view = "lookup";
            state.selected = field(ball, "ball");
            localStorage.setItem("pitbook-view", "lookup");
            render();
            return;
        }
        const partner = clicked(event, "[data-partner]");
        if (partner) {
            state.partnerId = field(partner, "partner");
            localStorage.setItem("pitbook-partner", state.partnerId);
            renderCast();
            return;
        }
        const card = clicked(event, "[data-cast]");
        if (!card)
            return;
        if (event.shiftKey) {
            state.partnerId = field(card, "cast");
            localStorage.setItem("pitbook-partner", state.partnerId);
            renderCast();
            return;
        }
        state.castId = field(card, "cast");
        localStorage.setItem("pitbook-cast", state.castId);
        renderCast();
    });
    htmlNodes(".pane-fold").forEach((button) => {
        button.addEventListener("click", () => {
            const pane = button.closest(".pit-pane");
            if (!(pane instanceof HTMLElement))
                return;
            const folded = pane.classList.toggle("is-folded");
            button.textContent = folded ? "Open" : "Fold";
            button.setAttribute("aria-expanded", String(!folded));
        });
    });
    htmlNodes(".gutter").forEach((gutter) => {
        gutter.addEventListener("pointerdown", (event) => {
            const prev = gutter.previousElementSibling;
            const next = gutter.nextElementSibling;
            const parent = gutter.parentElement;
            if (!(prev instanceof HTMLElement) || !(next instanceof HTMLElement) || !(parent instanceof HTMLElement))
                return;
            const left = prev;
            const right = next;
            const box = parent;
            const vertical = getComputedStyle(box).flexDirection === "column";
            const start = vertical ? event.clientY : event.clientX;
            const startPrev = vertical ? prev.getBoundingClientRect().height : prev.getBoundingClientRect().width;
            const startNext = vertical ? next.getBoundingClientRect().height : next.getBoundingClientRect().width;
            gutter.setPointerCapture(event.pointerId);
            const growIds = new Set(["pit-hand", "shelf-wrap", "cast-roster"]);
            function move(e) {
                const delta = (vertical ? e.clientY : e.clientX) - start;
                const edge = growIds.has(left.id) ? right : left;
                const grower = edge === left ? right : left;
                const edgeStart = edge === left ? startPrev : startNext;
                const sign = edge === left ? 1 : -1;
                const parentSize = vertical ? box.getBoundingClientRect().height : box.getBoundingClientRect().width;
                let others = 0;
                for (const child of Array.from(box.children)) {
                    if (child === edge || child === grower)
                        continue;
                    others += vertical ? child.getBoundingClientRect().height : child.getBoundingClientRect().width;
                }
                const minEdge = 140;
                const minGrow = 200;
                const maxEdge = Math.max(minEdge, parentSize - others - minGrow);
                const edgeSize = Math.max(minEdge, Math.min(maxEdge, edgeStart + sign * delta));
                edge.style.flex = `0 0 ${Math.round(edgeSize)}px`;
                grower.style.flex = "1 1 0px";
            }
            function up() {
                gutter.removeEventListener("pointermove", move);
                gutter.removeEventListener("pointerup", up);
            }
            gutter.addEventListener("pointermove", move);
            gutter.addEventListener("pointerup", up);
        });
    });
    let didDrag = false;
    function eatPair(resultId, slot) {
        const recipe = readyRecipes().find((row) => row.result === resultId);
        if (!recipe)
            return false;
        const eat = [];
        for (const token of recipe.ingredients) {
            const id = resolveToken(token, state.held);
            if (id && state.held.has(id) && !eat.includes(id))
                eat.push(id);
        }
        if (eat.length < 2 && recipe.ingredients.length > 1)
            return false;
        if (!eat.length)
            return false;
        const order = [...state.held];
        const dropId = field(slot, "id") || "";
        const anchor = eat.includes(dropId) ? dropId : eat[0];
        const anchorAt = order.indexOf(anchor);
        const kept = order.filter((id) => !eat.includes(id) && id !== resultId);
        const place = anchorAt < 0 ? kept.length : order.filter((id, i) => i < anchorAt && !eat.includes(id)).length;
        kept.splice(place, 0, resultId);
        state.held = new Set(kept);
        state.slotNote = "";
        saveHeld();
        render();
        return true;
    }
    function placeOnSlot(id, slot) {
        if (isFusionId(id) && !fusionById(id)) {
            if (!slot || field(slot, "kind") !== "ball") {
                state.slotNote = "Fusions go in a ball slot.";
                render();
                return;
            }
            const parts = id.slice(5).split("+");
            commitFusion(parts[0], parts[1]);
            render();
            return;
        }
        if (isFusionId(id)) {
            if (slot && field(slot, "id") && field(slot, "id") !== id) {
                state.slotNote = "A fused ball cannot fuse again.";
                render();
            }
            return;
        }
        if (slot && isFusionId(field(slot, "id"))) {
            state.slotNote = "That slot is a fusion. Double-click it to split it.";
            render();
            return;
        }
        const item = items.get(id);
        if (!item || !slot)
            return;
        if (item.kind !== field(slot, "kind")) {
            state.slotNote = "Balls go in the ball row. Passives go in the passive row.";
            render();
            return;
        }
        if (eatPair(id, slot))
            return;
        const targetId = field(slot, "id") || "";
        if (item.kind === "ball"
            && state.held.has(id)
            && targetId
            && targetId !== id
            && state.held.has(targetId)
            && items.get(targetId)?.kind === "ball") {
            if (mustEvolve(id, targetId)) {
                swapHeld(id, targetId);
                render();
                return;
            }
            state.dropAsk = { drag: id, target: targetId };
            state.slotNote = "";
            render();
            return;
        }
        const replaceId = targetId;
        if (replaceId === id)
            return;
        const order = [...state.held];
        const from = order.indexOf(id);
        const to = replaceId ? order.indexOf(replaceId) : -1;
        if (from >= 0 && to >= 0) {
            [order[from], order[to]] = [order[to], order[from]];
        }
        else if (to >= 0) {
            order[to] = id;
        }
        else if (from < 0) {
            if (heldCount(item.kind) >= slotCap(item.kind)) {
                state.slotNote = slotCap(item.kind) === 0
                    ? (item.kind === "ball" ? "This character has no ball slots." : "This character has no passive slots.")
                    : (item.kind === "ball" ? "Ball slots are full." : "Passive slots are full.");
                render();
                return;
            }
            order.push(id);
        }
        state.held = new Set(order);
        state.slotNote = "";
        saveHeld();
        render();
    }
    const pit = need("pit");
    pit.addEventListener("dragstart", (event) => {
        const el = clicked(event, "[data-id]");
        if (!el)
            return;
        didDrag = true;
        const transfer = event.dataTransfer;
        if (!transfer)
            return;
        transfer.setData("text/plain", field(el, "id"));
        transfer.effectAllowed = "copyMove";
    });
    pit.addEventListener("dragend", () => {
        htmlNodes(".drop-on", pit).forEach((el) => el.classList.remove("drop-on"));
    });
    pit.addEventListener("dragover", (event) => {
        const slot = clicked(event, ".slot");
        if (!slot)
            return;
        event.preventDefault();
        slot.classList.add("drop-on");
    });
    pit.addEventListener("dragleave", (event) => {
        const slot = clicked(event, ".slot");
        const related = event.relatedTarget;
        if (slot && (related == null || (related instanceof Node && !slot.contains(related))))
            slot.classList.remove("drop-on");
    });
    pit.addEventListener("drop", (event) => {
        const slot = clicked(event, ".slot");
        if (!slot)
            return;
        event.preventDefault();
        slot.classList.remove("drop-on");
        const transfer = event.dataTransfer;
        if (!transfer)
            return;
        placeOnSlot(transfer.getData("text/plain"), slot);
    });
    htmlNodes("[data-pit-sort]").forEach((button) => {
        button.addEventListener("click", () => {
            state.pitSort = field(button, "pitSort");
            localStorage.setItem("pitbook-sort", state.pitSort);
            if (state.view === "run")
                renderPit();
        });
    });
    htmlNodes("#rank, #pit-rank").forEach((select) => {
        select.addEventListener("change", () => {
            if (!(select instanceof HTMLSelectElement))
                return;
            state.rank = select.value;
            localStorage.setItem("pitbook-rank", state.rank);
            render();
        });
    });
    htmlNodes("[data-shelf-sort]").forEach((button) => {
        button.addEventListener("click", () => {
            state.shelfSort = field(button, "shelfSort");
            localStorage.setItem("pitbook-shelf-sort", state.shelfSort);
            render();
        });
    });
    applyText(localStorage.getItem("pitbook-text") || "game");
    htmlNodes("button[data-text]").forEach((button) => {
        button.addEventListener("click", () => {
            localStorage.setItem("pitbook-text", field(button, "text"));
            applyText(field(button, "text"));
        });
    });
    function applyText(size) {
        document.documentElement.dataset.textSize = size;
        htmlNodes("button[data-text]").forEach((button) => {
            button.setAttribute("aria-pressed", String(field(button, "text") === size));
        });
    }
    need("loadout").addEventListener("change", () => {
        const select = document.getElementById("loadout");
        if (!(select instanceof HTMLSelectElement))
            return;
        const saved = select.value;
        state.loadout = saved === "ballbearer" || saved === "hoary" ? saved : "standard";
        localStorage.setItem("pitbook-loadout", state.loadout);
        state.slotNote = LOADOUTS[state.loadout].line;
        refitSlots();
        render();
    });
    refitSlots();
    render();
    q.focus();
})();
