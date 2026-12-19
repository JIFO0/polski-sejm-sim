import { undecidedDisplay, type Poll } from "@/lib/poll-average";

export function PollMetaNotes({ poll, en }: { poll: Poll; en: boolean }) {
  const undecided = undecidedDisplay(poll);
  return (
    <div className="space-y-1 text-xs leading-relaxed text-muted-foreground">
      {undecided ? (
        <p>
          {undecided.explicit
            ? en
              ? "Undecided"
              : "Niezdecydowani"
            : en
              ? "Remainder / undecided (not stated separately)"
              : "Pozostałe / niezdecyd. (ośrodek nie podał osobno)"}
          : <strong className="text-ink">{undecided.percent.toFixed(1)}%</strong>
        </p>
      ) : null}
      {typeof poll.turnout === "number" ? (
        <p>
          {en ? "Declared turnout" : "Deklarowana frekwencja"}:{" "}
          <strong className="text-ink">{poll.turnout.toFixed(1)}%</strong>
        </p>
      ) : null}
      {(poll.institute ?? "").includes("Research Partner") ? (
        <p className="text-ink">
          {en
            ? "Conducted by Research Partner on the ARIADNA research panel."
            : "Badanie przeprowadzone przez Research Partner na Panelu Badawczym ARIADNA."}
        </p>
      ) : null}
    </div>
  );
}
