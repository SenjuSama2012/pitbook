import { useBookState } from "./bookState";
import type { ShelfSort } from "./bookState";

const sorts: { sort: ShelfSort; label: string }[] = [
  { sort: "game", label: "Game" },
  { sort: "az", label: "A to Z" },
];

export function Shelf() {
  const { shelfSort, setShelfSort } = useBookState();

  return (
    <div className="font-['Atkinson']">
      {sorts.map((item) => {
        const pressed = item.sort === shelfSort;
        return (
          <button
            key={item.sort}
            type="button"
            aria-pressed={pressed}
            className={pressed ? "underline" : undefined}
            onClick={() => setShelfSort(item.sort)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
