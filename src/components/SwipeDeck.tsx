"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { Recipe } from "@/lib/domain/types";
import { CUISINE_LABELS } from "@/lib/domain/types";
import { dishEmoji } from "@/components/RecipeCard";
import { MetaPill, cn } from "@/components/ui";

/**
 * Deck à swiper façon Animal Crossing : une carte à la fois.
 * Swipe à droite / 💚 = j'aime (ajoute). Swipe à gauche / ✕ = passer.
 */
export function SwipeDeck({
  items,
  onDecision,
  onEmpty,
}: {
  items: Recipe[];
  onDecision: (recipe: Recipe, liked: boolean) => void;
  onEmpty?: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [dx, setDx] = useState(0);
  const [exiting, setExiting] = useState<null | "left" | "right">(null);
  const startX = useRef<number | null>(null);

  const current = items[index];
  const next = items[index + 1];

  const decide = (liked: boolean) => {
    if (!current || exiting) return;
    setExiting(liked ? "right" : "left");
    const dish = current;
    setTimeout(() => {
      onDecision(dish, liked);
      setIndex((i) => i + 1);
      setExiting(null);
      setDx(0);
      startX.current = null;
    }, 220);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("a,button")) return;
    startX.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (startX.current === null) return;
    setDx(e.clientX - startX.current);
  };
  const onPointerUp = () => {
    if (startX.current === null) return;
    if (dx > 110) decide(true);
    else if (dx < -110) decide(false);
    else setDx(0);
    startX.current = null;
  };

  if (!current) {
    return (
      <div className="rounded-[var(--radius-card)] border border-dashed border-line bg-card/60 p-8 text-center">
        <p className="text-3xl">🌿</p>
        <p className="mt-2 text-sm text-ink-soft">
          {onEmpty ?? "Tu as vu toutes les idées pour ce repas !"}
        </p>
      </div>
    );
  }

  const transform = exiting
    ? `translateX(${exiting === "right" ? 600 : -600}px) rotate(${exiting === "right" ? 18 : -18}deg)`
    : `translateX(${dx}px) rotate(${dx / 22}deg)`;
  const likeOpacity = Math.max(0, Math.min(1, dx / 110));
  const passOpacity = Math.max(0, Math.min(1, -dx / 110));

  return (
    <div className="select-none">
      <p className="mb-2 text-center text-xs text-ink-faint">
        {index + 1} / {items.length}
      </p>

      <div className="relative h-[230px]">
        {/* Carte suivante (aperçu derrière) */}
        {next && (
          <DeckCard
            recipe={next}
            className="absolute inset-0 scale-95 opacity-60"
          />
        )}
        {/* Carte du dessus (glissable) */}
        <div
          className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
          style={{
            transform,
            transition: startX.current !== null ? "none" : "transform .25s ease",
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <DeckCard recipe={current}>
            <span
              className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1 rounded-full border-2 border-clay-500 px-3 py-1 text-sm font-extrabold uppercase text-clay-600"
              style={{ opacity: likeOpacity, transform: "rotate(-12deg)" }}
            >
              J&apos;aime
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icons/heart.png" alt="" aria-hidden className="h-4 w-4" />
            </span>
            <span
              className="pointer-events-none absolute right-4 top-4 rounded-full border-2 border-clay-500 px-3 py-1 text-sm font-extrabold uppercase text-clay-600"
              style={{ opacity: passOpacity, transform: "rotate(12deg)" }}
            >
              Passer
            </span>
          </DeckCard>
        </div>
      </div>

      {/* Boutons */}
      <div className="mt-3 flex items-center justify-center gap-6">
        <button
          type="button"
          aria-label="Passer"
          onClick={() => decide(false)}
          className="bouncy flex h-14 w-14 items-center justify-center rounded-full border border-line bg-card text-xl shadow-[var(--shadow-soft)]"
        >
          ✕
        </button>
        <button
          type="button"
          aria-label="J'aime"
          onClick={() => decide(true)}
          className="bouncy flex h-16 w-16 items-center justify-center rounded-full bg-card shadow-[var(--shadow-lift)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/heart.png" alt="" aria-hidden className="h-9 w-9" />
        </button>
      </div>
    </div>
  );
}

function DeckCard({
  recipe,
  className,
  children,
}: {
  recipe: Recipe;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-line bg-card p-6 text-center shadow-[var(--shadow-soft)]",
        className,
      )}
    >
      {children}
      <span
        aria-hidden
        className="flex h-24 w-24 items-center justify-center rounded-3xl bg-sand text-5xl"
      >
        {dishEmoji(recipe)}
      </span>
      <h3 className="font-[family-name:var(--font-display)] text-xl font-extrabold leading-tight text-ink">
        {recipe.nom}
      </h3>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <MetaPill>⏱ {recipe.tempsPrepMin} min</MetaPill>
        <MetaPill>{CUISINE_LABELS[recipe.cuisine]}</MetaPill>
      </div>
      <Link
        href={`/recettes/${recipe.id}`}
        className="text-xs font-medium text-sage-700 hover:underline"
      >
        Voir le plat →
      </Link>
    </div>
  );
}
