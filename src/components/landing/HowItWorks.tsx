const steps = [
  {
    number: "01",
    title: "Ask in plain language",
    description:
      "Type a question the way you'd ask a teammate. No special syntax or prompt templates required.",
  },
  {
    number: "02",
    title: "Get a grounded answer",
    description:
      "ConversAI keeps track of everything said earlier in the thread, so it can clarify, correct, or go deeper without repeating context.",
  },
  {
    number: "03",
    title: "Keep or revisit later",
    description:
      "Favorite the thread, or let it sit in history — either way it's one search away when you need it again.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <div className="max-w-xl">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-[#33202C] sm:text-4xl">
          How a session flows.
        </h2>
        <p className="mt-4 text-[#887581]">
          Three steps, repeated for as long as the conversation needs to run.
        </p>
      </div>

      <div className="mt-12 grid gap-8 sm:grid-cols-3">
        {steps.map((step) => (
          <div key={step.number} className="rounded-2xl border border-[#E8D8DB] bg-[#FAF2F2] p-6 shadow-2xs">
            <span className="font-display text-3xl font-semibold text-[#834760]">
              {step.number}
            </span>
            <h3 className="mt-3 font-display text-lg font-semibold text-[#33202C]">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#887581]">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
