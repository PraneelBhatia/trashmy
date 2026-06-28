import { SUPPORT_URL } from "@/lib/config";

interface SupportTipProps {
  className?: string;
  variant?: "homepage" | "report" | "compact";
}

export function SupportTip({ className = "", variant = "homepage" }: SupportTipProps) {
  if (!SUPPORT_URL) {
    return null;
  }

  const label = "contribute to it if you like it";

  if (variant === "compact") {
    return (
      <p className={`text-xs font-mono text-neutral-600 leading-relaxed ${className}`}>
        <a
          href={SUPPORT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="underline text-neutral-600 hover:text-black"
        >
          {label}
        </a>
      </p>
    );
  }

  const lead =
    variant === "report"
      ? "Free to use. If this report helped, "
      : "Free to use. ";

  return (
    <p className={`text-xs font-mono text-neutral-600 leading-relaxed ${className}`}>
      {lead}
      <a
        href={SUPPORT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="underline text-black hover:text-neutral-700"
      >
        {label}
      </a>
      !
    </p>
  );
}
