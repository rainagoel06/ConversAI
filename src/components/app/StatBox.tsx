import { LucideIcon } from "lucide-react";

export default function StatBox({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E8D8DB] bg-[#FAF2F2] p-5 shadow-2xs transition-all hover:shadow-xs hover:border-[#834760]/30">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#887581]">{label}</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F0D7DC] text-[#834760]">
          <Icon size={16} strokeWidth={2} />
        </div>
      </div>
      <div className="mt-3 font-display text-2xl font-semibold text-[#33202C]">
        {value}
      </div>
      <p className="mt-1 text-xs text-[#887581]">{hint}</p>
    </div>
  );
}
