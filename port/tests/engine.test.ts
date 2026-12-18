import { describe, expect, test } from "bun:test";
import type { Catalog, Character } from "../src/assets";
import { safeSrc } from "../src/assets";
import {
  analyze,
  applyDuoToRun,
  chooseLoadout,
  clearRun,
  depthOf,
  duoLoadout,
  duoStarterRecipes,
  fuseOrEvolve,
  isReady,
  madeFrom,
  mustEvolve,
  oneAway,
  pairStatus,
  benchSteps,
  freeFusePairs,
  readyRecipes,
  redactUpdateError,
  resolveDrop,
  shelfReach,
  slotSummary,
  restoreParked,
  slotCap,
  splitFusion,
  swapPair,
  takeReady,
  toggleHeld,
  twoAway,
} from "../src/engine";
import type { RunState } from "../src/engine";
import { loadPersistedState, readLowFx, savePersistedState, writeLowFx } from "../src/storage";
import type { StorageLike } from "../src/storage";

const fixtureCatalog: Catalog = {
  items: [
    { id: "bleed", name: "Bleed", kind: "ball", tier: "base", description: "Inflicts bleed", image: "images/bleed.png" },
    { id: "burn", name: "Burn", kind: "ball", tier: "base", description: "Inflicts burn", image: "images/burn.png" },
    { id: "iron", name: "Iron", kind: "ball", tier: "base", description: "Heavy iron", image: "images/iron.png" },
    { id: "poison", name: "Poison", kind: "ball", tier: "base", description: "Inflicts poison", image: "images/poison.png" },
    { id: "bomb", name: "Bomb", kind: "ball", tier: "evolved", description: "Explodes", image: "images/bomb.png" },
    { id: "nuke", name: "Nuclear Bomb", kind: "ball", tier: "evolved", description: "Big boom", image: "images/nuclear-bomb.png" },
    { id: "magnet", name: "Magnet", kind: "passive", tier: "base", description: "Pulls gems", image: "images/magnet.png" },
  ],
  recipes: [
    { id: "r-bomb", result: "bomb", kind: "ball", ingredients: ["burn", "iron"] },
    { id: "r-bomb-alt", result: "bomb", kind: "ball", ingredients: ["burn", "bleed"] },
    { id: "r-nuke", result: "nuke", kind: "ball", ingredients: ["bomb", "poison"] },
  ],
  dropped: [],
};

const fixtureChars: Character[] = [
  { id: "warrior", name: "The Warrior", ball: "Bleed", ability: "Balanced", flavor: "Ready" },
];

function baseRun(overrides: Partial<RunState> = {}): RunState {
  return {
    held: [],
    fusions: [],
    fusedIds: [],
    parked: [],
    loadout: "standard",
    runFocus: null,
    ...overrides,
  };
}

