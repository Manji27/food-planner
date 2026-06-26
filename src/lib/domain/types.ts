/* ============================================================
   Mon assiette — modèle de données
   Conçu pour passer plus tard de localStorage à Supabase :
   chaque entité persistée a un id et un updatedAt.
   ============================================================ */

export type IngredientCategory =
  | "glucide"
  | "proteine"
  | "legume"
  | "lipide"
  | "plaisir";

export const CATEGORY_LABELS: Record<IngredientCategory, string> = {
  glucide: "Glucides",
  proteine: "Protéines",
  legume: "Légumes & fruits",
  lipide: "Lipides & gourmandises",
  plaisir: "Petits plaisirs",
};

export const CATEGORY_HINTS: Record<IngredientCategory, string> = {
  glucide: "L'énergie du repas. Ils aident à tenir et à éviter les fringales.",
  proteine: "Pour bien caler et garder de la force au quotidien.",
  legume: "Couleurs, fibres et fraîcheur dans l'assiette.",
  lipide: "Le goût et la satiété — sans eux, on a souvent faim plus vite.",
  plaisir: "Parce qu'un repas qui fait plaisir, ça compte aussi.",
};

export type MealType = "petit-dejeuner" | "dejeuner" | "diner";

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  "petit-dejeuner": "Petit-déjeuner",
  dejeuner: "Déjeuner",
  diner: "Dîner",
};

export const MEAL_TYPE_ORDER: MealType[] = [
  "petit-dejeuner",
  "dejeuner",
  "diner",
];

export type Cuisine =
  | "maison"
  | "francais"
  | "italien"
  | "mediterraneen"
  | "asiatique"
  | "japonais"
  | "thai"
  | "libanais"
  | "mexicain"
  | "indien"
  | "bowl"
  | "salade"
  | "brunch";

export const CUISINE_LABELS: Record<Cuisine, string> = {
  maison: "Cuisine maison",
  francais: "Français",
  italien: "Italien",
  mediterraneen: "Méditerranéen",
  asiatique: "Asiatique",
  japonais: "Japonais",
  thai: "Thaï",
  libanais: "Libanais",
  mexicain: "Mexicain",
  indien: "Indien",
  bowl: "Bowls",
  salade: "Salades",
  brunch: "Brunch",
};

export type Texture =
  | "chaud"
  | "froid"
  | "bowl"
  | "wrap"
  | "assiette"
  | "soupe"
  | "mijote"
  | "salade";

/** Niveaux exprimés en mots dans l'UI, jamais en rouge/vert. */
export type Niveau = 1 | 2 | 3;

export interface Ingredient {
  id: string;
  nom: string;
  categorie: IngredientCategory;
  /** Émoji décoratif, pour la chaleur visuelle. */
  emoji?: string;
  /** true = aliment courant, proposé d'office à l'onboarding. */
  courant?: boolean;
}

export interface RecipeIngredient {
  ingredientId: string;
  /** Quantité libre lisible, ex "2 poignées", "120 g". */
  quantite?: string;
}

export interface Recipe {
  id: string;
  nom: string;
  description: string;
  /** Créneaux où la recette a du sens. */
  types: MealType[];
  cuisine: Cuisine;
  texture: Texture;
  tempsPrepMin: number;
  difficulte: Niveau;
  /** 1 = léger, 3 = très rassasiant. Affiché en mots. */
  satiete: Niveau;
  ingredients: RecipeIngredient[];
  tags: string[];
  /** Étapes de préparation (courtes). */
  steps?: string[];
  /** Message pédagogique court et rassurant. */
  messagePedago?: string;
  variantes?: {
    plusLeger?: string;
    plusRassasiant?: string;
    plusGourmand?: string;
  };
}

export interface UserPreferences {
  /** Ingrédients aimés, par id (toutes catégories confondues). */
  aimes: string[];
  /** Ingrédients à éviter. */
  nonAimes: string[];
  cuisinesPreferees: Cuisine[];
  tempsCuisinePref: 5 | 15 | 30 | "batch";
  /** Créneaux à planifier (par défaut les 3). */
  repasAPlanifier: MealType[];
  onboardingFait: boolean;
  updatedAt: string;
}

/** Une case du planning (un créneau d'un jour). */
export interface PlannedMeal {
  recipeId: string;
  verrouille?: boolean;
}

export interface PlanDay {
  /** Date ISO du jour, ex "2026-06-29". */
  date: string;
  repas: Partial<Record<MealType, PlannedMeal>>;
}

export interface WeeklyPlan {
  id: string;
  /** Identifiant ISO de semaine, ex "2026-W27". */
  semaine: string;
  jours: PlanDay[];
  updatedAt: string;
}

export interface MealFeedback {
  recipeId: string;
  date: string;
  aime?: boolean;
  satiete?: "cale" | "encore-faim";
  energie?: boolean;
  facile?: boolean;
  refaire?: boolean;
  updatedAt: string;
}

export interface ShoppingItem {
  ingredientId: string;
  nom: string;
  categorie: IngredientCategory;
  /** Nombre de recettes qui l'utilisent dans la semaine. */
  occurrences: number;
  coche: boolean;
}

/** Constat doux sur l'équilibre d'une semaine — jamais une "erreur". */
export interface WeekInsight {
  ton: "rassurant" | "encourageant" | "attention-douce";
  titre: string;
  message: string;
  suggestions?: { label: string; action: WeekSuggestionAction }[];
}

export type WeekSuggestionAction =
  | "ajouter-feculent"
  | "ajouter-collation"
  | "ajouter-proteine"
  | "ajouter-plaisir"
  | "plus-de-variete";
