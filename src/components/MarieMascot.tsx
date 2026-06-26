"use client";

import { useMarie } from "@/lib/marie/MarieProvider";
import { MARIE_TAPS, pick } from "@/lib/marie/messages";
import { cn } from "@/components/ui";

let tapCount = 0;

/** Marie, la mascotte : on tape dessus → elle dit un petit mot doux. */
export function MarieMascot({
  className,
  size = 92,
}: {
  className?: string;
  size?: number;
}) {
  const { say, playUi } = useMarie();

  const onTap = () => {
    playUi("selector");
    say(pick(MARIE_TAPS, tapCount++));
  };

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Parler à Marie"
      className={cn("bouncy block shrink-0", className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/marie/marie.webp"
        alt="Marie, ta compagne de repas"
        style={{ height: size * 1.55, width: "auto" }}
        className="drop-shadow-[0_3px_4px_rgba(107,86,64,0.22)]"
      />
    </button>
  );
}
