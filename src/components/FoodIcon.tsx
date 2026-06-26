import type { IngredientCategory, MealType } from "@/lib/domain/types";

/* Icônes illustrées (style ACNH/NookPhone) pour les catégories et les repas.
   Fichiers dans public/icons/. */

const CAT_ICON: Record<IngredientCategory, string> = {
  glucide: "/icons/glucide.png",
  proteine: "/icons/proteine.png",
  legume: "/icons/legume.png",
  lipide: "/icons/lipide.png",
  plaisir: "/icons/plaisir.png",
};

const MEAL_ICON: Record<MealType, string> = {
  "petit-dejeuner": "/icons/petit-dejeuner.png",
  dejeuner: "/icons/dejeuner.png",
  diner: "/icons/diner.png",
};

export function CategoryIcon({
  categorie,
  size = 28,
  className,
}: {
  categorie: IngredientCategory;
  size?: number;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={CAT_ICON[categorie]}
      alt=""
      aria-hidden
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size, objectFit: "contain" }}
    />
  );
}

export function MealIcon({
  type,
  size = 24,
  className,
}: {
  type: MealType;
  size?: number;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={MEAL_ICON[type]}
      alt=""
      aria-hidden
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size, objectFit: "contain" }}
    />
  );
}
