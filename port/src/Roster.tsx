import { characters } from "./data";
import { useBookState } from "./bookState";
import { pairStatus } from "./core";

export function Roster() {
  const { primaryId, secondId, setPrimaryId, setSecondId } = useBookState();
  const primary = characters.find((character) => character.id === primaryId);
  const second = characters.find((character) => character.id === secondId);
  const status = pairStatus(primary, second);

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
      <ul className="max-h-64 overflow-auto">
        {characters.map((character) => (
          <li key={character.id}>
            <p className="font-['Besley']">{character.name}</p>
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
