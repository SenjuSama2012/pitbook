import { Fragment, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { byId, catalog, picture } from "./assets";
import type { Recipe } from "./assets";
import { useBookState } from "./bookState";
import type { Loadout } from "./bookState";
import {
  allReadyRecipes,
  analyze,
  canFreeFuse,
  depthOf,
  displayName,
  effectLine,
  furtherTargets,
  itemById,
  kindCount,
  loadoutLine,
  madeFrom,
  oneAway,
  pairedHeld,
  reachLine,
  satisfied,
  shortestMissing,
  slotCap,
  stepPieces,
  tokenIds,
  tokenLabel,
  visibleItems,
} from "./engine";
import type { Fusion } from "./engine";
import { useSplitPane } from "./useSplitPane";

type RadarTab = "top-line" | "fuse" | "inspect";

function FuseHalf({ id, onPick }: { id: string; onPick: (id: string) => void }) {
  const item = byId.get(id);
  const src = picture(item?.image ?? "");
  const from = madeFrom(catalog, id);
  const steps = depthOf(catalog, id) >= 2 ? stepPieces(catalog, id) : [];
  return (
    <div className="plaque-piece have">
      <span className="pit-frame">{src ? <img src={src} alt="" /> : null}</span>
      <span className="plaque-copy">
        <strong>{displayName(catalog, id)}</strong>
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

function Plaque({
  focus,
  held,
  fusions,
  onPick,
  onSplitFusion,
}: {
  focus: string | null;
  held: string[];
  fusions: Fusion[];
  onPick: (id: string) => void;
  onSplitFusion: (id: string) => void;
}) {
  if (!focus) {
    return (
      <div className="pit-plaque">
        <p className="plaque-wait">Click any slot, icon, or evolution card to inspect its recipe and steps.</p>
      </div>
    );
  }
  const fuse = fusions.find((entry) => entry.id === focus);
  if (fuse) {
    return (
      <div className="pit-plaque">
        <div className="plaque-fuse-head">
          <strong>{displayName(catalog, fuse.a)} + {displayName(catalog, fuse.b)}</strong>
          <button type="button" className="chip danger" onClick={() => onSplitFusion(fuse.id)}>
            Split {displayName(catalog, fuse.a)} + {displayName(catalog, fuse.b)}
          </button>
        </div>
        <p>Keeps both effects in one slot. A fused ball cannot fuse again.</p>
        <FuseHalf id={fuse.a} onPick={onPick} />
        <FuseHalf id={fuse.b} onPick={onPick} />
      </div>
    );
  }
  const item = byId.get(focus);
  if (!item) {
    return (
      <div className="pit-plaque">
        <p className="plaque-wait">Click any slot, icon, or evolution card to inspect its recipe and steps.</p>
      </div>
    );
  }
  const missing = (recipe: Recipe) => recipe.ingredients.filter((token) => !satisfied(token, held)).length;
  const recipes = catalog.recipes
    .filter((recipe) => recipe.result === item.id)
    .sort((a, b) => missing(a) - missing(b))
    .slice(0, 2);
  const used = catalog.recipes.filter((recipe) => recipe.ingredients.some((token) => tokenIds(token).includes(item.id))).slice(0, 6);
  const art = picture(item.image);
  return (
    <div className="pit-plaque">
      <div className="plaque-head">
        {art ? <span className="pit-frame plaque-art"><img src={art} alt="" /></span> : null}
        <div className="plaque-copy">
          <strong>{displayName(catalog, item.id)}</strong>
          <p>{effectLine(item.description)}</p>
        </div>
      </div>
      {depthOf(catalog, item.id) >= 2 ? (
        <ol className="plaque-steps">
          {stepPieces(catalog, item.id).map((piece, index) => (
            <li key={`${item.id}-${index}`}>
              <button type="button" className="chip" data-step={piece.id} onClick={() => onPick(piece.id)}>{piece.name}</button>
            </li>
          ))}
        </ol>
      ) : null}
      {recipes.map((recipe) => (
        <div key={recipe.id} className="plaque-pair">
          {recipe.ingredients.map((token, index) => {
            const pieceId = typeof token === "string" ? token : token.any[0] ?? "";
            const piece = byId.get(pieceId);
            const src = picture(piece?.image ?? "");
            const have = satisfied(token, held);
            return (
              <button key={`${recipe.id}-${index}`} type="button" className={`plaque-piece${have ? " have" : ""}`} data-step={pieceId} onClick={() => { if (pieceId) onPick(pieceId); }}>
                <span className="pit-frame">{src ? <img src={src} alt="" /> : null}</span>
                <span className="plaque-copy">
                  <strong>{tokenLabel(catalog, token)}</strong>
                  <span className="plaque-flag">{have ? "Have" : "Need"}</span>
                  <p>{effectLine(piece?.description ?? "")}</p>
                </span>
              </button>
            );
          })}
        </div>
      ))}
      {recipes.length === 0 && used.length > 0 ? <p>Becomes {used.map((recipe) => displayName(catalog, recipe.result)).join(", ")}.</p> : null}
    </div>
  );
}

export function PitView() {
  const {
    held, toggleHeld, clearHeld, loadout, setLoadout, pitSort, setPitSort, askOrSwap,
    dropAsk, setDropAsk, swapPair, fusePair, fusions, parked, slotNote, runFocus, setRunFocus,
    splitFusion, restoreParked, noteDrop, placeHeld, takeReady, hideRisen, query, filter, rank,
  } = useBookState();

  const [isUltrawide, setIsUltrawide] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 1600px)").matches : false,
  );
  const [radarTab, setRadarTab] = useState<RadarTab>("top-line");
  const pickPane = useSplitPane({ initialPx: 440, narrowBreakpoint: "(max-width: 1100px)" });
  const handPane = useSplitPane({ initialPx: 460, narrowBreakpoint: "(max-width: 1100px)" });
  const focusRef = useRef(runFocus);
  const dragged = useRef(false);
  const dropDialogRef = useRef<HTMLDivElement>(null);
  const lastOpenerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1600px)");
    const onChange = (ev: MediaQueryListEvent) => setIsUltrawide(ev.matches);
    setIsUltrawide(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!dropAsk) {
      lastOpenerRef.current?.focus();
      lastOpenerRef.current = null;
      return;
    }
    if (document.activeElement instanceof HTMLElement) lastOpenerRef.current = document.activeElement;
    const sheet = dropDialogRef.current;
    const fuseBtn = sheet?.querySelector('[data-ask="fuse"]');
    if (fuseBtn instanceof HTMLButtonElement) fuseBtn.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDropAsk(null);
        return;
      }
      if (event.key === "Tab" && sheet) {
        const focusables = Array.from(sheet.querySelectorAll<HTMLElement>("button:not([disabled])"));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dropAsk, setDropAsk]);

  const effectiveTab: RadarTab = isUltrawide && radarTab === "inspect" ? "top-line" : radarTab;

  function ateDrag() {
    if (!dragged.current) return false;
    dragged.current = false;
    return true;
  }

  const listed = visibleItems(catalog, { query, filter, rank, hideRisen, sort: pitSort }, "pit");
  const readyAll = allReadyRecipes(catalog, held);
  const readySeen = new Set<string>();
  const readyUnique = readyAll.filter((recipe) => {
    if (readySeen.has(recipe.result)) return false;
    readySeen.add(recipe.result);
    return true;
  });
  const awayGroups = oneAway(catalog, held);
  const further = furtherTargets(catalog, held, fusions, loadout);
  const paired = new Set(pairedHeld(catalog, held));

  function onLoadout(value: string) {
    if (value === "ballbearer" || value === "hoary" || value === "standard") setLoadout(value);
  }

  function inspectItem(id: string | null) {
    focusRef.current = id;
    setRunFocus(id);
    if (!isUltrawide && id) setRadarTab("inspect");
  }

  function beginDrag(event: ReactPointerEvent<HTMLElement>, id: string) {
    if (event.target instanceof Element && event.target.closest("[data-no-drag]")) return;
    const handle = event.currentTarget;
    const startX = event.clientX;
    const startY = event.clientY;
    try {
      handle.setPointerCapture(event.pointerId);
    } catch {
      /* Synthetic pointer has no capture. */
    }
    function mark(ev: PointerEvent) {
      document.querySelectorAll(".drop-on").forEach((node) => node.classList.remove("drop-on"));
      const hit = document.elementsFromPoint(ev.clientX, ev.clientY).find((node) => node instanceof Element && node.closest("[data-slot-id]"));
      const slot = hit instanceof Element ? hit.closest("[data-slot-id]") : null;
      if (slot instanceof HTMLElement && slot.getAttribute("data-slot-id") !== id) slot.classList.add("drop-on");
    }
    function cleanup() {
      handle.removeEventListener("pointerup", finish);
      handle.removeEventListener("pointercancel", cancel);
      handle.removeEventListener("pointermove", mark);
      document.querySelectorAll(".drop-on").forEach((node) => node.classList.remove("drop-on"));
    }
    function cancel() {
      cleanup();
    }
    function finish(ev: PointerEvent) {
      cleanup();
      if (Math.abs(ev.clientX - startX) > 4 || Math.abs(ev.clientY - startY) > 4) dragged.current = true;
      const hit = document.elementsFromPoint(ev.clientX, ev.clientY).find((node) => node instanceof Element && node.closest("[data-slot-id]"));
      const slot = hit instanceof Element ? hit.closest("[data-slot-id]") : null;
      if (!(slot instanceof HTMLElement)) return;
      const slotId = slot.getAttribute("data-slot-id") ?? "";
      const kindAttr = slot.getAttribute("data-slot-kind");
      if (kindAttr !== "ball" && kindAttr !== "passive") return;
      if (slotId === id) return;
      const dragItem = itemById(catalog, id);
      if (dragItem?.kind === kindAttr && takeReady(id, slotId)) return;
      if (slotId && dragItem?.kind === "ball" && kindAttr === "ball" && held.includes(id) && held.includes(slotId) && !slotId.startsWith("fuse:")) {
        askOrSwap(id, slotId);
        return;
      }
      placeHeld(id, kindAttr, slotId);
    }
    handle.addEventListener("pointermove", mark);
    handle.addEventListener("pointerup", finish);
    handle.addEventListener("pointercancel", cancel);
  }

  function onSlot(id: string, kind: "ball" | "passive") {
    const from = focusRef.current;
    if (from && from !== id) noteDrop(from, kind, id);
    inspectItem(id);
  }

  function renderBand(kind: "ball" | "passive", title: string) {
    const cap = slotCap(loadout, kind);
    if (!cap) return null;
    const mine = held.filter((id) => byId.get(id)?.kind === kind);
    const fusionCount = kind === "ball" ? fusions.length : 0;
    const count = kindCount(catalog, held, kind, fusions);
    return (
      <div className="deck-band" key={kind}>
        <div className="deck-band-head">
          <h3 className="slot-kicker">{title}</h3>
          <span className="deck-cap-pill">{count}/{cap}</span>
        </div>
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
                  title="Double-click to split fusion"
                >
                  <span className="fuse-arts">
                    {picture(byId.get(fuse.a)?.image ?? "") ? <img src={picture(byId.get(fuse.a)?.image ?? "")} alt="" /> : null}
                    {picture(byId.get(fuse.b)?.image ?? "") ? <img src={picture(byId.get(fuse.b)?.image ?? "")} alt="" /> : null}
                  </span>
                  <span className="slot-name">{displayName(catalog, fuse.a)} + {displayName(catalog, fuse.b)}</span>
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
              title="Click to inspect · Double-click to remove · Drag onto another ball to fuse"
            >
              <span className="pit-frame">
                {picture(byId.get(id)?.image ?? "") ? <img src={picture(byId.get(id)?.image ?? "")} alt="" /> : null}
              </span>
              <span className="slot-name">{displayName(catalog, id)}</span>
              {paired.has(id) ? <span className="paired-mark">Paired</span> : null}
            </button>
          ))}
          {Array.from({ length: Math.max(0, cap - mine.length - fusionCount) }, (_, index) => (
            <button
              key={`${kind}-empty-${index}`}
              type="button"
              className="empty-frame pit-frame"
              aria-label={`Empty ${kind} slot ${index + 1}`}
              data-slot-id=""
              data-slot-kind={kind}
              onClick={() => { if (runFocus) noteDrop(runFocus, kind, ""); }}
            />
          ))}
        </div>
      </div>
    );
  }

  function renderLoadoutPanel() {
    return (
      <div className="deck-loadout">
        <div className="loadout-row">
          <label className="chip-label" htmlFor="loadout">Loadout</label>
          <select id="loadout" className="chip" aria-label="Character slots" value={loadout} onChange={(event) => onLoadout(event.currentTarget.value)}>
            <option value="standard">Standard (5/5)</option>
            <option value="ballbearer">Ball Bearer (10/0)</option>
            <option value="hoary">Hoary Hoarder (2/8)</option>
          </select>
          <span className="loadout-line">{loadoutLine(loadout)}</span>
          <button type="button" className="chip danger" onClick={clearHeld}>Clear</button>
        </div>
        {renderBand("ball", "Balls")}
        {renderBand("passive", "Passives")}
        {parked.length > 0 ? (
          <div className="deck-parked">
            <h3 className="pit-kicker">Overflow ({parked.length})</h3>
            <div className="pair-row">
              {parked.map((id) => {
                const src = picture(byId.get(id)?.image ?? "");
                return (
                  <button key={id} type="button" className="chip" onClick={() => restoreParked(id)}>
                    {src ? <img className="mini-icon" src={src} alt="" /> : null}
                    {displayName(catalog, id)}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
        {slotNote ? <p className="slot-note" role="status">{slotNote}</p> : null}
      </div>
    );
  }

  function renderPickerPanel() {
    return (
      <div className="deck-picker">
        <div className="chip-row" role="group" aria-label="Sort">
          <span className="chip-label">Quick Add</span>
          <button type="button" className="chip" aria-pressed={pitSort === "game"} onClick={() => setPitSort("game")}>Game</button>
          <button type="button" className="chip" aria-pressed={pitSort === "az"} onClick={() => setPitSort("az")}>A to Z</button>
        </div>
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
                if (depthOf(catalog, item.id) >= 2 && !event.shiftKey) {
                  if (!isUltrawide) setRadarTab("inspect");
                  return;
                }
                toggleHeld(item.id);
              }}
              onPointerDown={(event) => beginDrag(event, item.id)}
            >
              <span className="pit-frame">
                {item.dlc ? <span className="risen-mark" title="Risen Ballbylon"><span className="sr">Risen Ballbylon</span></span> : null}
                {picture(item.image) ? <img src={picture(item.image)} alt="" /> : null}
              </span>
              <span className="pit-name">{displayName(catalog, item.id)}</span>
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
                if (depthOf(catalog, item.id) >= 2 && !event.shiftKey) {
                  if (!isUltrawide) setRadarTab("inspect");
                  return;
                }
                toggleHeld(item.id);
              }}
              onPointerDown={(event) => beginDrag(event, item.id)}
            >
              <span className="pit-frame">
                {item.dlc ? <span className="risen-mark" title="Risen Ballbylon"><span className="sr">Risen Ballbylon</span></span> : null}
                {picture(item.image) ? <img src={picture(item.image)} alt="" /> : null}
              </span>
              <span className="pit-name">{displayName(catalog, item.id)}</span>
              {paired.has(item.id) ? <span className="paired-mark">Paired</span> : null}
            </button>
          ))}
        </div>
      </div>
    );
  }

  function renderFreeFusePanel() {
    const balls = held.map((id) => itemById(catalog, id)).filter((item) => item !== undefined && item.kind === "ball");
    const pairs: { a: string; b: string }[] = [];
    for (let i = 0; i < balls.length; i += 1) {
      for (let j = i + 1; j < balls.length; j += 1) {
        const left = balls[i];
        const right = balls[j];
        if (!left || !right || !canFreeFuse(catalog, left.id, right.id)) continue;
        pairs.push({ a: left.id, b: right.id });
      }
    }
    if (balls.length < 2) return <p className="radar-empty">Add at least two balls to see free-fusion pairs (combines two non-evolving balls to open a slot).</p>;
    if (pairs.length === 0) return <p className="radar-empty">Your held balls already form named evolutions—take those under Ready Now!</p>;
    return (
      <div className="upgrade-grid">
        {pairs.map((pair) => {
          const left = itemById(catalog, pair.a);
          const right = itemById(catalog, pair.b);
          const leftSrc = left ? picture(left.image) : "";
          const rightSrc = right ? picture(right.image) : "";
          return (
            <button key={`${pair.a}+${pair.b}`} type="button" className="upgrade fuse-card" onClick={() => fusePair(pair.a, pair.b)}>
              <span className="fuse-art">
                <span className="pit-frame">{leftSrc ? <img src={leftSrc} alt="" /> : null}</span>
                <span className="plus">+</span>
                <span className="pit-frame">{rightSrc ? <img src={rightSrc} alt="" /> : null}</span>
              </span>
              <span className="upgrade-name">{displayName(catalog, pair.a)} + {displayName(catalog, pair.b)}</span>
              <span className="reach">Opens 1 slot</span>
            </button>
          );
        })}
      </div>
    );
  }

  function renderRadarPanel() {
    return (
      <div className="pane-body radar-body">
        <section className="radar-section">
          <div className="radar-head">
            <h3 className="make-band">★ Ready to Evolve ({readyUnique.length})</h3>
          </div>
          {readyUnique.length === 0 ? (
            <p className="radar-empty">
              {held.length === 0 && fusions.length === 0
                ? "Click balls or passives in Quick Add to track your run."
                : "No evolution is ready yet—check One Piece Away below."}
            </p>
          ) : (
            <div className="radar-ready-grid">
              {readyUnique.map((recipe) => {
                const resItem = byId.get(recipe.result);
                const resSrc = picture(resItem?.image ?? "");
                const firstHave = recipe.ingredients
                  .map((t) => tokenIds(t).find((id) => held.includes(id)))
                  .find((id): id is string => Boolean(id)) ?? "";
                const plan = analyze(catalog, recipe.result, held, fusions, loadout);
                return (
                  <div
                    key={recipe.id}
                    className={`upgrade ready${runFocus === recipe.result ? " on" : ""}`}
                    onPointerDown={(event) => beginDrag(event, recipe.result)}
                  >
                    <button
                      type="button"
                      className="radar-card-inspect"
                      onClick={() => { if (!ateDrag()) inspectItem(recipe.result); }}
                    >
                      <span className="pit-frame art">{resSrc ? <img src={resSrc} alt="" /> : null}</span>
                      <span className="upgrade-name">{displayName(catalog, recipe.result)}</span>
                      <span className="radar-kind-pill">{recipe.kind === "ball" ? "Ball" : "Passive"}</span>
                    </button>
                    <span className="pair-line">
                      {recipe.ingredients.map((token, index) => {
                        const ids = tokenIds(token);
                        const pieceId = ids.find((id) => held.includes(id)) ?? ids[0] ?? "";
                        const src = picture(byId.get(pieceId)?.image ?? "");
                        return (
                          <Fragment key={`${recipe.id}-${index}`}>
                            {index > 0 ? <span className="plus">+</span> : null}
                            <span className="need have">
                              <span className="pit-frame">{src ? <img src={src} alt="" /> : null}</span>
                              <span className="pit-name">{tokenLabel(catalog, token)}</span>
                            </span>
                          </Fragment>
                        );
                      })}
                    </span>
                    <span className="reach">{reachLine(true, plan)}</span>
                    <button
                      type="button"
                      data-no-drag
                      className="add-run radar-evolve-btn"
                      onClick={() => takeReady(recipe.result, firstHave)}
                    >
                      Evolve
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="radar-section">
          <h3 className="make-band">One Piece Away ({awayGroups.length})</h3>
          {awayGroups.length === 0 ? (
            <p className="radar-empty">Add a ball or passive to see what one more pickup unlocks.</p>
          ) : (
            <div className="away-list">
              {awayGroups.slice(0, 12).map((group) => {
                const tokenId = typeof group.token === "string" ? group.token : group.token.any[0] ?? "";
                const tokenSrc = tokenId ? picture(byId.get(tokenId)?.image ?? "") : "";
                return (
                  <div key={tokenLabel(catalog, group.token)} className="away-row">
                    <button
                      type="button"
                      className="away-pickup"
                      onClick={() => { if (tokenId) toggleHeld(tokenId); }}
                      title={`Add ${tokenLabel(catalog, group.token)} to Pit`}
                    >
                      <span className="pit-frame">{tokenSrc ? <img src={tokenSrc} alt="" /> : null}</span>
                      <span>+ {tokenLabel(catalog, group.token)}</span>
                    </button>
                    <span className="away-arrow" aria-hidden="true">→</span>
                    <div className="away-unlocks">
                      {group.recipes.map((recipe) => {
                        const rSrc = picture(byId.get(recipe.result)?.image ?? "");
                        return (
                          <button key={recipe.id} type="button" className="away-result-chip" onClick={() => inspectItem(recipe.result)}>
                            {rSrc ? <img src={rSrc} alt="" /> : null}
                            <span>{displayName(catalog, recipe.result)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="radar-section">
          <div className="radar-tabs" role="tablist" aria-label="Evolution Radar details">
            <button
              type="button"
              role="tab"
              aria-selected={effectiveTab === "top-line"}
              className="chip"
              onClick={() => setRadarTab("top-line")}
            >
              Top Line ({further.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={effectiveTab === "fuse"}
              className="chip"
              onClick={() => setRadarTab("fuse")}
            >
              Free Fuse
            </button>
            {!isUltrawide ? (
              <button
                type="button"
                role="tab"
                aria-selected={effectiveTab === "inspect"}
                className="chip"
                onClick={() => setRadarTab("inspect")}
              >
                Inspect
              </button>
            ) : null}
          </div>

          <div role="tabpanel">
            {effectiveTab === "top-line" ? (
              further.length === 0 ? (
                <p className="radar-empty">Multi-step top-line evolutions (Nosferatu, Satan, Nuclear Bomb, etc.) appear here once you hold a piece.</p>
              ) : (
                <div className="upgrade-grid">
                  {further.map((entry) => {
                    const missing = [...new Set(shortestMissing(catalog, entry.item.id, held))];
                    const count = !entry.plan.ok ? "No Room" : entry.plan.picks === 1 ? "1 still to pick" : `${entry.plan.picks} still to pick`;
                    return (
                      <button key={entry.item.id} type="button" className={`upgrade further${runFocus === entry.item.id ? " on" : ""}`} onClick={() => inspectItem(entry.item.id)}>
                        <span className="pit-frame art">
                          {picture(entry.item.image) ? <img src={picture(entry.item.image)} alt="" /> : null}
                        </span>
                        <span className="upgrade-name">{displayName(catalog, entry.item.id)}</span>
                        <span className="reach">{count}</span>
                        <span className="pair-line">
                          {missing.map((id) => {
                            const src = picture(byId.get(id)?.image ?? "");
                            return (
                              <span key={id} className="need miss">
                                <span className="pit-frame">{src ? <img src={src} alt="" /> : null}</span>
                                <span className="pit-name">{displayName(catalog, id)}</span>
                              </span>
                            );
                          })}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )
            ) : null}

            {effectiveTab === "fuse" ? renderFreeFusePanel() : null}
            {effectiveTab === "inspect" && !isUltrawide ? (
              <Plaque focus={runFocus} held={held} fusions={fusions} onPick={inspectItem} onSplitFusion={splitFusion} />
            ) : null}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={`pit-columns font-['Atkinson']${isUltrawide ? " is-ultrawide" : " is-deck"}`}>
      {isUltrawide ? (
        <>
          <section className="pit-pane" style={{ flex: `0 0 ${pickPane.sizePx}px` }}>
            <div className="pit-head">
              <h2 className="pit-title pick-title">Quick Add</h2>
            </div>
            <div className="pane-body">{renderPickerPanel()}</div>
          </section>
          <div className="gutter pit-gutter" role="separator" aria-orientation="vertical" aria-label="Resize quick add and loadout" tabIndex={0} onPointerDown={pickPane.onPointerDown} onKeyDown={pickPane.onKeyDown} />
          <section className="pit-pane" style={{ flex: `0 0 ${handPane.sizePx}px` }}>
            <div className="pit-head">
              <h2 className="pit-title hand-title">Active Loadout</h2>
            </div>
            <div className="pane-body">
              {renderLoadoutPanel()}
              <Plaque focus={runFocus} held={held} fusions={fusions} onPick={inspectItem} onSplitFusion={splitFusion} />
            </div>
          </section>
          <div className="gutter pit-gutter" role="separator" aria-orientation="vertical" aria-label="Resize loadout and radar" tabIndex={0} onPointerDown={handPane.onPointerDown} onKeyDown={handPane.onKeyDown} />
          <section className="pit-pane">
            <div className="pit-head">
              <h2 className="pit-title make-title">Evolution Radar</h2>
            </div>
            {renderRadarPanel()}
          </section>
        </>
      ) : (
        <>
          <section className="pit-pane" style={{ flex: `0 0 ${pickPane.sizePx}px` }}>
            <div className="pit-head">
              <h2 className="pit-title hand-title">Active Loadout &amp; Picker</h2>
            </div>
            <div className="pane-body">
              {renderLoadoutPanel()}
              {renderPickerPanel()}
            </div>
          </section>
          <div className="gutter pit-gutter" role="separator" aria-orientation="vertical" aria-label="Resize loadout and radar" tabIndex={0} onPointerDown={pickPane.onPointerDown} onKeyDown={pickPane.onKeyDown} />
          <section className="pit-pane">
            <div className="pit-head">
              <h2 className="pit-title make-title">Evolution Radar</h2>
            </div>
            {renderRadarPanel()}
          </section>
        </>
      )}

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
          <div className="drop-ask-sheet" ref={dropDialogRef}>
            <h2 id="fuse-title">Confirm</h2>
            <p>{displayName(catalog, dropAsk.first)} on {displayName(catalog, dropAsk.second)}. Fuse them, or just swap?</p>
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
