type CatalogKind = "ball" | "passive";
type CatalogTier = "base" | "evolved";

type CatalogItem = {
  id: string;
  name: string;
  kind: CatalogKind;
  tier: CatalogTier;
  dlc: boolean;
  description: string;
  image: string;
};

type RecipeIngredient = string | { any: string[] };

type Recipe = {
  id: string;
  result: string;
  kind: CatalogKind;
  dlc: boolean;
  ingredients: RecipeIngredient[];
};

type Catalog = {
  items: CatalogItem[];
  recipes: Recipe[];
  dropped: string[];
};

type CharacterSet = "base" | "risen";

type Character = {
  id: string;
  name: string;
  flavor: string;
  ability: string;
  ball: string;
  unlock: string;
  set: CharacterSet;
  portrait: string;
  allowsAllExcept?: string[];
  bans?: string[];
  neverPartner?: boolean;
  partnerOnlyByVote?: boolean;
};

type CharacterBook = {
  note: string;
  characters: Character[];
  guides: string[][];
};

interface Window {
  CATALOG: Catalog;
  CHARACTERS: CharacterBook;
}

type PitTextApi = {
  escapeHTML: (value: unknown) => string;
  safeSrc: (src: unknown) => string;
};

type PitStoreApi = {
  readJSON: (storage: { getItem: (key: string) => string | null }, key: string, fallback: unknown) => unknown;
  idList: (storage: { getItem: (key: string) => string | null }, key: string) => string[];
  rows: (storage: { getItem: (key: string) => string | null }, key: string) => unknown[];
};

type UpdateLines = {
  status: string;
  endpoint: string;
  reason: string;
};

type PitBookApi = {
  satisfied: (token: RecipeIngredient, held: Set<string>) => boolean;
  isReady: (ingredients: RecipeIngredient[], held: Set<string>) => boolean;
  slotCap: (loadout: string, kind: CatalogKind) => number;
  pairStatus: (primary: Character | undefined, second: Character | undefined) => string;
  mustEvolve: (recipes: Recipe[], a: string, b: string) => boolean;
};

declare var PitBook: PitBookApi;
declare var PitText: PitTextApi;
declare var PitStore: PitStoreApi;
declare function pitbookStatusText(code: unknown): string;
declare function pitbookUpdateReason(excerpt: unknown, detail?: unknown): string;
declare function pitbookDetailLines(statusCode: unknown, endpoint: unknown, excerpt: unknown, detail?: unknown): UpdateLines;
declare function pitbookReportIssueUrl(statusCode: unknown, endpoint: unknown, bodyExcerpt: unknown): string;
