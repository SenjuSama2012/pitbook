import { Fragment, useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, MouseEvent as ReactMouseEvent } from "react";
import { catalog } from "./data";
import type { Ingredient, Recipe } from "./data";
import { useBookState } from "./bookState";
import type { Loadout } from "./bookState";
import { depthOf } from "./depth";
import { isReady, mustEvolve, satisfied, slotCap } from "./core";
import { picture } from "./picture";
import {
  analyze,
  canFreeFuse,
  displayName,
  effectLine,
  furtherTargets,
  itemById,
  kindCount,
  loadoutLine,
  oneAway,
  pairedHeld,
  reachLine,
  shortestMissing,
  stepPieces,
  tokenLabel,
  visiblePit,
} from "./run";
import type { Fusion } from "./run";

function isStringPair(ingredients: Ingredient[]): ingredients is [string, string] {
  return ingredients.length === 2 && typeof ingredients[0] === "string" && typeof ingredients[1] === "string";
}

export function readyNames(held: string[], recipes: Recipe[]): string[] {
  const ballRecipes = recipes.filter((recipe) => recipe.kind === "ball");
  const seen = new Set<string>();
  const names: string[] = [];
  for (const recipe of recipes) {
    if (!isReady(recipe.ingredients, held)) continue;
    if (recipe.kind === "ball" && isStringPair(recipe.ingredients)) {
      const [a, b] = recipe.ingredients;
      if (held.includes(a) && held.includes(b) && !mustEvolve(ballRecipes, a, b)) continue;
    }
    if (seen.has(recipe.result)) continue;
    seen.add(recipe.result);
    names.push(displayName(recipe.result));
  }
  return names;
}

function madeFrom(id: string): string {
  return catalog.recipes
    .filter((recipe) => recipe.result === id)
    .slice(0, 2)
    .map((recipe) => recipe.ingredients.map((token) => tokenLabel(token)).join(" + "))
    .join(" or ");
}

function rankOf(value: string): "all" | "base" | "evolved" | "deep" {
  if (value === "base" || value === "evolved" || value === "deep") return value;
  return "all";
}

