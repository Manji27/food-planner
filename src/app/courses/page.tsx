"use client";

import { useMemo } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Card, LinkButton, cn } from "@/components/ui";
import { useStore } from "@/lib/store";
import { INGREDIENT_BY_ID } from "@/lib/content/ingredients";
import { CategoryIcon } from "@/components/FoodIcon";
import { buildShoppingList } from "@/lib/engine/shopping";

export default function CoursesPage() {
  const { ready, plan, shoppingChecked, toggleShopping } = useStore();

  const groups = useMemo(
    () => (plan ? buildShoppingList(plan, shoppingChecked) : []),
    [plan, shoppingChecked],
  );

  const totals = useMemo(() => {
    let all = 0;
    let done = 0;
    for (const g of groups)
      for (const it of g.items) {
        all++;
        if (it.coche) done++;
      }
    return { all, done };
  }, [groups]);

  if (!ready) return <AppShell>{null}</AppShell>;

  if (!plan || groups.length === 0) {
    return (
      <AppShell>
        <PageHeader
          title="Liste de courses"
          subtitle="Elle se construit toute seule à partir de ta semaine."
        />
        <div className="mt-6 flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/cart.png"
            alt=""
            aria-hidden
            className="h-32 w-32 drop-shadow-[0_4px_6px_rgba(107,86,64,0.15)]"
          />
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl text-ink">
            Ta liste est encore vide
          </h2>
          <p className="mt-1 max-w-xs text-sm leading-relaxed text-ink-soft">
            Compose d&apos;abord ta semaine, et tous les ingrédients
            apparaîtront ici, rangés par rayon.
          </p>
          <LinkButton href="/semaine" className="mt-5">
            Aller à ma semaine
          </LinkButton>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader
        title="Liste de courses"
        subtitle={`${totals.done}/${totals.all} cochés — rangés par rayon.`}
      />

      <div className="space-y-5">
        {groups.map((group) => (
          <Card key={group.categorie} className="overflow-hidden p-0">
            <div className="flex items-center gap-2 border-b border-line bg-sand/50 px-4 py-2.5">
              <CategoryIcon categorie={group.categorie} size={26} />
              <h2 className="text-sm font-semibold text-ink">{group.label}</h2>
            </div>
            <ul>
              {group.items.map((item) => {
                const ing = INGREDIENT_BY_ID[item.ingredientId];
                return (
                  <li key={item.ingredientId}>
                    <button
                      type="button"
                      onClick={() => toggleShopping(item.ingredientId)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-sand/40"
                    >
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] transition-colors",
                          item.coche
                            ? "border-sage-500 bg-sage-500 text-white"
                            : "border-line bg-card",
                        )}
                      >
                        {item.coche ? "✓" : ""}
                      </span>
                      <span aria-hidden>{ing?.emoji}</span>
                      <span
                        className={cn(
                          "flex-1 text-sm",
                          item.coche
                            ? "text-ink-faint line-through"
                            : "text-ink",
                        )}
                      >
                        {item.nom}
                      </span>
                      {item.occurrences > 1 && (
                        <span className="text-xs text-ink-faint">
                          ×{item.occurrences}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>

      <p className="mt-6 px-1 text-xs leading-relaxed text-ink-faint">
        Astuce anti-gaspillage : coche au fur et à mesure ce que tu as déjà à
        la maison, tu n&apos;achèteras que le nécessaire. 🌿
      </p>
    </AppShell>
  );
}
