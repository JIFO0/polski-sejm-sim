import { useTranslation } from "@/lib/i18n";

type StepId = "support" | "turnout" | "coalitions" | "result";

interface TutorialStep {
  number: string;
  id: StepId;
  title: string;
  description: string;
  optional?: boolean;
}

const STEPS: TutorialStep[] = [
  {
    number: "01",
    id: "support",
    title: "Poparcie",
    description: "Ustaw wyniki partii w skali kraju lub w poszczególnych okręgach.",
  },
  {
    number: "02",
    id: "turnout",
    title: "Frekwencja",
    description: "Dostosuj frekwencję oraz wpływ profilu elektoratu na głosy.",
    optional: true,
  },
  {
    number: "03",
    id: "coalitions",
    title: "Koalicje",
    description: "Połącz partie w bloki, aby sprawdzić większość 231 mandatów.",
  },
  {
    number: "04",
    id: "result",
    title: "Wynik i zapis",
    description: "Odczytaj skład Sejmu, pobierz plik lub udostępnij link.",
  },
];

function StepSchematic({ id }: { id: StepId }) {
  if (id === "support") {
    return (
      <div className="flex w-full flex-col justify-center gap-1.5" aria-hidden="true">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-[68%] rounded-[1px] bg-ink/80" />
          <span className="h-px flex-1 bg-border" />
        </div>
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-[44%] rounded-[1px] bg-ink/45" />
          <span className="h-px flex-1 bg-border" />
        </div>
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-[24%] rounded-[1px] bg-ink/20" />
          <span className="h-px flex-1 bg-border" />
        </div>
      </div>
    );
  }

  if (id === "turnout") {
    return (
      <div className="relative flex w-full items-center" aria-hidden="true">
        <div className="relative h-[2px] w-full bg-border">
          <span className="absolute inset-y-0 left-0 w-[62%] bg-ink/60" />
          <span className="absolute left-1/2 top-1/2 h-2.5 w-px -translate-x-1/2 -translate-y-1/2 bg-muted-foreground/50" />
          <span className="absolute left-[62%] top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-ink bg-surface" />
        </div>
      </div>
    );
  }

  if (id === "coalitions") {
    return (
      <div className="relative w-full pb-0.5 pt-3.5" aria-hidden="true">
        <div className="flex h-3 w-full items-stretch overflow-hidden rounded-[2px] border border-border bg-surface">
          <span className="w-[34%] bg-ink/80" />
          <span className="w-px shrink-0 bg-surface" />
          <span className="w-[22%] bg-ink/40" />
        </div>
        <span className="absolute bottom-0 left-1/2 top-2.5 w-[1.5px] -translate-x-1/2 bg-primary" />
        <span className="num absolute left-1/2 top-0 -translate-x-1/2 text-[9px] font-semibold leading-none text-primary">
          231
        </span>
      </div>
    );
  }

  return (
    <div className="flex w-full items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 96 42" fill="none" className="h-9 w-24">
        <path
          d="M16 38 A32 32 0 0 1 80 38"
          stroke="var(--border)"
          strokeWidth="4.5"
          strokeLinecap="butt"
        />
        <path
          d="M16 38 A32 32 0 0 1 56.28 7.09"
          stroke="var(--ink)"
          strokeOpacity="0.82"
          strokeWidth="4.5"
          strokeLinecap="butt"
        />
        <path
          d="M26 38 A22 22 0 0 1 70 38"
          stroke="var(--border)"
          strokeWidth="3.5"
          strokeLinecap="butt"
        />
        <path
          d="M26 38 A22 22 0 0 1 53.69 16.75"
          stroke="var(--ink)"
          strokeOpacity="0.45"
          strokeWidth="3.5"
          strokeLinecap="butt"
        />
        <line x1="48" y1="2" x2="48" y2="20" stroke="var(--primary)" strokeWidth="1.25" />
        <text
          x="48"
          y="37"
          textAnchor="middle"
          className="num fill-muted-foreground text-[9px] font-semibold"
        >
          460
        </text>
      </svg>
    </div>
  );
}

function StepConnector() {
  return (
    <div className="flex items-center justify-center" aria-hidden="true">
      <svg
        viewBox="0 0 28 12"
        fill="none"
        className="hidden h-3 w-7 shrink-0 text-muted-foreground/65 lg:block"
      >
        <line x1="1" y1="6" x2="25" y2="6" stroke="currentColor" strokeWidth="1.25" />
        <path
          d="M21 2.25L25.5 6L21 9.75"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        viewBox="0 0 12 22"
        fill="none"
        className="block h-5 w-3 text-muted-foreground/65 lg:hidden"
      >
        <line x1="6" y1="1" x2="6" y2="19" stroke="currentColor" strokeWidth="1.25" />
        <path
          d="M2.25 15L6 19.5L9.75 15"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function ScenarioTutorial() {
  const tr = useTranslation();

  return (
    <section
      className="rounded-xl border border-border/80 bg-surface/85 px-5 py-5 backdrop-blur-sm sm:px-6"
      aria-labelledby="tutorial-title"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/70 pb-3.5">
        <div>
          <p className="eyebrow">{tr("Jak stworzyć scenariusz")}</p>
          <h2 id="tutorial-title" className="mt-1 font-display text-lg font-bold text-ink">
            {tr("Samodzielne tworzenie scenariusza")}
          </h2>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground" aria-hidden="true">
          <span className="inline-block h-2.5 w-3.5 rounded-[2px] border border-dashed border-muted-foreground/60" />
          <span>{tr("krok opcjonalny")}</span>
        </div>
      </div>

      <ol className="mt-4 flex flex-col lg:flex-row lg:items-stretch">
        {STEPS.map((step, index) => (
          <li key={step.id} className="contents">
            <div
              className={`flex min-w-0 flex-1 flex-col rounded-lg border px-4 py-3.5 ${
                step.optional
                  ? "border-dashed border-border bg-surface-strong/35"
                  : "border-border bg-surface"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="num text-xs font-semibold text-muted-foreground">
                    {step.number}
                  </span>
                  <h3 className="font-display text-sm font-bold text-ink">
                    {tr(step.title)}
                  </h3>
                </div>
                {step.optional ? (
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {tr("Opcjonalnie")}
                  </span>
                ) : null}
              </div>

              <div className="my-3 flex h-12 items-center rounded-md border border-border/60 bg-background/60 px-3">
                <StepSchematic id={step.id} />
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">
                {tr(step.description)}
              </p>
            </div>

            {index < STEPS.length - 1 ? (
              <div className="flex shrink-0 items-center justify-center py-1 lg:px-1.5 lg:py-0">
                <StepConnector />
              </div>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
