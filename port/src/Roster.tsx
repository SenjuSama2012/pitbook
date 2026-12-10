import { characters, guides } from "./data";
import { useBookState } from "./bookState";
import { pairStatus } from "./core";
import { picture } from "./picture";

export function Roster() {
  const { primaryId, secondId, setPrimaryId, setSecondId } = useBookState();
  const primary = characters.find((character) => character.id === primaryId);
  const second = characters.find((character) => character.id === secondId);
  const status = pairStatus(primary, second);
  const sheet = primary;
  const guideNames = sheet
    ? guides
        .filter((pair) => pair.includes(sheet.id))
        .map((pair) => pair.find((id) => id !== sheet.id))
        .filter((id): id is string => typeof id === "string")
        .map((id) => characters.find((character) => character.id === id)?.name ?? id)
    : [];

  return (
    <div className="font-['Atkinson']">
      <label>
        Primary
        <select
          value={primaryId ?? ""}
          onChange={(event) => setPrimaryId(event.currentTarget.value || null)}
        >
          <option value="">None</option>
          {characters.map((character) => (
            <option key={character.id} value={character.id}>
              {character.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Second
        <select value={secondId ?? ""} onChange={(event) => setSecondId(event.currentTarget.value || null)}>
          <option value="">None</option>
          {characters.map((character) => (
            <option key={character.id} value={character.id}>
              {character.name}
            </option>
          ))}
        </select>
      </label>
      <p>Pair status {status}</p>
      {sheet ? (
        <div>
          <p className="font-['Besley']">{sheet.name}</p>
          <p>{sheet.unlock ?? ""}</p>
          <p>{(sheet.bans ?? []).join(", ")}</p>
          <p>{sheet.neverPartner ? "neverPartner" : ""}</p>
          <p>{sheet.partnerOnlyByVote ? "partnerOnlyByVote" : ""}</p>
          <p>{(sheet.allowsAllExcept ?? []).join(", ")}</p>
          <h3>Guide</h3>
          {guideNames.map((name) => (
            <p key={name}>{name}</p>
          ))}
        </div>
      ) : null}
      <ul className="max-h-64 overflow-auto">
        {characters.map((character) => (
          <li key={character.id}>
            <button type="button" onClick={() => setPrimaryId(character.id)}>
              {character.portrait && picture(character.portrait) ? <img src={picture(character.portrait)} alt="" /> : null}
              {character.name}
            </button>
            <p>{character.flavor}</p>
            <p>{character.ability}</p>
            <p>{character.ball}</p>
            <p>{character.set}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