describe("PitBookEngine", () => {
  test("slotCap enforces loadout limits", () => {
    expect(slotCap("standard", "ball")).toBe(5);
    expect(slotCap("standard", "passive")).toBe(5);
    expect(slotCap("ballbearer", "ball")).toBe(10);
    expect(slotCap("ballbearer", "passive")).toBe(0);
    expect(slotCap("hoary", "ball")).toBe(2);
    expect(slotCap("hoary", "passive")).toBe(8);
  });

  test("depthOf handles base, evolved, deep, and cyclic recipes safely", () => {
    expect(depthOf(fixtureCatalog, "burn")).toBe(0);
    expect(depthOf(fixtureCatalog, "bomb")).toBe(1);
    expect(depthOf(fixtureCatalog, "nuke")).toBe(2);

    const cyclic: Catalog = {
      items: [
        { id: "a", name: "A", kind: "ball", tier: "evolved", description: "", image: "images/a.png" },
        { id: "b", name: "B", kind: "ball", tier: "evolved", description: "", image: "images/b.png" },
      ],
      recipes: [
        { id: "ab", result: "a", kind: "ball", ingredients: ["b", "b"] },
        { id: "ba", result: "b", kind: "ball", ingredients: ["a", "a"] },
      ],
    };
    expect(depthOf(cyclic, "a")).toBeGreaterThanOrEqual(1);
  });

  test("readyRecipes deduplicates by result while isReady/oneAway/twoAway/madeFrom work", () => {
    const held = ["burn", "iron", "bleed"];
    expect(isReady(["burn", "iron"], held)).toBe(true);
    expect(readyRecipes(fixtureCatalog, held).map((r) => r.result)).toEqual(["bomb"]);
    expect(oneAway(fixtureCatalog, ["burn"]).length).toBeGreaterThan(0);
    expect(twoAway(fixtureCatalog, ["poison"]).length).toBe(0);
    expect(madeFrom(fixtureCatalog, "bomb")).toBe("Burn + Iron or Burn + Bleed");
    expect(mustEvolve(fixtureCatalog.recipes, "burn", "iron")).toBe(true);
    expect(mustEvolve(fixtureCatalog.recipes, "bleed", "poison")).toBe(false);
  });

  test("pure run transitions: toggleHeld, fuseOrEvolve, splitFusion, swapPair, takeReady, chooseLoadout, restoreParked", () => {
    let run = baseRun();
    run = toggleHeld(fixtureCatalog, run, "bleed").state;
    run = toggleHeld(fixtureCatalog, run, "poison").state;
    expect(run.held).toEqual(["bleed", "poison"]);

    // Swap
    run = swapPair(run, "bleed", "poison").state;
    expect(run.held).toEqual(["poison", "bleed"]);

    // Free fuse (no evolution between poison + bleed in fixture)
    const fused = fuseOrEvolve(fixtureCatalog, run, "poison", "bleed");
    expect(fused.state.fusions).toHaveLength(1);
    expect(fused.state.held).toEqual([]);

    // Split fusion back
    const split = splitFusion(fixtureCatalog, fused.state, fused.state.fusions[0].id);
    expect(split.state.fusions).toHaveLength(0);
    expect(split.state.held).toEqual(["poison", "bleed"]);

    // Evolution via takeReady
    const readyRun = baseRun({ held: ["burn", "iron"] });
    const taken = takeReady(fixtureCatalog, readyRun, "bomb", "burn");
    expect(taken.applied).toBe(true);
    expect(taken.state.held).toEqual(["bomb"]);
    expect(taken.state.fusedIds).toContain("bomb");

    // Loadout refit parks excess balls and restoreParked restores when room opens
    const crowded = baseRun({ held: ["bleed", "burn", "iron"] });
    const hoary = chooseLoadout(fixtureCatalog, crowded, "hoary");
    expect(hoary.state.held).toHaveLength(2);
    expect(hoary.state.parked).toEqual(["iron"]);
    const blocked = restoreParked(fixtureCatalog, hoary.state, "iron");
    expect(blocked.slotNote).toBe("No room for that on this character.");

    const back = chooseLoadout(fixtureCatalog, hoary.state, "standard");
    expect(back.state.held).toContain("iron");
    expect(back.state.parked).toEqual([]);

    const cleared = clearRun(back.state);
    expect(cleared.state.held).toEqual([]);
  });

  test("resolveDrop keeps today's drag outcomes", () => {
    const ready = baseRun({ held: ["burn", "iron"] });
    const evolved = resolveDrop(fixtureCatalog, ready, { dragId: "bomb", slotId: "burn", slotKind: "ball" });
    expect(evolved.kind).toBe("apply");
    if (evolved.kind === "apply") {
      expect(evolved.clearAsk).toBe(true);
      expect(evolved.result.applied).toBe(true);
      expect(evolved.result.state.held).toEqual(["bomb"]);
    }
    const same = resolveDrop(fixtureCatalog, ready, { dragId: "burn", slotId: "burn", slotKind: "ball" });
    expect(same.kind).toBe("ignore");
    const selfFuse = resolveDrop(fixtureCatalog, ready, { dragId: "fuse:a+b", slotId: "fuse:a+b", slotKind: "ball" });
    expect(selfFuse.kind).toBe("ignore");
    const reorder = resolveDrop(fixtureCatalog, ready, { dragId: "burn", slotId: "iron", slotKind: "ball" });
    expect(reorder.kind).toBe("apply");
    if (reorder.kind === "apply") {
      expect(reorder.clearAsk).toBe(true);
      expect(reorder.result.state.held).toEqual(["iron", "burn"]);
    }
    const free = baseRun({ held: ["bleed", "poison"] });
    const ask = resolveDrop(fixtureCatalog, free, { dragId: "bleed", slotId: "poison", slotKind: "ball" });
    expect(ask).toEqual({ kind: "confirm", first: "bleed", second: "poison" });
    const missed = resolveDrop(fixtureCatalog, baseRun({ held: ["iron"] }), { dragId: "burn", slotId: "iron", slotKind: "ball" });
    expect(missed.kind).toBe("apply");
    if (missed.kind === "apply") {
      expect(missed.result.applied).not.toBe(true);
      expect(missed.clearAsk).toBe(false);
    }
    const fused = resolveDrop(fixtureCatalog, ready, { dragId: "fuse:burn+iron", slotId: "burn", slotKind: "ball" });
    expect(fused.kind).toBe("apply");
    if (fused.kind === "apply") {
      expect(fused.clearAsk).toBe(false);
      expect(fused.result.state.held).toEqual(["burn", "iron"]);
      expect(fused.result.slotNote).toBe("A fused ball cannot fuse again.");
    }
  });

  test("run readings match the shelf, bench, slots, and free-fuse pairs", () => {
    expect(shelfReach(fixtureCatalog, [])).toBeNull();
    const reach = shelfReach(fixtureCatalog, ["burn"]);
    expect(reach?.has("burn")).toBe(true);
    expect(reach?.has("bomb")).toBe(true);
    expect(reach?.has("iron")).toBe(true);
    const steps = benchSteps(fixtureCatalog, "nuke");
    expect(steps[0]).not.toBe("nuke");
    expect(steps[steps.length - 1]).toBe("nuke");
    const cyclic: Catalog = {
      items: [
        { id: "a", name: "A", kind: "ball", tier: "evolved", description: "cycle", image: "images/a.png" },
        { id: "b", name: "B", kind: "ball", tier: "evolved", description: "cycle", image: "images/b.png" },
      ],
      recipes: [
        { id: "r-a", result: "a", kind: "ball", ingredients: ["b"] },
        { id: "r-b", result: "b", kind: "ball", ingredients: ["a"] },
      ],
      dropped: [],
    };
    expect(benchSteps(cyclic, "a")).toEqual(["b", "a"]);
    const summary = slotSummary(fixtureCatalog, ["bleed"], [], "ballbearer");
    expect(summary).toEqual({ ballCount: 1, ballCap: 10, passiveCount: 0, passiveCap: 0 });
    const pairs = freeFusePairs(fixtureCatalog, ["bleed", "poison", "burn"]);
    expect(pairs).toEqual([
      { a: "bleed", b: "poison" },
      { a: "poison", b: "burn" },
    ]);
  });

  test("analyze plans deep evolutions within slot limits", () => {
    const plan = analyze(fixtureCatalog, "nuke", ["burn"], [], "standard");
    expect(plan.ok).toBe(true);
    expect(plan.picks).toBe(2);
  });
});

