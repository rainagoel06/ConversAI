import clsx from "clsx";

export default function Logo({
  className,
  markOnly = false,
  variant = "dark",
}: {
  className?: string;
  markOnly?: boolean;
  variant?: "dark" | "light" | "plum";
}) {
  const iconColor =
    variant === "light"
      ? "text-white"
      : "text-[#3B2232]";

  const textColor =
    variant === "light"
      ? "text-white"
      : "text-charcoal";

  return (
    <span className={clsx("inline-flex items-center gap-2.5", className)}>
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={clsx("h-7 w-7 shrink-0 transition-transform hover:scale-105", iconColor)}
      >
        {/* 8-Point Compass Star / Sparkle Mark */}
        {/* Center circle */}
        <circle cx="12" cy="12" r="2.2" />
        {/* Cardinal Spikes */}
        <path d="M12 2L13.8 8.8L20.5 12L13.8 15.2L12 22L10.2 15.2L3.5 12L10.2 8.8Z" />
        {/* Diagonal Spikes */}
        <path d="M12 12L16.8 7.2L14.8 12L16.8 16.8L12 14.8L7.2 16.8L9.2 12L7.2 7.2Z" opacity="0.8" />
      </svg>
      {!markOnly && (
        <span className={clsx("font-display text-lg font-semibold tracking-tight", textColor)}>
          ConversAI
        </span>
      )}
    </span>
  );
}
