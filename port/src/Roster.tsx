import { useEffect, useState } from "react";
import { byId, catalog, characters, guides, picture } from "./assets";
import type { Character } from "./assets";
import { useBookState } from "./bookState";
import { ballByName, displayName, duoLoadout, duoStarterRecipes, loadoutLine, norm, pairStatus } from "./engine";
import { useSplitPane } from "./useSplitPane";

function shortName(name: string): string {
  return name.replace(/^The /, "");
}

function DuoSlotCard({
  role,
  character,
  onClear,
  onOpenBall,
}: {
  role: "Primary" | "Partner";
  character: Character | undefined;
  onClear: () => void;
  onOpenBall: (ballName: string) => void;
}) {
  const starterBall = character?.ball ? ballByName(catalog, character.ball) : undefined;
  const starterImg = starterBall ? picture(starterBall.image) : "";
  const portraitSrc = character?.portrait ? picture(character.portrait) : "";

  return (
    <div className={character ? "duo-card filled" : "duo-card empty"}>
      <div className="duo-card-head">
        <span className="duo-role">{role}</span>
        {character ? (
          <button type="button" className="chip duo-clear" onClick={onClear} aria-label={`Clear ${role}`}>
            Clear
          </button>
        ) : null}
      </div>
      {character ? (
        <div className="duo-card-body">
          <div className="duo-portrait pit-frame">
            {portraitSrc ? (
              <img className={character.portrait?.endsWith(".jpg") ? "photo" : undefined} src={portraitSrc} alt="" />
            ) : null}
          </div>
          <div className="duo-info">
            <h3 className="duo-name">{character.name}</h3>
            {character.ball ? (
              <button type="button" className="duo-starter-btn" onClick={() => onOpenBall(character.ball)}>
                {starterImg ? <img src={starterImg} alt="" /> : null}
                <span>{character.ball}</span>
              </button>
            ) : (
              <span className="duo-no-starter">No starter ball</span>
            )}
          </div>
        </div>
      ) : (
        <p className="duo-empty-copy">
          {role === "Primary" ? "Click a character on the left." : "Shift-click any character or pick a guide pair below."}
        </p>
      )}
    </div>
  );
}