describe("security & storage controls", () => {
  test("safeSrc allows valid local images and rejects traversal, queries, dotfiles, and schemes", () => {
    expect(safeSrc("images/bleed.png")).toBe("images/bleed.png");
    expect(safeSrc("characters/conduit.jpg")).toBe("characters/conduit.jpg");
    expect(safeSrc("images/voluptuous-egg-sac.png?v=2")).toBe("");
    expect(safeSrc("images/..")).toBe("");
    expect(safeSrc("images/../secret.png")).toBe("");
    expect(safeSrc("images/.env")).toBe("");
    expect(safeSrc("https://evil.test/x.png")).toBe("");
    expect(safeSrc("/images/bleed.png")).toBe("");
    expect(safeSrc("images\\bleed.png")).toBe("");
    expect(safeSrc("images/icon.svg")).toBe("");
  });

  test("redactUpdateError strips OS paths, URLs, and maps network/signature errors", () => {
    expect(redactUpdateError(new Error("failed to fetch https://secret@example.com/a?tok=1"))).toContain("internet connection");
    expect(redactUpdateError(new Error("minisign signature verify failed"))).toContain("signature");
    const pathErr = redactUpdateError(new Error("failed reading /var/private/secret/key"));
    expect(pathErr).not.toContain("/var/private");
  });

  test("storage quarantines corrupt JSON, strips prototype pollution, and survives QuotaExceededError", () => {
    const mem = new Map<string, string>();
    mem.set("pitbook-held", "{bad-json");
    mem.set("pitbook-fusions", '[{"__proto__":{"polluted":true},"a":"bleed","b":"burn"}]');
    const storage: StorageLike = {
      getItem: (k) => mem.get(k) ?? null,
      setItem: (k, v) => { mem.set(k, v); },
    };

    const loaded = loadPersistedState(storage, fixtureCatalog, fixtureChars);
    expect(loaded.held).toEqual([]);
    expect(mem.get("pitbook-held.corrupt")).toBe("{bad-json");
    expect(loaded.fusions).toHaveLength(1);
    expect("polluted" in Object.prototype).toBe(false);

    const throwingStorage: StorageLike = {
      getItem: () => { throw new Error("SecurityError"); },
      setItem: () => { throw new Error("QuotaExceededError"); },
    };
    expect(() => savePersistedState(throwingStorage, loaded)).not.toThrow();
    expect(loadPersistedState(throwingStorage, fixtureCatalog, fixtureChars).held).toEqual([]);
  });

  test("Matchmaker pairStatus, duoLoadout, duoStarterRecipes, applyDuoToRun dedup, and lowFx helpers", () => {
    const burnChar: Character = { id: "itchy-finger", name: "The Itchy Finger", ball: "Burn", ability: "", flavor: "", bans: ["tactician"] };
    const ironChar: Character = { id: "shieldbearer", name: "The Shieldbearer", ball: "Iron", ability: "", flavor: "" };
    const ironChar2: Character = { id: "tactician", name: "The Tactician", ball: "Iron", ability: "", flavor: "", bans: ["itchy-finger"] };
    const bearer: Character = { id: "ballbearer", name: "The Ballbearer", ball: "Iron", ability: "", flavor: "" };
    const hoary: Character = { id: "hoary-hoarder", name: "The Hoary Hoarder", ball: "", ability: "", flavor: "" };

    expect(pairStatus(burnChar, ironChar)).toBe("works");
    expect(pairStatus(burnChar, ironChar2)).toBe("refused");
    expect(duoLoadout(bearer, ironChar)).toBe("ballbearer");
    expect(duoLoadout(hoary, ironChar)).toBe("hoary");
    expect(duoLoadout(burnChar, ironChar)).toBe("standard");
    expect(duoStarterRecipes(fixtureCatalog, burnChar, ironChar).map((r) => r.result)).toEqual(["bomb"]);

    // Shared starter ball deduplication
    const dupRun = applyDuoToRun(fixtureCatalog, baseRun({ held: ["bleed"] }), ironChar, ironChar2);
    expect(dupRun.state.held).toEqual(["iron"]);
    expect(dupRun.state.fusedIds).toEqual([]);

    const mem = new Map<string, string>();
    const st: StorageLike = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => { mem.set(k, v); } };
    expect(readLowFx(st)).toBeNull();
    writeLowFx(st, true);
    expect(readLowFx(st)).toBe(true);
    writeLowFx(st, false);
    expect(readLowFx(st)).toBe(false);
  });
});
