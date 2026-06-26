import { cn } from "@/components/ui";

/** La bulle de dialogue « Marie » (forme SVG ACNH, étiquette-nom, flèche). */
export function MarieBubble({
  text,
  show = true,
  done = false,
  inline = false,
  onClick,
  className,
}: {
  text: string;
  show?: boolean;
  done?: boolean;
  inline?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "dialogue",
        inline && "dlg-inline",
        show && "show",
        done && "done",
        className,
      )}
      role="status"
      aria-live="polite"
      onClick={onClick}
    >
      <svg
        className="dlg-bg"
        viewBox="0 0 600 220"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M16 110C16 42 56 19 120 17C181 15 214 31 300 29C392 27 421 11 483 15C548 19 584 45 584 110C584 178 548 201 483 205C421 209 392 190 300 192C214 194 181 211 120 207C56 203 16 178 16 110Z" />
      </svg>
      <span className="dlg-name">Marie</span>
      <p className="dlg-text">{text}</p>
    </div>
  );
}
