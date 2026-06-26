import { INGREDIENT_BY_ID } from "@/lib/content/ingredients";
import { RECIPE_BY_ID } from "@/lib/content/recipes";
import { CURATED, CURATED_BY_ID } from "@/lib/content/curated";
import { TEMPLATES, type Slot, type Template } from "@/lib/content/templates";
import type {
  IngredientCategory,
  Recipe,
  UserPreferences,
} from "@/lib/domain/types";

/* ============================================================
   Génère de VRAIES recettes (noms réalistes, styles de cuisson,
   étapes) à partir des modèles (templates.ts) remplis avec les
   aliments choisis — STRICT : uniquement ses aliments.
   + discoverDishes() : des classiques pour découvrir / changer.
   ============================================================ */

const TEMPLATE_BY_ID: Record<string, Template> = Object.fromEntries(
  TEMPLATES.map((t) => [t.id, t]),
);

const SLOT_CATEGORY: Record<Slot, IngredientCategory> = {
  p: "proteine",
  g: "glucide",
  l: "legume",
  f: "lipide",
};

function nom(id: string): string {
  return INGREDIENT_BY_ID[id]?.nom ?? id;
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const SLOTS: Slot[] = ["p", "g", "l", "f"];

function referenced(text: string): Slot[] {
  return SLOTS.filter((s) => text.includes(`{${s}}`));
}

function fill(text: string, map: Partial<Record<Slot, string>>): string {
  let out = text;
  for (const s of SLOTS) {
    if (map[s]) out = out.replaceAll(`{${s}}`, nom(map[s]!).toLowerCase());
  }
  return out;
}

function cartesian(lists: string[][]): string[][] {
  return lists.reduce<string[][]>(
    (acc, list) => acc.flatMap((row) => list.map((v) => [...row, v])),
    [[]],
  );
}

/** Construit une recette concrète à partir d'un modèle + ingrédients choisis. */
export function makeFromTemplate(
  t: Template,
  map: Partial<Record<Slot, string>>,
): Recipe {
  const ids = SLOTS.filter((s) => map[s]).map((s) => map[s]!);
  const uniqueIds = [...new Set(ids)];
  // étapes : on retire les lignes qui citent un slot absent
  const steps = t.steps
    .filter((line) => referenced(line).every((s) => map[s]))
    .map((line) => cap(fill(line, map)));
  const idStr = SLOTS.filter((s) => map[s])
    .map((s) => `${s}~${map[s]}`)
    .join("_");
  return {
    id: `t__${t.id}__${idStr}`,
    nom: cap(fill(t.nom, map)),
    description: "Une recette construite avec tes aliments préférés.",
    types: t.types,
    cuisine: t.cuisine,
    texture: t.texture,
    tempsPrepMin: t.tempsPrepMin,
    difficulte: t.difficulte,
    satiete: t.satiete,
    ingredients: uniqueIds.map((id) => ({ ingredientId: id })),
    tags: t.tags,
    steps,
    messagePedago: t.pedago,
  };
}

function candidates(t: Template, s: Slot, aimes: string[]): string[] {
  const allowed = t.slots[s];
  if (!allowed) return [];
  const list =
    allowed === "*"
      ? Object.values(INGREDIENT_BY_ID)
          .filter((i) => i.categorie === SLOT_CATEGORY[s])
          .map((i) => i.id)
      : allowed;
  return list.filter((id) => aimes.includes(id));
}

const MAX_PER_TEMPLATE = 14;

function genFromTemplate(t: Template, aimes: string[]): Recipe[] {
  const cand: Partial<Record<Slot, string[]>> = {};
  for (const s of SLOTS) if (t.slots[s]) cand[s] = candidates(t, s, aimes);

  // slots à remplir obligatoirement = requis + ceux cités dans le nom
  const must = [...new Set([...t.required, ...referenced(t.nom)])].filter(
    (s) => t.slots[s],
  ) as Slot[];
  if (must.some((s) => !(cand[s] && cand[s]!.length))) return [];

  const combos = cartesian(must.map((s) => cand[s]!)).slice(0, MAX_PER_TEMPLATE);
  const out: Recipe[] = [];
  const seen = new Set<string>();
  combos.forEach((vals, i) => {
    const map: Partial<Record<Slot, string>> = {};
    must.forEach((s, k) => (map[s] = vals[k]));
    // garnitures optionnelles : ajoutées si dispo (rotation pour varier)
    for (const s of SLOTS) {
      if (t.slots[s] && !must.includes(s) && cand[s] && cand[s]!.length) {
        map[s] = cand[s]![i % cand[s]!.length];
      }
    }
    const dish = makeFromTemplate(t, map);
    if (!seen.has(dish.id)) {
      seen.add(dish.id);
      out.push(dish);
    }
  });
  return out;
}

/** Tous les plats personnalisés (modèles × aliments choisis). */
export function generateDishes(prefs: UserPreferences): Recipe[] {
  const aimes = prefs.aimes;
  const all: Recipe[] = [];
  const seenName = new Set<string>(); // évite les doublons visuels (même nom)
  for (const t of TEMPLATES) {
    for (const d of genFromTemplate(t, aimes)) {
      if (!seenName.has(d.nom)) {
        seenName.add(d.nom);
        all.push(d);
      }
    }
  }
  return all;
}

/**
 * Recettes « à découvrir » : des classiques qui sortent un peu des
 * préférences (contiennent au moins un aliment non choisi, ou une cuisine
 * non sélectionnée) — pour changer / découvrir.
 */
export function discoverDishes(prefs: UserPreferences): Recipe[] {
  const aimes = new Set(prefs.aimes);
  if (aimes.size === 0) return CURATED;
  return CURATED.filter((r) =>
    r.ingredients.some((i) => !aimes.has(i.ingredientId)),
  );
}

/** Reconstruit une recette depuis son id (modèle, curée, ou ancienne). */
export function getDish(id: string): Recipe | undefined {
  if (id.startsWith("t__")) {
    const rest = id.slice(3); // "templateId__p~poulet_g~riz"
    const sep = rest.indexOf("__");
    if (sep < 0) return undefined;
    const t = TEMPLATE_BY_ID[rest.slice(0, sep)];
    if (!t) return undefined;
    const map: Partial<Record<Slot, string>> = {};
    for (const part of rest.slice(sep + 2).split("_")) {
      const [k, v] = part.split("~");
      if (k && v) map[k as Slot] = v;
    }
    return makeFromTemplate(t, map);
  }
  if (id.startsWith("c-")) return CURATED_BY_ID[id];
  return RECIPE_BY_ID[id];
}
