export default function LeafStem({ className = "h-20 w-16 text-[#CBA4AA]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 140"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Central curving stem */}
      <path d="M20 135 C35 110, 45 70, 75 10" />

      {/* Leaf 1 (bottom left) */}
      <path d="M28 118 C15 110, 8 95, 20 90 C32 95, 28 110, 28 118 Z" fill="none" />
      <path d="M28 118 C22 104, 20 95, 20 90" />

      {/* Leaf 2 (mid-bottom right) */}
      <path d="M38 100 C55 95, 62 80, 50 72 C38 78, 38 92, 38 100 Z" fill="none" />
      <path d="M38 100 C46 88, 48 80, 50 72" />

      {/* Leaf 3 (middle left) */}
      <path d="M47 80 C32 72, 22 55, 36 48 C48 55, 47 70, 47 80 Z" fill="none" />
      <path d="M47 80 C38 66, 36 56, 36 48" />

      {/* Leaf 4 (upper right) */}
      <path d="M58 58 C75 50, 82 35, 70 28 C58 35, 58 48, 58 58 Z" fill="none" />
      <path d="M58 58 C65 44, 68 35, 70 28" />

      {/* Leaf 5 (top tip) */}
      <path d="M70 24 C62 10, 72 2, 78 10 C76 18, 72 22, 70 24 Z" fill="none" />
    </svg>
  );
}