function FuseHalf({ id, onPick }: { id: string; onPick: (id: string) => void }) {
  const item = catalog.items.find((entry) => entry.id === id);
  const src = picture(item?.image ?? "");
  const from = madeFrom(id);
  const steps = depthOf(id) >= 2 ? stepPieces(id) : [];
  return (
    <div className="plaque-piece have">
      <span className="pit-frame">{src ? <img src={src} alt="" /> : null}</span>
      <span className="plaque-copy">
        <strong>{displayName(id)}</strong>
        <span className="plaque-flag">In the fuse</span>
        <p>{effectLine(item?.description ?? "")}</p>
        {from ? <p>Made from {from}.</p> : null}
      </span>
      {steps.length > 0 ? (
        <ol>
          {steps.map((piece, index) => (
            <li key={`${id}-${index}`}>
              <button type="button" data-step={piece.id} onClick={() => onPick(piece.id)}>{piece.name}</button>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

function Plaque({ focus, held, fusions, onPick }: { focus: string | null; held: string[]; fusions: Fusion[]; onPick: (id: string) => void }) {
  if (!focus) return (
    <div className="pit-plaque">
      <p className="plaque-wait">Click a picture to read it. Drop one ball on another and they become one slot.</p>
    </div>
  );
  const fuse = fusions.find((entry) => entry.id === focus);
  if (fuse) {
    return (
      <div>
        <p>{displayName(fuse.a)} + {displayName(fuse.b)}</p>
        <p>Keeps both effects. A fused ball cannot fuse again. The open slot can take another ball, and that one can still evolve.</p>
        <p>In the fuse</p>
        <FuseHalf id={fuse.a} onPick={onPick} />
        <FuseHalf id={fuse.b} onPick={onPick} />
      </div>
    );
  }
  const item = catalog.items.find((entry) => entry.id === focus);
  if (!item) return (
    <div className="pit-plaque">
      <p className="plaque-wait">Click a picture to read it. Drop one ball on another and they become one slot.</p>
    </div>
  );
  const missing = (recipe: Recipe) => recipe.ingredients.filter((token) => !satisfied(token, held)).length;
  const recipes = catalog.recipes
    .filter((recipe) => recipe.result === item.id)
    .sort((a, b) => missing(a) - missing(b))
    .slice(0, 2);
  const used = catalog.recipes.filter((recipe) => recipe.ingredients.some((token) => (typeof token === "string" ? token === item.id : token.any.includes(item.id)))).slice(0, 6);
  const art = picture(item.image);
  return (
    <div className="pit-plaque">
      <div className="plaque-head">
        {art ? <span className="pit-frame plaque-art"><img src={art} alt="" /></span> : null}
        <div className="plaque-copy">
          <strong>{displayName(item.id)}</strong>
          <p>{effectLine(item.description)}</p>
        </div>
      </div>
      {depthOf(item.id) >= 2 ? (
        <ol>
          {stepPieces(item.id).map((piece, index) => (
            <li key={`${item.id}-${index}`}>
              <button type="button" data-step={piece.id} onClick={() => onPick(piece.id)}>{piece.name}</button>
            </li>
          ))}
        </ol>
      ) : null}
      {recipes.map((recipe) => (
        <div key={recipe.id} className="plaque-pair">
          {recipe.ingredients.map((token, index) => {
            const pieceId = typeof token === "string" ? token : token.any[0] ?? "";
            const piece = catalog.items.find((entry) => entry.id === pieceId);
            const src = picture(piece?.image ?? "");
            const have = satisfied(token, held);
            return (
              <button key={`${recipe.id}-${index}`} type="button" className={`plaque-piece${have ? " have" : ""}`} data-step={pieceId} onClick={() => { if (pieceId) onPick(pieceId); }}>
                <span className="pit-frame">{src ? <img src={src} alt="" /> : null}</span>
                <span className="plaque-copy">
                  <strong>{tokenLabel(token)}</strong>
                  <span className="plaque-flag">{have ? "Have" : "Need"}</span>
                  <p>{effectLine(piece?.description ?? "")}</p>
                </span>
              </button>
            );
          })}
        </div>
      ))}
      {recipes.length === 0 && used.length > 0 ? <p>Becomes {used.map((recipe) => displayName(recipe.result)).join(", ")}.</p> : null}
    </div>
  );
}

export function PitView() {
  const state = useBookState();
  const {
    held, toggleHeld, clearHeld, loadout, setLoadout, pitSort, setPitSort, rank, setRank, askOrSwap,
    makeView, setMakeView, makeKind, setMakeKind, fuseFrom, setFuseFrom, dropAsk, setDropAsk,
    fusedIds, swapPair, fusePair, fusions, parked, slotNote, runFocus, setRunFocus, splitFusion,
    restoreParked, noteDrop, placeHeld, takeReady, hideRisen, query, filter,
  } = state;
  const [folded, setFolded] = useState({ pick: false, hand: false, make: false });
  const [pickPx, setPickPx] = useState(320);
  const [handPx, setHandPx] = useState(360);
  const focusRef = useRef(runFocus);
  const dragged = useRef(false);

  function ateDrag() {
    if (!dragged.current) return false;
    dragged.current = false;
    return true;
  }
  const listed = visiblePit(query, filter, rank, hideRisen, pitSort);
  const readyRecipes = catalog.recipes.filter((recipe) => isReady(recipe.ingredients, held));
  const away = oneAway(held).flatMap((group) => group.recipes);
  const further = furtherTargets(held, fusions, loadout);
  const paired = new Set(pairedHeld(held));

  useEffect(() => {
    if (!dropAsk) return;
    const fuse = document.querySelector(".drop-ask [data-ask=\"fuse\"]");
    if (fuse instanceof HTMLButtonElement) fuse.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setDropAsk(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dropAsk, setDropAsk]);

  function onLoadout(value: string) {
    if (value === "ballbearer" || value === "hoary" || value === "standard") setLoadout(value);
  }

  function pickFuse(id: string) {
    if (id.startsWith("fuse:") || fusedIds.includes(id)) return;
    const item = catalog.items.find((entry) => entry.id === id);
    if (!item || item.kind !== "ball" || !held.includes(id)) return;
    if (!fuseFrom) {
      setFuseFrom(id);
      return;
    }
    if (fuseFrom === id) {
      setFuseFrom(null);
      return;
    }
    askOrSwap(fuseFrom, id);
  }

  function beginDrag(event: ReactPointerEvent<HTMLButtonElement> | ReactMouseEvent<HTMLButtonElement>, id: string) {
    if (!(event.currentTarget instanceof HTMLButtonElement)) return;
    const handle = event.currentTarget;
    const startX = event.clientX;
    const startY = event.clientY;
    if ("pointerId" in event) {
      try {
        handle.setPointerCapture(event.pointerId);
      } catch {
        /* A synthetic pointer has no capture. */
      }
    }
    function mark(ev: Event) {
      document.querySelectorAll(".drop-on").forEach((node) => node.classList.remove("drop-on"));
      const point = ev instanceof MouseEvent ? ev : null;
      if (!point) return;
      const hit = document.elementsFromPoint(point.clientX, point.clientY).find((node) => node instanceof Element && node.closest("[data-slot-id]"));
      const slot = hit instanceof Element ? hit.closest("[data-slot-id]") : null;
      if (slot instanceof HTMLElement && slot.getAttribute("data-slot-id") !== id) slot.classList.add("drop-on");
    }
    function finish(ev: Event) {
      handle.removeEventListener("pointerup", finish);
      handle.removeEventListener("mouseup", finish);
      handle.removeEventListener("pointermove", mark);
      handle.removeEventListener("mousemove", mark);
      document.querySelectorAll(".drop-on").forEach((node) => node.classList.remove("drop-on"));
      const point = ev instanceof MouseEvent ? ev : null;
      if (point && (Math.abs(point.clientX - startX) > 4 || Math.abs(point.clientY - startY) > 4)) dragged.current = true;
      if (!point) return;
      const hit = document.elementsFromPoint(point.clientX, point.clientY).find((node) => node instanceof Element && node.closest("[data-slot-id]"));
      const slot = hit instanceof Element ? hit.closest("[data-slot-id]") : null;
      if (!(slot instanceof HTMLElement)) return;
      const slotId = slot.getAttribute("data-slot-id") ?? "";
      const kindAttr = slot.getAttribute("data-slot-kind");
      if (kindAttr !== "ball" && kindAttr !== "passive") return;
      if (slotId === id) return;
      const dragItem = itemById(id);
      if (dragItem?.kind === kindAttr && takeReady(id, slotId)) return;
      if (slotId && dragItem?.kind === "ball" && kindAttr === "ball" && held.includes(id) && held.includes(slotId) && !slotId.startsWith("fuse:")) {
        askOrSwap(id, slotId);
        return;
      }
      placeHeld(id, kindAttr, slotId);
    }
    handle.addEventListener("pointermove", mark);
    handle.addEventListener("mousemove", mark);
    handle.addEventListener("pointerup", finish);
    handle.addEventListener("mouseup", finish);
  }

  function onSlot(id: string, kind: "ball" | "passive") {
    const from = focusRef.current;
    if (from && from !== id) noteDrop(from, kind, id);
    focusRef.current = id;
    setRunFocus(id);
  }

  function band(kind: "ball" | "passive", title: string) {
    const cap = slotCap(loadout, kind);
    if (!cap) return null;
    const mine = held.filter((id) => catalog.items.find((item) => item.id === id)?.kind === kind);
    const slots = kind === "ball" ? fusions.map((fuse) => fuse.id) : [];
    const count = kindCount(held, kind, fusions);
    return (
      <div key={kind}>
        <h3 className="slot-kicker">{title} {count}/{cap}</h3>
        <div className="slot-row" style={{ gridTemplateColumns: `repeat(${Math.min(5, cap)}, minmax(0, 1fr))` }}>
          {kind === "ball"
            ? fusions.map((fuse) => (
                <button
                  key={fuse.id}
                  type="button"
                  className="slot-frame fuse-slot"
                  data-slot-id={fuse.id}
                  data-slot-kind="ball"
                  onClick={() => { if (ateDrag()) return; onSlot(fuse.id, "ball"); }}
                  onDoubleClick={() => splitFusion(fuse.id)}
                >
                  <span className="fuse-arts">
                    {picture(catalog.items.find((item) => item.id === fuse.a)?.image ?? "") ? <img src={picture(catalog.items.find((item) => item.id === fuse.a)?.image ?? "")} alt="" /> : null}
                    {picture(catalog.items.find((item) => item.id === fuse.b)?.image ?? "") ? <img src={picture(catalog.items.find((item) => item.id === fuse.b)?.image ?? "")} alt="" /> : null}
                  </span>
                  <span className="slot-name">{displayName(fuse.a)} + {displayName(fuse.b)}</span>
                </button>
              ))
            : null}
          {mine.map((id) => (
            <button
              key={id}
              type="button"
              className={paired.has(id) ? "slot-frame paired" : "slot-frame"}
              data-slot-id={id}
              data-slot-kind={kind}
              onClick={() => { if (ateDrag()) return; onSlot(id, kind); }}
              onDoubleClick={() => { if (held.includes(id)) toggleHeld(id); }}
              onPointerDown={(event) => beginDrag(event, id)}
              onMouseDown={(event) => beginDrag(event, id)}
            >
              <span className="pit-frame">
                {picture(catalog.items.find((item) => item.id === id)?.image ?? "") ? <img src={picture(catalog.items.find((item) => item.id === id)?.image ?? "")} alt="" /> : null}
              </span>
              <span className="slot-name">{displayName(id)}</span>
              {paired.has(id) ? <span className="paired-mark">Paired</span> : null}
            </button>
          ))}
          {Array.from({ length: Math.max(0, cap - mine.length - slots.length) }, (_, index) => (
            <div key={`${kind}-empty-${index}`} className="empty-frame pit-frame" data-slot-id="" data-slot-kind={kind} onClick={() => { if (runFocus) noteDrop(runFocus, kind, ""); }} />
          ))}
        </div>
      </div>
    );
  }

  function cards(recipes: Recipe[], ready: boolean, kind: "ball" | "passive") {
    const filtered = recipes.filter((recipe) => recipe.kind === kind);
    const seen = new Set<string>();
    return filtered.filter((recipe) => {
      if (seen.has(recipe.result)) return false;
      seen.add(recipe.result);
      return true;
    }).map((recipe) => {
      const plan = analyze(recipe.result, held, fusions, loadout);
      return (
        <button
          key={recipe.id}
          type="button"
          className={`upgrade${ready ? " ready" : ""}${runFocus === recipe.result ? " on" : ""}`}
          onClick={() => { if (ateDrag()) return; setRunFocus(runFocus === recipe.result ? null : recipe.result); }}
          onPointerDown={(event) => beginDrag(event, recipe.result)}
          onMouseDown={(event) => beginDrag(event, recipe.result)}
        >
          <span className="pit-frame art">
            {picture(catalog.items.find((item) => item.id === recipe.result)?.image ?? "") ? <img src={picture(catalog.items.find((item) => item.id === recipe.result)?.image ?? "")} alt="" /> : null}
          </span>
          <span className="upgrade-name">{displayName(recipe.result)}</span>
          <span className="pair-line">
            {recipe.ingredients.map((token, index) => {
              const ids = typeof token === "string" ? [token] : token.any;
              const pieceId = ids.find((id) => held.includes(id)) ?? ids[0] ?? "";
              const src = picture(catalog.items.find((item) => item.id === pieceId)?.image ?? "");
              const have = satisfied(token, held);
              return (
                <Fragment key={`${recipe.id}-${index}`}>
                  {index > 0 ? <span className="plus">+</span> : null}
                  <span className={have ? "need have" : "need miss"}>
                    <span className="pit-frame">{src ? <img src={src} alt="" /> : null}</span>
                    <span className="pit-name">{tokenLabel(token)}</span>
                    <span className="pit-name">{have ? "Have" : "Need"}</span>
                  </span>
                </Fragment>
              );
            })}
          </span>
          <span className="reach">{reachLine(ready, plan)}</span>
        </button>
      );
    });
  }

  function fuseList() {
    const balls = held.map((id) => itemById(id)).filter((item) => item !== undefined && item.kind === "ball");
    const pairs: { a: string; b: string }[] = [];
    for (let i = 0; i < balls.length; i += 1) {
      for (let j = i + 1; j < balls.length; j += 1) {
        const left = balls[i];
        const right = balls[j];
        if (!left || !right || !canFreeFuse(left.id, right.id)) continue;
        pairs.push({ a: left.id, b: right.id });
      }
    }
    if (balls.length < 2) return <p>Drop one ball on the other. They become one slot. A fused ball cannot fuse again.</p>;
    if (pairs.length === 0) return <p>These two have an evolution. Take that. Drop is for two balls with no evolution together.</p>;
    return (
      <div>
        <p>Drop one ball on the other in the slots. They become one, and a slot opens.</p>
        <div className="upgrade-grid">
          {pairs.map((pair) => {
            const left = itemById(pair.a);
            const right = itemById(pair.b);
            const leftSrc = left ? picture(left.image) : "";
            const rightSrc = right ? picture(right.image) : "";
            return (
              <button key={`${pair.a}+${pair.b}`} type="button" className="upgrade fuse-card" onClick={() => fusePair(pair.a, pair.b)}>
                <span className="fuse-art">
                  <span className="pit-frame">{leftSrc ? <img src={leftSrc} alt="" /> : null}</span>
                  <span className="plus">+</span>
                  <span className="pit-frame">{rightSrc ? <img src={rightSrc} alt="" /> : null}</span>
                </span>
                <span className="upgrade-name">{displayName(pair.a)} + {displayName(pair.b)}</span>
                <span className="reach">Opens a slot</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  function makeColumn(kind: "ball" | "passive", title: string) {
    if (slotCap(loadout, kind) === 0) {
      return (
        <div className="make-col" key={kind}>
          <h3 className="pit-kicker pane-kind">{title}</h3>
          <p>{kind === "ball" ? "This character has no ball slots." : "This character has no passive slots."}</p>
        </div>
      );
    }
    const readyHere = readyRecipes.filter((recipe) => recipe.kind === kind);
    const awayHere = away.filter((recipe) => recipe.kind === kind);
    const deepHere = further.filter((entry) => entry.item.kind === kind);
    const empty = readyHere.length === 0 && awayHere.length === 0 && deepHere.length === 0;
    return (
      <div className="make-col" key={kind}>
        <h3 className="pit-kicker pane-kind">{title}</h3>
        {empty ? <p>{held.length === 0 && fusions.length === 0
          ? (kind === "ball" ? "Mark what you are holding." : "Passives show up here.")
          : readyRecipes.length === 0 && away.length === 0 && further.length === 0
            ? "Nothing is one piece away yet."
            : (kind === "ball" ? "No ball pairs yet." : "No passive pairs yet.")}</p> : null}
        {readyHere.length > 0 ? <h3 className="make-band">Ready</h3> : null}
        {readyHere.length > 0 ? <div className="upgrade-grid">{cards(readyHere, true, kind)}</div> : null}
        {awayHere.length > 0 ? <h3 className="make-band">One Piece Away</h3> : null}
        {awayHere.length > 0 ? <div className="upgrade-grid">{cards(awayHere, false, kind)}</div> : null}
        {deepHere.length > 0 ? (
          <div>
            <h3 className="make-band top-line">Top line</h3>
            <p>More than one fusion. Click one. The steps open in the blue box.</p>
            <div className="upgrade-grid">
            {deepHere.map((entry) => {
              const missing = [...new Set(shortestMissing(entry.item.id, held))];
              const count = !entry.plan.ok ? "No Room" : entry.plan.picks === 1 ? "1 still to pick" : `${entry.plan.picks} still to pick`;
              return (
                <button key={entry.item.id} type="button" className={`upgrade further${runFocus === entry.item.id ? " on" : ""}`} onClick={() => setRunFocus(runFocus === entry.item.id ? null : entry.item.id)}>
                  <span className="pit-frame art">
                    {picture(entry.item.image) ? <img src={picture(entry.item.image)} alt="" /> : null}
                  </span>
                  <span className="upgrade-name">{displayName(entry.item.id)}</span>
                  <span className="reach">{count}</span>
                  <span className="pair-line">
                    {missing.map((id) => {
                      const src = picture(catalog.items.find((item) => item.id === id)?.image ?? "");
                      return (
                        <span key={id} className="need miss">
                          <span className="pit-frame">{src ? <img src={src} alt="" /> : null}</span>
                          <span className="pit-name">{displayName(id)}</span>
                        </span>
                      );
                    })}
                  </span>
                </button>
              );
            })}
            </div>
          </div>
        ) : null}
        {kind === "ball" ? <div><h3 className="make-band">Fuse</h3>{fuseList()}</div> : null}
      </div>
    );
  }

  function fold(which: "pick" | "hand" | "make") {
    const open = !folded[which];
    return (
      <button
        type="button"
        className="pane-fold chip"
        aria-expanded={open}
        onClick={() => setFolded((current) => ({ ...current, [which]: !current[which] }))}
      >
        {open ? "Fold" : "Open"}
      </button>
    );
  }

  function dragPit(event: ReactPointerEvent<HTMLDivElement>, startPx: number, setPx: (value: number) => void) {
    if (!(event.currentTarget instanceof HTMLDivElement)) return;
    const narrow = window.matchMedia("(max-width: 1100px)").matches;
    const start = narrow ? event.clientY : event.clientX;
    const handle = event.currentTarget;
    const pane = handle.parentElement;
    if (!pane) return;
    const stage = pane;
    try {
      handle.setPointerCapture(event.pointerId);
    } catch {
      /* A synthetic pointer has no capture. */
    }
    function move(ev: PointerEvent) {
      const delta = (narrow ? ev.clientY : ev.clientX) - start;
      const room = (narrow ? stage.clientHeight : stage.clientWidth) - 12 - 200;
      setPx(Math.max(140, Math.min(room, startPx + delta)));
    }
    function up() {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
    }
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
  }

  function nudgePit(event: ReactKeyboardEvent<HTMLDivElement>, setPx: (update: (value: number) => number) => void) {
    const narrow = window.matchMedia("(max-width: 1100px)").matches;
    const delta = narrow
      ? event.key === "ArrowUp" ? -16 : event.key === "ArrowDown" ? 16 : 0
      : event.key === "ArrowLeft" ? -16 : event.key === "ArrowRight" ? 16 : 0;
    if (!delta) return;
    event.preventDefault();
    event.stopPropagation();
    setPx((value) => Math.max(140, value + delta));
  }

  return (
    <div className="pit-columns font-['Atkinson']">
      <section className={folded.pick ? "pit-pane is-folded" : "pit-pane"} style={folded.pick ? undefined : { flex: `0 0 ${pickPx}px` }}>
        <div className="pit-head">
          <h2 className="pit-title pick-title">Mark What You Have</h2>
          {fold("pick")}
        </div>
        {folded.pick ? null : (
          <div className="pane-body">
            <div className="chip-row" role="group" aria-label="Sort">
              <span className="chip-label">Sort</span>
              <button type="button" className="chip" aria-pressed={pitSort === "game"} onClick={() => setPitSort("game")}>Game</button>
              <button type="button" className="chip" aria-pressed={pitSort === "az"} onClick={() => setPitSort("az")}>A to Z</button>
              <label className="chip-label">
                Rank
                <select className="chip" value={rank} onChange={(event) => setRank(rankOf(event.currentTarget.value))}>
                  <option value="all">All ranks</option>
                  <option value="base">Base</option>
                  <option value="evolved">Evolved</option>
                  <option value="deep">Top line</option>
                </select>
              </label>
            </div>
            <div>
              {listed.length === 0 ? <p>Nothing named that.</p> : null}
              {listed.some((item) => item.kind === "ball") ? <h3 className="pit-kicker">Balls</h3> : null}
              <div className="pit-matches">
              {listed.filter((item) => item.kind === "ball").map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={held.includes(item.id)}
                  className={`pit-icon${held.includes(item.id) ? " in-run" : ""}${paired.has(item.id) ? " paired" : ""}`}
                  onClick={(event) => {
                    if (ateDrag()) return;
                    focusRef.current = item.id;
                    setRunFocus(item.id);
                    if (depthOf(item.id) >= 2 && !event.shiftKey) return;
                    toggleHeld(item.id);
                  }}
                  onPointerDown={(event) => beginDrag(event, item.id)}
                  onMouseDown={(event) => beginDrag(event, item.id)}
                >
                  <span className="pit-frame">
                    {item.dlc ? <span className="risen-mark" title="Risen Ballbylon"></span> : null}
                    {picture(item.image) ? <img src={picture(item.image)} alt="" /> : null}
                  </span>
                  <span className="pit-name">{displayName(item.id)}</span>
                  {paired.has(item.id) ? <span className="paired-mark">Paired</span> : null}
                </button>
              ))}
              </div>
              {listed.some((item) => item.kind === "passive") ? <h3 className="pit-kicker">Passives</h3> : null}
              <div className="pit-matches">
              {listed.filter((item) => item.kind === "passive").map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={held.includes(item.id)}
                  className={`pit-icon${held.includes(item.id) ? " in-run" : ""}${paired.has(item.id) ? " paired" : ""}`}
                  onClick={(event) => {
                    if (ateDrag()) return;
                    focusRef.current = item.id;
                    setRunFocus(item.id);
                    if (depthOf(item.id) >= 2 && !event.shiftKey) return;
                    toggleHeld(item.id);
                  }}
                  onPointerDown={(event) => beginDrag(event, item.id)}
                  onMouseDown={(event) => beginDrag(event, item.id)}
                >
                  <span className="pit-frame">
                    {item.dlc ? <span className="risen-mark" title="Risen Ballbylon"></span> : null}
                    {picture(item.image) ? <img src={picture(item.image)} alt="" /> : null}
                  </span>
                  <span className="pit-name">{displayName(item.id)}</span>
                  {paired.has(item.id) ? <span className="paired-mark">Paired</span> : null}
                </button>
              ))}
              </div>
            </div>
          </div>
        )}
      </section>
      <div className="gutter pit-gutter" role="separator" aria-orientation="vertical" aria-label="Resize mark and slots" tabIndex={0} onPointerDown={(event) => dragPit(event, pickPx, setPickPx)} onKeyDown={(event) => nudgePit(event, setPickPx)} />
      <section className={folded.hand ? "pit-pane is-folded" : "pit-pane"} style={folded.hand ? undefined : { flex: `0 0 ${handPx}px` }}>
        <div className="pit-head">
          <h2 className="pit-title hand-title">In the Pit</h2>
          {fold("hand")}
        </div>
        {folded.hand ? null : (
          <div className="pane-body">
            <div className="loadout-row">
              <label className="chip-label" htmlFor="loadout">Character</label>
              <select id="loadout" className="chip" aria-label="Character slots" value={loadout} onChange={(event) => onLoadout(event.currentTarget.value)}>
                <option value="standard">Standard</option>
                <option value="ballbearer">Ball Bearer</option>
                <option value="hoary">Hoary Hoarder</option>
              </select>
              <span className="loadout-line">{loadoutLine(loadout)}</span>
              <button type="button" className="chip danger" onClick={clearHeld}>Clear</button>
            </div>
            {band("ball", "Balls")}
            {band("passive", "Passives")}
            {parked.length > 0 ? (
              <div>
                <h3 className="make-band">Doesn't fit</h3>
                <p>This character has no room. Switch back and they return if a slot is open.</p>
                {parked.map((id) => {
                  const src = picture(catalog.items.find((item) => item.id === id)?.image ?? "");
                  return (
                    <button key={id} type="button" onClick={() => restoreParked(id)}>
                      {src ? <img src={src} alt="" /> : null}
                      {displayName(id)}
                    </button>
                  );
                })}
              </div>
            ) : null}
            {slotNote ? <p className="slot-note">{slotNote}</p> : null}
            <Plaque focus={runFocus} held={held} fusions={fusions} onPick={setRunFocus} />
            <div>
              {held.map((id) => (
                <button key={id} type="button" aria-pressed={fuseFrom === id} onClick={() => pickFuse(id)}>Fuse {displayName(id)}</button>
              ))}
              {fusions.map((fuse) => (
                <button key={`split-${fuse.id}`} type="button" onClick={() => splitFusion(fuse.id)}>Split</button>
              ))}
            </div>
          </div>
        )}
      </section>
      <div className="gutter pit-gutter" role="separator" aria-orientation="vertical" aria-label="Resize slots and makes" tabIndex={0} onPointerDown={(event) => dragPit(event, handPx, setHandPx)} onKeyDown={(event) => nudgePit(event, setHandPx)} />
      <section className={folded.make ? "pit-pane is-folded" : "pit-pane"}>
        <div className="pit-head make-head">
          <h2 className="pit-title make-title">You Can Make</h2>
          {fold("make")}
          {folded.make ? null : (
            <span className="view-set" role="group" aria-label="View">
              <span className="chip-label">View</span>
              <button type="button" className="chip view-chip" aria-pressed={makeView === "split"} onClick={() => setMakeView("split")}>Split</button>
              <button type="button" className="chip view-chip" aria-pressed={makeView === "one"} onClick={() => setMakeView("one")}>One</button>
            </span>
          )}
        </div>
        {folded.make ? null : (
          <div className="make-bar">
            <p className="make-note">Green is ready. Drop one ball on another to fuse them.</p>
            {makeView === "one" ? (
              <div className="kind-set" role="group" aria-label="Show">
                <span className="chip-label">Show</span>
                <button type="button" className="chip kind-chip" aria-pressed={makeKind === "ball"} onClick={() => setMakeKind("ball")}>Balls</button>
                <button type="button" className="chip kind-chip" aria-pressed={makeKind === "passive"} onClick={() => setMakeKind("passive")}>Passives</button>
              </div>
            ) : null}
          </div>
        )}
        {folded.make ? null : (
          <div className="pane-body">
            <div className={makeView === "split" ? "make-split" : "make-split is-one"}>
              {makeView === "split" || makeKind === "ball" ? makeColumn("ball", "Balls") : null}
              {makeView === "split" || makeKind === "passive" ? makeColumn("passive", "Passives") : null}
            </div>
          </div>
        )}
      </section>
      {dropAsk ? (
        <div
          className="drop-ask"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fuse-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setDropAsk(null);
          }}
        >
          <div className="drop-ask-sheet">
            <h2 id="fuse-title">Confirm</h2>
            <p>{displayName(dropAsk.first)} on {displayName(dropAsk.second)}. Fuse them, or just swap?</p>
            <div className="drop-ask-actions">
              <button type="button" data-ask="fuse" onClick={() => fusePair(dropAsk.first, dropAsk.second)}>Fuse</button>
              <button type="button" data-ask="swap" onClick={() => swapPair(dropAsk.first, dropAsk.second)}>Swap</button>
              <button type="button" data-ask="cancel" onClick={() => setDropAsk(null)}>Cancel</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export type { Loadout };
