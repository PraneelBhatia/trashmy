import { personaIconSrc, resolvePersonaIconKey } from "@/lib/persona-icon";

interface PersonaAvatarProps {
  id?: string | null;
  name?: string | null;
  category?: string | null;
  size?: number;
  className?: string;
}

export function PersonaAvatar({
  id,
  name,
  category,
  size = 32,
  className = "",
}: PersonaAvatarProps) {
  const key = resolvePersonaIconKey(id, name, category);
  const label = name?.trim() || category || "Persona";
  const iconSize = Math.max(16, size - 10);

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border border-black bg-white ${className}`}
      style={{ width: size, height: size }}
      title={label}
      aria-label={label}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={personaIconSrc(key)}
        alt=""
        width={iconSize}
        height={iconSize}
        className="object-contain"
        aria-hidden="true"
      />
    </span>
  );
}
