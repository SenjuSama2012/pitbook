import "./App.css";
import { BookStateProvider, useBookState } from "./bookState";
import type { BookView } from "./bookState";
import { HomeBanner } from "./HomeBanner";
import { Shelf } from "./Shelf";
import { Lookup } from "./Lookup";
import { PitView } from "./PitView";
import { Roster } from "./Roster";
import { HelpDialog, TextSize } from "./Help";

const flies = [
  { id: "bleed", left: "22%", top: "18%" },
  { id: "burn", left: "68%", top: "28%" },
  { id: "iron", left: "40%", top: "62%" },
  { id: "ghost", left: "74%", top: "70%" },
];

const doors: { view: BookView; name: string; line: string }[] = [
  { view: "lookup", name: "Ball Pit", line: "Look up a ball or a passive." },
  { view: "run", name: "In the Pit", line: "What you are holding, and what you can make." },
  { view: "cast", name: "Roster", line: "Who they are, and who they can run with." },
  { view: "settings", name: "Settings", line: "Update this book." },
];

function Page() {
  const { view, updateStatus, checkForUpdate, setHelpOpen } = useBookState();

  return (
    <div className="min-h-screen bg-[#1a1216] text-[#fff1ff]">
      <h1>Pit X Book</h1>
      <p className="whitespace-normal break-words" style={{ fontFamily: "Besley", fontWeight: 400 }}>Besley</p>
      <p className="whitespace-normal break-words" style={{ fontFamily: "Silkscreen", fontWeight: 400 }}>Silkscreen</p>
      <p className="whitespace-normal break-words" style={{ fontFamily: "Atkinson", fontWeight: 400 }}>Atkinson</p>
      <p className="whitespace-normal break-words" style={{ fontFamily: "Atkinson", fontWeight: 700 }}>Atkinson Bold</p>
      <TextSize />
      <button type="button" onClick={() => setHelpOpen(true)}>
        Help
      </button>
      <HomeBanner logoAlt="BALL x PIT" flies={flies} doors={doors} />
      <Shelf />
      {view === "lookup" ? <Lookup /> : null}
      {view === "run" ? <PitView /> : null}
      {view === "cast" ? <Roster /> : null}
      <p className="font-['Atkinson']">View: {view}</p>
      {view === "settings" ? (
        <>
          <p>{updateStatus}</p>
          <button type="button" onClick={checkForUpdate}>
            Update
          </button>
          <p>Status</p>
          <p>Update channel is not configured.</p>
          <p>Endpoint</p>
          <p>No update host on record.</p>
          <p>Reason</p>
          <p>Missing the update host URL and the minisign public key.</p>
        </>
      ) : null}
      <HelpDialog />
    </div>
  );
}

function App() {
  return (
    <BookStateProvider>
      <Page />
    </BookStateProvider>
  );
}

export default App;