export function Roster() {
  const {
    primaryId,
    secondId,
    setPrimaryId,
    setSecondId,
    query,
    setQuery,
    setView,
    setSelectedId,
    setFilter,
    held,
    fusions,
    sendDuoToPit,
  } = useBookState();
  const [confirmPairKey, setConfirmPairKey] = useState<string | null>(null);
  const currentPairKey = `${primaryId ?? ""}:${secondId ?? ""}`;
  const confirmReplace = confirmPairKey === currentPairKey;

  const needle = norm(query.trim());
  const rows = characters
    .filter((row) => !needle || norm(row.name).includes(needle) || norm(row.ball).includes(needle))
    .sort((a, b) => a.name.localeCompare(b.name));
  const rowKey = rows.map((row) => row.id).join("\n");

  useEffect(() => {
    if (!needle) return;
    if (rows.some((row) => row.id === primaryId)) return;
    const next = rows[0];
    setPrimaryId(next ? next.id : null);
  }, [needle, primaryId, rowKey, setPrimaryId]);

  const primary = characters.find((character) => character.id === primaryId);
  const second = characters.find((character) => character.id === secondId);
  const status = pairStatus(primary, second);
  const synergyRecipes = status === "works" ? duoStarterRecipes(catalog, primary, second) : [];
  const nextLoadout = duoLoadout(primary, second);

  const guideRows = primary
    ? guides
        .filter((pair) => pair.includes(primary.id))
        .map((pair) => characters.find((character) => character.id === pair.find((id) => id !== primary.id)))
        .filter((row): row is Character => row !== undefined)
    : [];

  const refused = primary
    ? characters.filter((row) => row.id !== primary.id && pairStatus(primary, row) === "refused")
    : [];

  const rosterPane = useSplitPane({ initialPx: 380, narrowBreakpoint: "(max-width: 1100px)" });

  function openBall(ballName: string) {
    const ball = ballByName(catalog, ballName);
    if (!ball) return;
    setQuery("");
    setFilter(ball.kind === "passive" ? "passives" : "balls");
    setSelectedId(ball.id);
    setView("lookup");
  }

  function swapDuo() {
    if (!primary && !second) return;
    const nextP = secondId;
    const nextS = primaryId;
    setPrimaryId(nextP);
    setSecondId(nextS);
  }

  const canSendToPit = Boolean(primary) && status !== "refused" && status !== "vote";
  const pitHasItems = held.length > 0 || fusions.length > 0;

  function handleSendDuo() {
    if (!canSendToPit) return;
    if (pitHasItems && !confirmReplace) {
      setConfirmPairKey(currentPairKey);
      return;
    }
    setConfirmPairKey(null);
    sendDuoToPit(primary, second);
  }

  const verdict = !primary
    ? { tone: "neutral", icon: "◆", title: "Pick a Primary Character", detail: "Click any portrait on the left to inspect abilities and test Matchmaker pairings." }
    : !second
      ? { tone: "neutral", icon: "◆", title: "Solo Run Ready", detail: `Shift-click a second portrait to test a Matchmaker duo with ${primary.name}, or send them solo to In the Pit.` }
      : status === "refused"
        ? { tone: "bad", icon: "✕", title: "Incompatible Matchmaker Pair", detail: `${primary.name} and ${second.name} cannot be paired together in-game.` }
        : status === "vote"
          ? { tone: "warn", icon: "★", title: "Twitch Vote Partner Only", detail: `${primary.name} only takes a partner when the Twitch extension vote is active.` }
          : { tone: "ok", icon: "✓", title: "Valid Matchmaker Duo", detail: `${primary.name} + ${second.name} combine both quirks and starter balls (${loadoutLine(nextLoadout)}).` };

  return (
    <div className="roster font-['Atkinson']">
      <div className="roster-columns">
        <div className="roster-pane" data-roster style={{ width: rosterPane.sizePx, flex: `0 0 ${rosterPane.sizePx}px` }}>
          <p className="roster-hint">Click = Primary · Shift-click = Partner</p>
          <ul className="roster-grid">
            {rows.map((character) => {
              const isPrimary = character.id === primaryId;
              const isSecond = character.id === secondId;
              const isBannedWithPrimary = Boolean(primary && character.id !== primary.id && pairStatus(primary, character) === "refused");
              return (
                <li key={character.id}>
                  <button
                    type="button"
                    className={`cast-card${isPrimary ? " on" : ""}${isSecond ? " partner-on" : ""}${isBannedWithPrimary ? " is-banned" : ""}`}
                    aria-pressed={isPrimary || isSecond}
                    onClick={(event) => {
                      if (event.shiftKey) setSecondId(character.id === secondId ? null : character.id);
                      else setPrimaryId(character.id);
                    }}
                  >
                    <span className="pit-frame">
                      {character.portrait && picture(character.portrait) ? <img src={picture(character.portrait)} alt="" /> : null}
                      {isPrimary ? <span className="cast-role-tag">1st</span> : isSecond ? <span className="cast-role-tag partner">2nd</span> : null}
                    </span>
                    <span className="cast-name">{shortName(character.name)}</span>
                    {isBannedWithPrimary ? <span className="cast-ban-pill">✕ Banned</span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="gutter" role="separator" aria-orientation="vertical" aria-label="Resize characters" tabIndex={0} onPointerDown={rosterPane.onPointerDown} onKeyDown={rosterPane.onKeyDown} />
        <div className="roster-sheet">
          <section className="duo-workbench" aria-label="Matchmaker Duo Workbench">
            <div className="duo-slots">
              <DuoSlotCard role="Primary" character={primary} onClear={() => setPrimaryId(null)} onOpenBall={openBall} />
              <div className="duo-swap-col">
                <button type="button" className="chip" onClick={swapDuo} disabled={!primary && !second} aria-label="Swap Primary and Partner">
                  ⇄ Swap
                </button>
              </div>
              <DuoSlotCard role="Partner" character={second} onClear={() => setSecondId(null)} onOpenBall={openBall} />
            </div>

            <div className={`duo-verdict tone-${verdict.tone}`} role="status">
              <span className="duo-verdict-icon" aria-hidden="true">{verdict.icon}</span>
              <div>
                <strong>{verdict.title}</strong>
                <p>{verdict.detail}</p>
              </div>
            </div>

            {synergyRecipes.length > 0 ? (
              <div className="duo-synergy">
                <span className="duo-synergy-label">★ Instant Starter Evolution:</span>
                <div className="duo-synergy-list">
                  {synergyRecipes.map((recipe) => {
                    const item = byId.get(recipe.result);
                    const src = item ? picture(item.image) : "";
                    return (
                      <button key={recipe.id} type="button" className="duo-synergy-chip" onClick={() => openBall(displayName(catalog, recipe.result))}>
                        {src ? <img src={src} alt="" /> : null}
                        <span>{displayName(catalog, recipe.result)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="duo-actions">
              {confirmReplace ? (
                <div className="duo-confirm-bar">
                  <span>Replace your active pit run ({held.length + fusions.length} slots)?</span>
                  <button type="button" className="add-run" onClick={handleSendDuo}>Confirm Replace</button>
                  <button type="button" className="chip" onClick={() => setConfirmPairKey(null)}>Cancel</button>
                </div>
              ) : (
                <button type="button" className="add-run" disabled={!canSendToPit} onClick={handleSendDuo}>
                  {second ? "Send Duo to Pit" : "Send to Pit"}
                </button>
              )}
            </div>
          </section>

          {primary ? (
            <section className="duo-details">
              <h2 className="pit-title">{primary.name}</h2>
              <p className="duo-flavor">{primary.flavor}</p>
              <div className="duo-meta-grid">
                <div>
                  <h3 className="cast-kicker">Primary Ability</h3>
                  <p>{primary.ability}</p>
                </div>
                {second ? (
                  <div>
                    <h3 className="cast-kicker">Partner Ability ({shortName(second.name)})</h3>
                    <p>{second.ability}</p>
                  </div>
                ) : (
                  <div>
                    <h3 className="cast-kicker">Unlock</h3>
                    <p>{primary.unlock ?? "Available from the start."}</p>
                  </div>
                )}
              </div>

              {second ? (
                <>
                  <h3 className="cast-kicker">Unlock ({shortName(primary.name)})</h3>
                  <p>{primary.unlock ?? "Available from the start."}</p>
                </>
              ) : null}

              <h3 className="cast-kicker">Recommended Guide Pairs ({guideRows.length})</h3>
              {guideRows.length === 0 ? (
                <p>No guide pair is filed for this character yet.</p>
              ) : (
                <div className="pair-row">
                  {guideRows.map((row) => (
                    <button key={row.id} type="button" className={`pair-chip${secondId === row.id ? " on" : ""}`} onClick={() => setSecondId(row.id)}>
                      <span className="pit-frame">{row.portrait && picture(row.portrait) ? <img src={picture(row.portrait)} alt="" /> : null}</span>
                      <span className="cast-name">{shortName(row.name)}</span>
                    </button>
                  ))}
                </div>
              )}

              <h3 className="cast-kicker">Incompatible Partners ({refused.length})</h3>
              {refused.length === 0 ? (
                <p>{primary.name} has no banned Matchmaker partners (except False Messiah as Partner).</p>
              ) : (
                <div className="pair-row">
                  {refused.map((row) => (
                    <button key={row.id} type="button" className="pair-chip refused" onClick={() => setSecondId(row.id)}>
                      <span className="pit-frame">{row.portrait && picture(row.portrait) ? <img src={picture(row.portrait)} alt="" /> : null}</span>
                      <span className="cast-name">{shortName(row.name)}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
