import { useState } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { PARTY_MAP } from "@/data/parties";
import {
  DEFAULT_TRANSFER_MATRIX,
  SENATE_PACT_PRESETS,
  type SenatePactDef,
} from "@/data/senatePactPresets";
import { SENATE_ACTIVE_PARTIES, type SenateScenario } from "@/lib/senate-simulation";

const PACT_PALETTE = ["#F26722", "#14357F", "#D0021B", "#2E7D32", "#0F9BA8", "#A4247A", "#E0AC12"];

export function SenatePactBuilder({
  scenario,
  activePresetId,
  onSelectPreset,
  onChange,
}: {
  scenario: SenateScenario;
  activePresetId: string | null;
  onSelectPreset: (presetId: string) => void;
  onChange: (next: SenateScenario) => void;
}) {
  const [showMatrix, setShowMatrix] = useState(false);

  const partyToPactId = (partyId: string): string | null => {
    for (const pact of scenario.pacts) {
      if (pact.members.includes(partyId)) return pact.id;
    }
    return null;
  };

  const assignParty = (partyId: string, targetPactId: string | null) => {
    const nextPacts = scenario.pacts.map((p) => {
      const without = p.members.filter((m) => m !== partyId);
      if (targetPactId && p.id === targetPactId) {
        return { ...p, members: [...without, partyId] };
      }
      return { ...p, members: without };
    });
    onChange({ ...scenario, pacts: nextPacts });
  };

  const updatePact = (pactId: string, patch: Partial<SenatePactDef>) => {
    onChange({
      ...scenario,
      pacts: scenario.pacts.map((p) => (p.id === pactId ? { ...p, ...patch } : p)),
    });
  };

  const addPact = () => {
    const idx = scenario.pacts.length + 1;
    const id = `pakt-custom-${Date.now().toString(36)}`;
    onChange({
      ...scenario,
      pacts: [
        ...scenario.pacts,
        {
          id,
          name: `Nowy pakt ${idx}`,
          short: `Pakt ${idx}`,
          color: PACT_PALETTE[(idx - 1) % PACT_PALETTE.length]!,
          members: [],
          defaultLoyalty: 80,
        },
      ],
    });
  };

  const removePact = (pactId: string) => {
    onChange({
      ...scenario,
      pacts: scenario.pacts.filter((p) => p.id !== pactId),
    });
  };

  const setTransferCell = (from: string, to: string, val: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(val)));
    onChange({
      ...scenario,
      transferOverrides: {
        ...(scenario.transferOverrides ?? {}),
        [from]: {
          ...(scenario.transferOverrides?.[from] ?? {}),
          [to]: clamped,
        },
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Presety scenariuszy paktów */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-ink">Gotowe warianty paktów senackich:</p>
        <div className="flex flex-wrap gap-1.5">
          {SENATE_PACT_PRESETS.map((preset) => (
            <Button
              key={preset.id}
              type="button"
              size="sm"
              variant={activePresetId === preset.id ? "default" : "outline"}
              className="h-8 text-xs"
              onClick={() => onSelectPreset(preset.id)}
            >
              {preset.shortName}
            </Button>
          ))}
        </div>
        {activePresetId ? (
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            {SENATE_PACT_PRESETS.find((p) => p.id === activePresetId)?.description}
          </p>
        ) : null}
      </div>

      {/* Lista paktów */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-ink">
            Aktywne pakty ({scenario.pacts.length})
          </p>
          <Button type="button" size="sm" variant="outline" className="h-7 text-xs" onClick={addPact}>
            <Plus className="mr-1 h-3.5 w-3.5" /> Dodaj pakt
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {scenario.pacts.map((pact) => (
            <div
              key={pact.id}
              className="rounded-xl border border-border/80 bg-surface/75 p-3.5 space-y-3"
              style={{ borderLeftWidth: 4, borderLeftColor: pact.color }}
            >
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label={`Kolor paktu ${pact.name}`}
                  value={pact.color}
                  onChange={(e) => updatePact(pact.id, { color: e.target.value })}
                  className="h-7 w-7 cursor-pointer rounded border border-border bg-transparent p-0.5"
                />
                <Input
                  value={pact.name}
                  onChange={(e) => updatePact(pact.id, { name: e.target.value, short: e.target.value.slice(0, 14) })}
                  className="h-8 text-xs font-semibold"
                  aria-label="Nazwa paktu"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => removePact(pact.id)}
                  title="Usuń pakt"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {pact.members.length === 0 ? (
                  <span className="text-[11px] text-muted-foreground italic">
                    Przypisz partie poniżej.
                  </span>
                ) : (
                  pact.members.map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => assignParty(pid, null)}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium hover:border-destructive/60"
                      title="Kliknij, aby wyjąć z paktu"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: PARTY_MAP[pid]?.color ?? "#64748B" }}
                      />
                      {PARTY_MAP[pid]?.short ?? pid} ×
                    </button>
                  ))
                )}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">Lojalność / transfer w pakcie:</span>
                  <span className="num font-semibold text-ink">{pact.defaultLoyalty}%</span>
                </div>
                <Slider
                  min={20}
                  max={100}
                  step={1}
                  value={[pact.defaultLoyalty]}
                  onValueChange={(vals) => {
                    if (vals[0] != null) updatePact(pact.id, { defaultLoyalty: vals[0] });
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Przypisywanie partii do paktów */}
      <div className="rounded-xl border border-border/70 bg-background/50 p-3.5 space-y-2.5">
        <p className="text-xs font-semibold text-ink">Przypisanie każdej partii:</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {SENATE_ACTIVE_PARTIES.map((pid) => {
            const p = PARTY_MAP[pid];
            const currentPactId = partyToPactId(pid);
            return (
              <div
                key={pid}
                className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-surface/80 px-2.5 py-1.5 text-xs"
              >
                <span className="flex items-center gap-1.5 font-medium text-ink min-w-0">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: p?.color ?? "#64748B" }}
                  />
                  <span className="truncate">{p?.short ?? pid}</span>
                </span>
                <select
                  aria-label={`Pakt dla ${p?.name ?? pid}`}
                  value={currentPactId ?? ""}
                  onChange={(e) => assignParty(pid, e.target.value || null)}
                  className="h-7 rounded border border-border bg-background px-1.5 text-[11px] text-foreground max-w-[140px]"
                >
                  <option value="">Osobno</option>
                  {scenario.pacts.map((pact) => (
                    <option key={pact.id} value={pact.id}>
                      {pact.short}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      </div>

      {/* Globalne parametry modelu */}
      <div className="grid gap-4 rounded-xl border border-border/70 bg-surface/60 p-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-ink">Respektuj inkumbenta (2023)</span>
            <Switch
              checked={scenario.respectIncumbency}
              onCheckedChange={(checked) => onChange({ ...scenario, respectIncumbency: checked })}
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            Przy auto-przydziale kandydata pakt najpierw wskazuje partię dotychczasowego senatora.
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-ink">Premia inkumbenta</span>
            <span className="num font-semibold text-primary">
              +{scenario.incumbencyBonusPp.toFixed(1)} p.p.
            </span>
          </div>
          <Slider
            min={0}
            max={5}
            step={0.5}
            value={[scenario.incumbencyBonusPp]}
            onValueChange={(vals) => {
              if (vals[0] != null) onChange({ ...scenario, incumbencyBonusPp: vals[0] });
            }}
          />
          <p className="text-[11px] text-muted-foreground">
            Dodatkowy bonus dla komitetu broniącego mandatu z 2023 r.
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-ink">Waga zagranicy (okręg 44)</span>
            <span className="num font-semibold text-primary">
              {Math.round(scenario.abroadWeight * 100)}%
            </span>
          </div>
          <Slider
            min={0}
            max={2}
            step={0.1}
            value={[scenario.abroadWeight]}
            onValueChange={(vals) => {
              if (vals[0] != null) onChange({ ...scenario, abroadWeight: vals[0] });
            }}
          />
          <p className="text-[11px] text-muted-foreground">
            Wpływ głosów Polonii i statków morskich przypisanych do warszawskiego okręgu nr 44.
          </p>
        </div>
      </div>

      {/* Zwijana ekspercka macierz przepływów */}
      <div className="rounded-xl border border-border/70 bg-surface/60">
        <button
          type="button"
          className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-ink hover:bg-muted/40"
          onClick={() => setShowMatrix((v) => !v)}
          aria-expanded={showMatrix}
        >
          <span>Zaawansowana macierz przepływów głosów wewnątrz paktów (%)</span>
          {showMatrix ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showMatrix ? (
          <div className="space-y-3 border-t border-border/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label className="flex items-center gap-2 text-ink">
                <Switch
                  checked={scenario.usePairwiseTransfers}
                  onCheckedChange={(checked) =>
                    onChange({ ...scenario, usePairwiseTransfers: checked })
                  }
                />
                <span>Używaj zróżnicowanej macierzy (zamiast jednej lojalności paktu)</span>
              </label>
              {scenario.transferOverrides ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs"
                  onClick={() => onChange({ ...scenario, transferOverrides: undefined })}
                >
                  Resetuj macierz
                </Button>
              ) : null}
            </div>

            {scenario.pacts.filter((p) => p.members.length >= 2).map((pact) => (
              <div key={pact.id} className="space-y-1.5 overflow-x-auto">
                <p className="text-[11px] font-semibold" style={{ color: pact.color }}>
                  {pact.name} (wiersz = wyborca partii, kolumna = kandydat paktu z partii)
                </p>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-1 pr-2 text-left">Od \ Do</th>
                      {pact.members.map((to) => (
                        <th key={to} className="px-1.5 py-1 text-center">
                          {PARTY_MAP[to]?.short ?? to}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pact.members.map((from) => (
                      <tr key={from} className="border-b border-border/40">
                        <td className="py-1 pr-2 font-semibold text-ink">
                          {PARTY_MAP[from]?.short ?? from}
                        </td>
                        {pact.members.map((to) => {
                          if (from === to) {
                            return (
                              <td key={to} className="px-1.5 py-1 text-center text-muted-foreground">
                                100%
                              </td>
                            );
                          }
                          const val =
                            scenario.transferOverrides?.[from]?.[to] ??
                            DEFAULT_TRANSFER_MATRIX[from]?.[to] ??
                            pact.defaultLoyalty;
                          return (
                            <td key={to} className="px-1 py-1 text-center">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={val}
                                onChange={(e) => setTransferCell(from, to, Number(e.target.value))}
                                className="num h-7 w-14 rounded border border-border bg-background px-1 text-center text-[11px]"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
