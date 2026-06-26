import type { Ingredient, IngredientCategory } from "@/lib/domain/types";

/* Aliments connus, regroupés par catégorie.
   `courant: true` = proposé d'office dans l'onboarding. */

export const INGREDIENTS: Ingredient[] = [
  // ---------- Glucides ----------
  { id: "pates", nom: "Pâtes", categorie: "glucide", emoji: "🍝", courant: true },
  { id: "riz", nom: "Riz", categorie: "glucide", emoji: "🍚", courant: true },
  { id: "pdt", nom: "Pommes de terre", categorie: "glucide", emoji: "🥔", courant: true },
  { id: "patate-douce", nom: "Patate douce", categorie: "glucide", emoji: "🍠", courant: true },
  { id: "pain", nom: "Pain", categorie: "glucide", emoji: "🍞", courant: true },
  { id: "wrap", nom: "Wrap / tortilla", categorie: "glucide", emoji: "🌯", courant: true },
  { id: "semoule", nom: "Semoule", categorie: "glucide", emoji: "🌾", courant: true },
  { id: "quinoa", nom: "Quinoa", categorie: "glucide", emoji: "🌾", courant: true },
  { id: "avoine", nom: "Flocons d'avoine", categorie: "glucide", emoji: "🥣", courant: true },
  { id: "nouilles", nom: "Nouilles", categorie: "glucide", emoji: "🍜", courant: true },
  { id: "gnocchis", nom: "Gnocchis", categorie: "glucide", emoji: "🥟" },
  { id: "boulgour", nom: "Boulgour", categorie: "glucide", emoji: "🌾" },
  { id: "lentilles", nom: "Lentilles", categorie: "glucide", emoji: "🫘", courant: true },
  { id: "pois-chiches", nom: "Pois chiches", categorie: "glucide", emoji: "🫛", courant: true },

  // ---------- Protéines ----------
  { id: "poulet", nom: "Poulet", categorie: "proteine", emoji: "🍗", courant: true },
  { id: "dinde", nom: "Dinde", categorie: "proteine", emoji: "🦃", courant: true },
  { id: "boeuf", nom: "Steak / bœuf", categorie: "proteine", emoji: "🥩", courant: true },
  { id: "thon", nom: "Thon", categorie: "proteine", emoji: "🐟", courant: true },
  { id: "saumon", nom: "Saumon", categorie: "proteine", emoji: "🍣", courant: true },
  { id: "oeufs", nom: "Œufs", categorie: "proteine", emoji: "🥚", courant: true },
  { id: "tofu", nom: "Tofu", categorie: "proteine", emoji: "🧈", courant: true },
  { id: "tempeh", nom: "Tempeh", categorie: "proteine", emoji: "🟫" },
  { id: "haricots-rouges", nom: "Haricots rouges", categorie: "proteine", emoji: "🫘" },
  { id: "crevettes", nom: "Crevettes", categorie: "proteine", emoji: "🦐" },
  { id: "jambon", nom: "Jambon", categorie: "proteine", emoji: "🍖", courant: true },

  // ---------- Légumes & fruits ----------
  { id: "salade", nom: "Salade verte", categorie: "legume", emoji: "🥬", courant: true },
  { id: "tomates", nom: "Tomates", categorie: "legume", emoji: "🍅", courant: true },
  { id: "courgettes", nom: "Courgettes", categorie: "legume", emoji: "🥒", courant: true },
  { id: "brocolis", nom: "Brocolis", categorie: "legume", emoji: "🥦", courant: true },
  { id: "carottes", nom: "Carottes", categorie: "legume", emoji: "🥕", courant: true },
  { id: "haricots-verts", nom: "Haricots verts", categorie: "legume", emoji: "🫛" },
  { id: "poivrons", nom: "Poivrons", categorie: "legume", emoji: "🫑", courant: true },
  { id: "champignons", nom: "Champignons", categorie: "legume", emoji: "🍄" },
  { id: "epinards", nom: "Épinards", categorie: "legume", emoji: "🥬" },
  { id: "concombre", nom: "Concombre", categorie: "legume", emoji: "🥒", courant: true },
  { id: "oignon", nom: "Oignon", categorie: "legume", emoji: "🧅" },
  { id: "banane", nom: "Banane", categorie: "legume", emoji: "🍌", courant: true },
  { id: "pomme", nom: "Pomme", categorie: "legume", emoji: "🍎", courant: true },
  { id: "fruits-rouges", nom: "Fruits rouges", categorie: "legume", emoji: "🍓", courant: true },

  // ---------- Lipides & gourmandises ----------
  { id: "huile-olive", nom: "Huile d'olive", categorie: "lipide", emoji: "🫒", courant: true },
  { id: "avocat", nom: "Avocat", categorie: "lipide", emoji: "🥑", courant: true },
  { id: "fromage", nom: "Fromage", categorie: "lipide", emoji: "🧀", courant: true },
  { id: "parmesan", nom: "Parmesan", categorie: "lipide", emoji: "🧀" },
  { id: "feta", nom: "Feta", categorie: "lipide", emoji: "🧀" },
  { id: "noix", nom: "Noix", categorie: "lipide", emoji: "🌰" },
  { id: "graines", nom: "Graines", categorie: "lipide", emoji: "🌻" },
  { id: "cacahuetes", nom: "Cacahuètes / beurre de cacahuète", categorie: "lipide", emoji: "🥜", courant: true },
  { id: "creme", nom: "Crème légère", categorie: "lipide", emoji: "🥛" },
  { id: "skyr", nom: "Skyr / fromage blanc", categorie: "lipide", emoji: "🥛", courant: true },
  { id: "yaourt", nom: "Yaourt", categorie: "lipide", emoji: "🥛", courant: true },

  // ---------- Petits plaisirs ----------
  { id: "chocolat", nom: "Chocolat", categorie: "plaisir", emoji: "🍫", courant: true },
  { id: "miel", nom: "Miel", categorie: "plaisir", emoji: "🍯" },
  { id: "sauce-soja", nom: "Sauce soja", categorie: "plaisir", emoji: "🥢" },
  { id: "pesto", nom: "Pesto", categorie: "plaisir", emoji: "🌿" },
  { id: "houmous", nom: "Houmous", categorie: "plaisir", emoji: "🥣" },
];

export const INGREDIENT_BY_ID: Record<string, Ingredient> = Object.fromEntries(
  INGREDIENTS.map((i) => [i.id, i]),
);

export function ingredientsByCategory(
  categorie: IngredientCategory,
): Ingredient[] {
  return INGREDIENTS.filter((i) => i.categorie === categorie);
}

export function ingredientNom(id: string): string {
  return INGREDIENT_BY_ID[id]?.nom ?? id;
}
