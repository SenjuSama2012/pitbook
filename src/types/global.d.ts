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
