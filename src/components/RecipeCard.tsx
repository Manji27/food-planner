import Link from "next/link";
import type { Recipe } from "@/lib/domain/types";
import { CUISINE_LABELS } from "@/lib/domain/types";
import { Card, MetaPill, cn } from "@/components/ui";

/** Émoji d'ambiance : d'abord la texture marquante, sinon la cuisine. */
export function dishEmoji(recipe: Recipe): string {
  // Textures très reconnaissables d'abord
  if (recipe.texture === "soupe") return "🍲";
  if (recipe.texture === "wrap") return "🌯";
  if (recipe.texture === "salade") return "🥗";
  if (recipe.texture === "bowl") return "🥗";

  const byCuisine: Record<string, string> = {
    indien: "🍛",
    italien: "🍝",
    thai: "🍜",
    asiatique: "🍜",
    japonais: "🍣",
    mexicain: "🌮",
    libanais: "🥙",
    mediterraneen: "🥙",
    brunch: "🥞",
    francais: "🍽️",
    maison: "🍲",
    salade: "🥗",
    bowl: "🥗",
  };
  if (recipe.types.length === 1 && recipe.types[0] === "petit-dejeuner")
    return "🥣";
  return byCuisine[recipe.cuisine] ?? "🍽️";
}

export function RecipeCard({
  recipe,
  href,
  onClick,
  selected,
  compact,
}: {
  recipe: Recipe;
  href?: string;
  onClick?: () => void;
  selected?: boolean;
  compact?: boolean;
}) {
  const inner = (
    <Card
      className={cn(
        "h-full p-4 text-left transition-shadow hover:shadow-[var(--shadow-lift)]",
        selected && "ring-2 ring-sage-500",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sand text-xl"
        >
          {dishEmoji(recipe)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-[family-name:var(--font-display)] text-[17px] leading-snug text-ink">
            {recipe.nom}
          </h3>
          {!compact && (
            <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft">
              {recipe.description}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <MetaPill>⏱ {recipe.tempsPrepMin} min</MetaPill>
            <MetaPill>{CUISINE_LABELS[recipe.cuisine]}</MetaPill>
          </div>
        </div>
      </div>
    </Card>
  );

  if (href) return <Link href={href}>{inner}</Link>;
  if (onClick)
    return (
      <button type="button" onClick={onClick} className="block w-full">
        {inner}
      </button>
    );
  return inner;
}
