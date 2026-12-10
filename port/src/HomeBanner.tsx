import { useBookState } from "./bookState";
import type { BookView } from "./bookState";

type FlyLayout = { id: string; left: string; top: string };
type DoorLayout = { view: BookView; name: string; line: string };

export function HomeBanner({
  logoAlt,
  flies,
  doors,
}: {
  logoAlt: string;
  flies: FlyLayout[];
  doors: DoorLayout[];
}) {
  const { version, setView } = useBookState();

  return (
    <div className="relative min-h-32">
      <p>{logoAlt}</p>
      {flies.map((fly) => (
        <span key={fly.id} className="absolute" style={{ left: fly.left, top: fly.top }}>
          {fly.id}
        </span>
      ))}
      <p className="font-['Silkscreen']">{version}</p>
      {doors.map((door) => (
        <button key={door.view} type="button" onClick={() => setView(door.view)}>
          <span className="font-['Besley']">{door.name}</span>
          <span className="font-['Atkinson']">{door.line}</span>
        </button>
      ))}
      <button type="button" className="font-['Atkinson']" onClick={() => setView("home")}>
        Home
      </button>
    </div>
  );
}
