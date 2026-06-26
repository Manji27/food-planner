import Link from "next/link";
import type { Niveau } from "@/lib/domain/types";

type DivProps = React.HTMLAttributes<HTMLDivElement>;

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

export function Card({ className, ...props }: DivProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] bg-card border border-line shadow-[var(--shadow-soft)]",
        className,
      )}
      {...props}
    />
  );
}

export function SectionTitle({
  children,
  hint,
}: {
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="mb-3">
      <h2 className="font-[family-name:var(--font-display)] text-xl text-ink">
        {children}
      </h2>
      {hint && <p className="mt-1 text-sm text-ink-soft">{hint}</p>}
    </div>
  );
}

type ButtonVariant = "primary" | "soft" | "ghost" | "outline";

const buttonStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-sage-500 text-white hover:bg-sage-600 shadow-[0_3px_0_rgba(12,92,66,0.35)] active:translate-y-[2px] active:shadow-[0_1px_0_rgba(12,92,66,0.35)]",
  soft: "bg-sage-50 text-sage-700 hover:bg-sage-100",
  ghost: "text-ink-soft hover:text-ink hover:bg-sand",
  outline: "border border-line text-ink hover:bg-sand",
};

export function Button({
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
}) {
  return (
    <button
      className={cn(
        "bouncy inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition-colors disabled:opacity-50 disabled:pointer-events-none",
        buttonStyles[variant],
        className,
      )}
      {...props}
    />
  );
}

export function LinkButton({
  variant = "primary",
  className,
  href,
  children,
}: {
  variant?: ButtonVariant;
  className?: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-colors",
        buttonStyles[variant],
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function Chip({
  selected,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium border transition-colors",
        selected
          ? "bg-sage-500 text-white border-sage-500 shadow-[var(--shadow-soft)]"
          : "bg-card text-ink-soft border-line hover:border-sage-300 hover:text-ink",
        className,
      )}
      {...props}
    />
  );
}

const satieteLabels: Record<Niveau, string> = {
  1: "Léger",
  2: "Équilibré",
  3: "Bien calant",
};

/** Satiété en mots, jamais en couleur d'alerte. */
export function SatieteBadge({ niveau }: { niveau: Niveau }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
      <span aria-hidden className="text-sage-500">
        {niveau === 1 ? "○" : niveau === 2 ? "◑" : "●"}
      </span>
      {satieteLabels[niveau]}
    </span>
  );
}

export function MetaPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-sand px-2.5 py-1 text-xs text-ink-soft">
      {children}
    </span>
  );
}

/** Encart doux et pédagogique — jamais rouge, jamais une "alerte". */
export function GentleNote({
  ton = "rassurant",
  title,
  children,
}: {
  ton?: "rassurant" | "encourageant" | "attention-douce";
  title?: string;
  children: React.ReactNode;
}) {
  const styles = {
    rassurant: "bg-sage-50 border-sage-100",
    encourageant: "bg-honey-100 border-honey-300/50",
    "attention-douce": "bg-clay-100 border-clay-300/40",
  }[ton];
  return (
    <div className={cn("rounded-2xl border p-4", styles)}>
      {title && (
        <p className="font-[family-name:var(--font-display)] text-base text-ink">
          {title}
        </p>
      )}
      <div className="mt-1 text-sm leading-relaxed text-ink-soft">
        {children}
      </div>
    </div>
  );
}
