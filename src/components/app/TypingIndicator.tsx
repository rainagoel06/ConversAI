import Logo from "@/components/ui/Logo";

export default function TypingIndicator() {
  return (
    <div className="flex animate-fade-in items-start gap-3">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3B2232] text-white shadow-xs">
        <Logo markOnly variant="light" className="scale-75" />
      </div>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-[#ECDCDD] bg-[#F6EAEB] px-4 py-3.5 shadow-xs">
        <span
          className="typing-dot h-1.5 w-1.5 rounded-full bg-[#834760]"
          style={{ animationDelay: "0ms" }}
        />
        <span
          className="typing-dot h-1.5 w-1.5 rounded-full bg-[#834760]"
          style={{ animationDelay: "150ms" }}
        />
        <span
          className="typing-dot h-1.5 w-1.5 rounded-full bg-[#834760]"
          style={{ animationDelay: "300ms" }}
        />
      </div>
    </div>
  );
}
