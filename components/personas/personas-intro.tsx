import { PERSONAS_INTRO } from "@/lib/persona-copy";

interface PersonasIntroProps {
  className?: string;
  compact?: boolean;
}

export function PersonasIntro({ className = "", compact = false }: PersonasIntroProps) {
  if (compact) {
    return (
      <p className={`text-xs text-neutral-600 leading-relaxed ${className}`}>{PERSONAS_INTRO}</p>
    );
  }

  return (
    <div className={`border border-neutral-300 px-4 py-3 ${className}`}>
      <p className="text-xs font-mono uppercase tracking-wide text-neutral-500 mb-2">What are personas?</p>
      <p className="text-sm text-neutral-700 leading-relaxed">{PERSONAS_INTRO}</p>
    </div>
  );
}
