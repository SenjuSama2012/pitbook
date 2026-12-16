import { useEffect } from "react";
import { characters, guides, picture } from "./assets";
import { useBookState } from "./bookState";
import { ballByName, norm, pairStatus } from "./engine";
import { catalog } from "./assets";
import { useSplitPane } from "./useSplitPane";

function shortName(name: string): string {
  return name.replace(/^The /, "");
}

export function Roster() {
  const { primaryId, secondId, setPrimaryId, setSecondId, query, setQuery, setView, setSelectedId, setFilter } = useBookState();
  useEffect(() => {
    if (query.trim()) return;
    if (!primaryId && characters.some((character) => character.id === "warrior")) setPrimaryId("warrior");
  }, [primaryId, query, setPrimaryId]);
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
  }, [needle, primaryId, rowKey, rows, setPrimaryId]);
  const primary = characters.find((character) => character.id === primaryId);
  const second = characters.find((character) => character.id === secondId);
  const status = pairStatus(primary, second);
  const guideRows = primary
    ? guides
        .filter((pair) => pair.includes(primary.id))
        .map((pair) => characters.find((character) => character.id === pair.find((id) => id !== primary.id)))
        .filter((row) => row !== undefined)
    : [];
  const refused = primary
    ? characters.filter((row) => row.id !== primary.id && ((primary.bans ?? []).includes(row.id) || (row.bans ?? []).includes(primary.id)))
    : [];
  const statusLine = !primary || !second
    ? "Shift-click a portrait to test them as the second. A normal click opens them."
    : status === "refused"
      ? `${second.name} cannot be the second character with ${primary.name}.`
      : status === "vote"
        ? `${primary.name} only takes a partner if the Twitch vote is on. The Matchmaker cannot add one.`
        : status === "works"
          ? `${primary.name} can run with ${second.name} as the second.`
          : `The published pages do not say whether ${primary.name} can take ${second.name}. The wiki's ban table is still empty.`;

  const rosterPane = useSplitPane({ initialPx: 360, narrowBreakpoint: "(max-width: 1100px)" });

  function openBall() {
    if (!primary) return;
    const ball = ballByName(catalog, primary.ball);
    if (!ball) return;
    setQuery("");
    setFilter(ball.kind === "passive" ? "passives" : "balls");
    setSelectedId(ball.id);
    setView("lookup");
  }

  return (
    <div className="roster font-['Atkinson']">
      <div className="roster-columns">
        <div className="roster-pane" data-roster style={{ width: rosterPane.sizePx, flex: `0 0 ${rosterPane.sizePx}px` }}>
          <ul className="roster-grid">
            {rows.map((character) => (
              <li key={character.id}>
                <button
                  type="button"
                  className={character.id === primaryId ? "cast-card on" : "cast-card"}
                  aria-pressed={character.id === primaryId}
                  onClick={(event) => {
                    if (event.shiftKey) setSecondId(character.id);
                    else setPrimaryId(character.id);
                  }}
                >
                  <span className="pit-frame">
                    {character.portrait && picture(character.portrait) ? <img src={picture(character.portrait)} alt="" /> : null}
                  </span>
                  <span className="cast-name">{shortName(character.name)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="gutter" role="separator" aria-orientation="vertical" aria-label="Resize characters" tabIndex={0} onPointerDown={rosterPane.onPointerDown} onKeyDown={rosterPane.onKeyDown} />
        <div className="roster-sheet">
      <label>
        Primary
        <select value={primaryId ?? ""} onChange={(event) => setPrimaryId(event.currentTarget.value || null)}>
          <option value="">None</option>
          {characters.map((character) => (
            <option key={character.id} value={character.id}>{character.name}</option>
          ))}
        </select>
      </label>
      <label>
        Second
        <select value={secondId ?? ""} onChange={(event) => setSecondId(event.currentTarget.value || null)}>
          <option value="">None</option>
          {characters.map((character) => (
            <option key={character.id} value={character.id}>{character.name}</option>
          ))}
        </select>
      </label>
      {primary ? (
        <div>
          {primary.portrait && picture(primary.portrait) ? (
            <div className="roster-portrait pit-frame">
              <img className={primary.portrait.endsWith(".jpg") ? "photo" : undefined} src={picture(primary.portrait)} alt="" />
            </div>
          ) : null}
          <h2 className="pit-title">{primary.name}</h2>
          <p>{primary.flavor}</p>
          <h3 className="cast-kicker">Does</h3>
          <p>{primary.ability}</p>
          <h3 className="cast-kicker">Starts with</h3>
          <p>{primary.ball ? <button type="button" className="pit-text" onClick={openBall}>{primary.ball}</button> : "No starter ball."}</p>
          <h3 className="cast-kicker">Unlock</h3>
          <p>{primary.unlock ?? ""}</p>
          <h3 className="cast-kicker">Refused</h3>
          {refused.length === 0 ? <p>No named ban is published for this character.</p> : (
            <div className="pair-row">
              {refused.map((row) => (
                <button key={row.id} type="button" className="pair-chip refused" onClick={() => setSecondId(row.id)}>
                  <span className="pit-frame">{row.portrait && picture(row.portrait) ? <img src={picture(row.portrait)} alt="" /> : null}</span>
                  <span className="cast-name">{shortName(row.name)}</span>
                </button>
              ))}
            </div>
          )}
          <p>The False Messiah can never be picked as the second character. As the lead, they only get a partner if the Twitch vote is on.</p>
          <h3 className="cast-kicker">Guides pair this with</h3>
          {guideRows.length === 0 ? <p>No guide pair is filed for this character.</p> : (
            <div className="pair-row">
              {guideRows.map((row) => (
                <button key={row.id} type="button" className="pair-chip" onClick={() => setSecondId(row.id)}>
                  <span className="pit-frame">{row.portrait && picture(row.portrait) ? <img src={picture(row.portrait)} alt="" /> : null}</span>
                  <span className="cast-name">{shortName(row.name)}</span>
                </button>
              ))}
            </div>
          )}
          {guideRows.length > 0 ? <p>A guide recommendation. Not a rule about who the game allows.</p> : null}
          <h3 className="cast-kicker">Check a partner</h3>
          <p>{statusLine}</p>
        </div>
      ) : null}
        </div>
      </div>
    </div>
  );
}
