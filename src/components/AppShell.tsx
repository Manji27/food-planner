"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui";
import { MarieMascot } from "@/components/MarieMascot";

const NAV: {
  href: string;
  label: string;
  img?: string;
  icon?: string;
}[] = [
  { href: "/", label: "Accueil", img: "/icons/nav-accueil.png" },
  { href: "/recettes", label: "Recettes", img: "/icons/nav-recettes.png" },
  { href: "/courses", label: "Courses", img: "/icons/nav-courses.png" },
  { href: "/profil", label: "Profil", img: "/icons/nav-profil.png" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col">
      <main className="flex-1 px-5 pb-28 pt-6">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-stretch justify-center gap-5 px-2 py-2 sm:gap-8">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex w-16 flex-col items-center gap-1 rounded-2xl px-1 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "text-sage-700"
                    : "text-ink-faint hover:text-ink-soft",
                )}
              >
                {item.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.img}
                    alt=""
                    aria-hidden
                    className={cn(
                      "h-10 w-10 object-contain transition-transform",
                      active ? "scale-110" : "opacity-90",
                    )}
                  />
                ) : (
                  <span
                    aria-hidden
                    className={cn(
                      "text-lg leading-none transition-transform",
                      active && "scale-110",
                    )}
                  >
                    {item.icon}
                  </span>
                )}
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  back,
  mascot = true,
}: {
  title: string;
  subtitle?: string;
  back?: string;
  mascot?: boolean;
}) {
  return (
    <header className="mb-6">
      {back && (
        <Link
          href={back}
          className="mb-3 inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink"
        >
          ← Retour
        </Link>
      )}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold leading-tight text-ink">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
              {subtitle}
            </p>
          )}
        </div>
        {mascot && <MarieMascot size={38} className="-mt-1" />}
      </div>
    </header>
  );
}
