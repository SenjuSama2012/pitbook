import { useBookState } from "./bookState";
import type { BookView } from "./bookState";
import { picture } from "./picture";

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
  const logo = picture("images/logo-pit.png");

  return (
    <div className="home-banner">
      {logo ? <img className="home-logo" src={logo} alt={logoAlt} /> : null}
      <div className="gilt" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      {flies.map((fly) => {
        const src = picture(`images/${fly.id}.png`);
        return src ? <img key={fly.id} className="fly" src={src} alt="" style={{ left: fly.left, top: fly.top }} /> : null;
      })}
      <p className="home-ver">{version}</p>
      <div className="doors">
        {doors.map((door) => (
          <button
            key={door.view}
            type="button"
            className="door"
            onClick={() => {
              setView(door.view);
              if (door.view === "settings") return;
              requestAnimationFrame(() => {
                const box = document.getElementById("book-search");
                if (box instanceof HTMLInputElement) box.focus();
              });
            }}
          >
            <span className="door-name">{door.name}</span>
            <span className="door-line">{door.line}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
