import { Globe, RotateCcw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { PARTY_MAP } from "@/data/parties";
import { SENATE_DISTRICTS } from "@/data/senateDistricts";
import type {
  SenateDistrictResult,
  SenateScenario,
  SenateSimulationResult,
} from "@/lib/senate-simulation";

const TIER_LABEL: Record<SenateDistrictResult["tier"], { text: string; cls: string }> = {
  safe: { text: "Pewny (≥10 p.p.)", cls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  likely: { text: "Przewaga (5–10 p.p.)", cls: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
  lean: { text: "Chwiejny (2–5 p.p.)", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  tossup: { text: "Stykowy (<2 p.p.)", cls: "bg-rose-500/15 text-rose-700 dark:text-rose-300" },
};

export function SenateDistrictDrawer({
  districtResult,
  scenario,
  entityMeta,
  onChange,
}: {
  districtResult: SenateDistrictResult | null;
  scenario: SenateScenario;
  entityMeta: SenateSimulationResult["entityMeta"];
  onChange: (next: SenateScenario) => void;
}) {
  if (!districtResult) {
    return (
      <div className="panel flex h-full flex-col items-center justify-center p-6 text-center text-xs text-muted-foreground">
        Kliknij dowolny powiat lub dzielnicę na mapie (albo okręg z listy stykowych), aby podejrzeć
        szczegóły JOW, zmienić partię wystawiającą kandydata paktu lub dodać efekt kandydata i
        spoilera.
      </div>
    );
  }

  const meta = SENATE_DISTRICTS.find((d) => d.id === districtResult.id);
  const tierInfo = TIER_LABEL[districtResult.tier];
  const ranked = Object.entries(districtResult.contestShares).sort((a, b) => b[1] - a[1]);
  const spoilerVal = scenario.spoilers?.[districtResult.id] ?? 0;

  const setCandidateOverride = (pactId: string, partyId: string) => {
    onChange({
      ...scenario,
      candidateOverrides: {
        ...(scenario.candidateOverrides ?? {}),
        [districtResult.id]: {
          ...(scenario.candidateOverrides?.[districtResult.id] ?? {}),
          [pactId]: partyId,
        },
      },
    });
  };

  const setCandidateBonus = (entityId: string, bonus: number) => {
    onChange({
      ...scenario,
      candidateBonusPp: {
        ...(scenario.candidateBonusPp ?? {}),
        [districtResult.id]: {
          ...(scenario.candidateBonusPp?.[districtResult.id] ?? {}),
          [entityId]: bonus,
        },
      },
    });
  };

  const setSpoiler = (val: number) => {
    onChange({
      ...scenario,
      spoilers: {
        ...(scenario.spoilers ?? {}),
        [districtResult.id]: val,
      },
    });
  };

  const resetDistrict = () => {
    const nextCand = { ...(scenario.candidateOverrides ?? {}) };
    const nextBonus = { ...(scenario.candidateBonusPp ?? {}) };
    const nextSpoil = { ...(scenario.spoilers ?? {}) };
    delete nextCand[districtResult.id];
    delete nextBonus[districtResult.id];
    delete nextSpoil[districtResult.id];
    onChange({
      ...scenario,
      candidateOverrides: nextCand,
      candidateBonusPp: nextBonus,
      spoilers: nextSpoil,
    });
  };

  return (
    <div className="panel p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="font-display text-lg font-bold text-ink">
              Okręg nr {districtResult.id}
            </h3>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${tierInfo.cls}`}>
              {tierInfo.text}
            </span>
            {districtResult.hasAbroad ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                <Globe className="h-3 w-3" /> + zagranica
              </span>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {meta?.counties ?? districtResult.name}
          </p>
          <p className="text-[11px] text-muted-foreground">
            Woj. {districtResult.voivodeship || "—"} · Okręg sejmowy nr {districtResult.sejmDistrictId} ·
            Frekw. 2023: {meta?.turnout2023.toFixed(1) ?? "—"}%
          </p>
        </div>
        <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={resetDistrict} title="Resetuj modyfikatory okręgu">
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Zwycięzca symulacji */}
      <div className="rounded-lg border border-border/80 bg-background/60 p-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-ink">Symulowany wynik w JOW</span>
          <span className="num text-[11px] text-muted-foreground">
            Przewaga: +{districtResult.marginPp.toFixed(1)} p.p. (~{districtResult.marginVotes.toLocaleString("pl-PL")} gł.)
          </span>
        </div>
        <div className="space-y-1.5">
          {ranked.slice(0, 6).map(([eid, pct], i) => {
            const em = entityMeta[eid];
            const candParty = districtResult.pactCandidates[eid];
            const bonus = scenario.candidateBonusPp?.[districtResult.id]?.[eid] ?? 0;
            return (
              <div key={eid} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ background: em?.color ?? "#64748B" }}
                    />
                    <span className={`truncate ${i === 0 ? "font-bold text-ink" : "text-muted-foreground"}`}>
                      {em?.short ?? eid}
                      {candParty ? ` (${PARTY_MAP[candParty]?.short ?? candParty})` : ""}
                    </span>
                  </span>
                  <span className={`num ${i === 0 ? "font-bold text-ink" : "text-muted-foreground"}`}>
                    {pct.toFixed(1)}%
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(100, pct)}%`, background: em?.color ?? "#64748B" }}
                  />
                </div>
                {i < 2 && eid !== "spoiler" ? (
                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                      Efekt kandydata:
                    </span>
                    <Slider
                      min={-8}
                      max={8}
                      step={0.5}
                      value={[bonus]}
                      onValueChange={(vals) => {
                        if (vals[0] != null) setCandidateBonus(eid, vals[0]);
                      }}
                    />
                    <span className="num w-10 text-right text-[10px] font-semibold text-ink">
                      {bonus > 0 ? `+${bonus}` : bonus}
                    </span>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
        {districtResult.abstainedPct > 0.2 ? (
          <p className="text-[10px] text-muted-foreground pt-1 border-t border-border/50">
            Utrata mobilizacji wewnątrz paktów (pozostanie w domu): {districtResult.abstainedPct.toFixed(1)}% bazy
          </p>
        ) : null}
      </div>

      {/* Wybór partii reprezentującej każdy pakt w tym okręgu */}
      {scenario.pacts.filter((p) => p.members.length > 0).length > 0 ? (
        <div className="space-y-2 rounded-lg border border-border/70 bg-surface/60 p-3">
          <p className="text-xs font-semibold text-ink flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-primary" /> Kto wystawia kandydata paktu?
          </p>
          {scenario.pacts
            .filter((p) => p.members.length > 0)
            .map((pact) => {
              const current = districtResult.pactCandidates[pact.id] ?? pact.members[0]!;
              return (
                <div key={pact.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-ink">
                    <span className="h-2 w-2 rounded-full" style={{ background: pact.color }} />
                    {pact.short}
                  </span>
                  <select
                    aria-label={`Kandydat ${pact.name} w okręgu ${districtResult.id}`}
                    value={current}
                    onChange={(e) => setCandidateOverride(pact.id, e.target.value)}
                    className="h-7 rounded border border-border bg-background px-2 text-[11px]"
                  >
                    {pact.members.map((m) => (
                      <option key={m} value={m}>
                        {PARTY_MAP[m]?.name ?? m}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
        </div>
      ) : null}

      {/* Opcjonalny spoiler / kandydat niezależny */}
      <div className="space-y-1.5 rounded-lg border border-border/70 bg-surface/60 p-3">
        <div className="flex justify-between text-xs">
          <span className="font-medium text-ink">Kandydat niezależny / spoiler</span>
          <span className="num font-semibold text-primary">{spoilerVal}%</span>
        </div>
        <Slider
          min={0}
          max={40}
          step={1}
          value={[spoilerVal]}
          onValueChange={(vals) => {
            if (vals[0] != null) setSpoiler(vals[0]);
          }}
        />
        <p className="text-[10px] text-muted-foreground">
          Np. lokalny samorządowiec lub Bezpartyjni Samorządowcy (odbiera głosy proporcjonalnie).
        </p>
      </div>

      {/* Read-only PKW 2023 */}
      {meta ? (
        <div className="space-y-1.5 rounded-lg border border-border/70 bg-muted/30 p-3 text-[11px]">
          <p className="font-semibold text-ink">Wynik historyczny PKW 2023 (read-only)</p>
          <p className="text-muted-foreground">
            Zwycięzca: <strong className="text-ink">{meta.winner2023.name}</strong> (
            {meta.winner2023.bloc === "pakt" ? "Pakt Senacki" : meta.winner2023.party.toUpperCase()}) ·{" "}
            <span className="num font-semibold text-ink">{meta.winner2023.share.toFixed(1)}%</span>
          </p>
          {meta.winner2023.runnerUp ? (
            <p className="text-muted-foreground">
              2. miejsce: {meta.winner2023.runnerUp} ({meta.winner2023.runnerUpShare?.toFixed(1)}%) ·
              różnica: <span className="num">+{meta.winner2023.marginVotes.toLocaleString("pl-PL")}</span> gł. (
              {meta.winner2023.marginPp.toFixed(2)} p.p.)
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
