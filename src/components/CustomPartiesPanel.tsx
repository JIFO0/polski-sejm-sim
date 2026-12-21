import { useTranslation } from "@/lib/i18n";
import { useState, type Dispatch, type SetStateAction } from "react";
import { Check, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { toast } from "@/lib/toast";
import { playSfx } from "@/lib/sfx";
import { DISTRICTS } from "@/data/districts";
import {
  MERGED_INTO,
  PARTY_MAP,
  SUGGESTED_CUSTOM_PARTIES,
  mergeableParties,
  readCustomLogos,
  writeCustomLogo,
  type CustomPartyDef,
  type MergerDef,
  type SuggestedPartyDef,
} from "@/data/parties";
import { BASE_TURNOUT, simulate, type Scenario } from "@/lib/simulation";
import { track } from "@/lib/analytics";
import { PartyLogo } from "@/components/PartyLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";

const MAX_CUSTOM = 15;
const MAX_MERGERS = 5;
const MAX_LOGO_BYTES = 500 * 1024;

function computeShareForTargetSeats(
  scenario: Scenario,
  partyId: string,
  districtId: number,
  targetSeats: number,
): number {
  const baseDistrict = scenario.districts[districtId];
  const distMeta = DISTRICTS.find((d) => d.id === districtId);
  const currentShares = baseDistrict?.shares ?? distMeta?.base ?? {};
  const turnout = baseDistrict?.turnout ?? BASE_TURNOUT;
  const electorate = baseDistrict?.electorate ?? distMeta?.electorate;

  for (let tenths = 30; tenths <= 220; tenths += 5) {
    const share = tenths / 10;
    const probe: Scenario = {
      ...scenario,
      parties: {
        ...scenario.parties,
        [partyId]: { threshold: 0, turnoutSensitivity: 0, enabled: true },
      },
      districts: {
        ...scenario.districts,
        [districtId]: {
          turnout,
          ...(electorate !== undefined ? { electorate } : {}),
          shares: { ...currentShares, [partyId]: share },
        },
      },
    };
    const res = simulate(probe);
    if ((res.seatsByParty[partyId] ?? 0) >= targetSeats) {
      return share;
    }
  }
  return 8;
}

const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function LogoPicker({ id, label, onDone }: { id: string; label: string; onDone: () => void }) {
  const tr = useTranslation();
  const hasLogo = Boolean(PARTY_MAP[id]?.logo);
  const hasUploadedLogo = Boolean(readCustomLogos()[id]);
  return (
    <div className="flex items-center gap-1">
      <label className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium hover:bg-muted">
        <ImagePlus className="h-4 w-4" /> {hasLogo ? tr("Zmień obrazek") : tr("Obrazek .jpg")}
        <input
          type="file"
          accept="image/jpeg,.jpg,.jpeg"
          className="sr-only"
          aria-label={`Obrazek dla ${label}`}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            if (!/jpe?g$/i.test(file.type) && !/\.jpe?g$/i.test(file.name)) {
              toast.error("Wybierz plik .jpg.");
              return;
            }
            if (file.size > MAX_LOGO_BYTES) {
              toast.error("Obrazek może mieć najwyżej 500 kB.");
              return;
            }
            const reader = new FileReader();
            reader.onload = () => {
              if (writeCustomLogo(id, String(reader.result))) onDone();
              else toast.error("Przeglądarka nie pozwoliła zapisać obrazka.");
            };
            reader.readAsDataURL(file);
          }}
        />
      </label>
      {hasUploadedLogo ? (
        <Button
          variant="ghost"
          size="icon"
          className="min-h-11 min-w-11"
          aria-label={`Usuń obrazek ${label}`}
          onClick={() => {
            writeCustomLogo(id, null);
            onDone();
          }}
        >
          <X className="h-4 w-4" />
        </Button>
      ) : null}
    </div>
  );
}

function IdentityFields({
  item,
  onPatch,
}: {
  item: CustomPartyDef;
  onPatch: (patch: Partial<CustomPartyDef>) => void;
}) {
  const tr = useTranslation();
  return (
    <div className="grid gap-2 sm:grid-cols-[auto_minmax(0,1fr)_7rem]">
      <input
        type="color"
        value={item.color}
        onChange={(e) => onPatch({ color: e.target.value })}
        className="h-11 w-11 cursor-pointer rounded-md border border-border bg-transparent p-1"
        aria-label={`Kolor ${item.name}`}
      />
      <Input
        value={item.name}
        maxLength={40}
        onChange={(e) => onPatch({ name: e.target.value })}
        aria-label={tr("Pełna nazwa")}
        placeholder={tr("Pełna nazwa")}
        className="h-11"
      />
      <Input
        value={item.short}
        maxLength={10}
        onChange={(e) => onPatch({ short: e.target.value })}
        aria-label={tr("Skrót")}
        placeholder={tr("Skrót")}
        className="h-11"
      />
    </div>
  );
}

export function CustomPartiesPanel({
  scenario,
  setScenario,
  onLogoChange,
}: {
  scenario: Scenario;
  setScenario: Dispatch<SetStateAction<Scenario>>;
  onLogoChange: () => void;
}) {
  const tr = useTranslation();
  const custom = scenario.customParties ?? [];
  const mergers = scenario.mergers ?? [];
  const [draft, setDraft] = useState<string[]>([]);

  const addParty = () => {
    if (custom.length >= MAX_CUSTOM) {
      toast.error(`Możesz dodać najwyżej ${MAX_CUSTOM} własnych partii.`);
      return;
    }
    const id = newId("cp");
    const n = custom.length + 1;
    track({ event: "custom_party_add" });
    playSfx("party.add");
    setScenario((s) => ({
      ...s,
      customParties: [...(s.customParties ?? []), { id, name: `Nowa partia ${n}`, short: `NP${n}`, color: "#0EA5E9" }],
      parties: { ...s.parties, [id]: { threshold: 5, turnoutSensitivity: 0, enabled: true } },
    }));
  };

  const addSuggestedParty = (preset: SuggestedPartyDef) => {
    if (custom.some((c) => c.id === preset.id)) return;
    if (custom.length >= MAX_CUSTOM) {
      toast.error(`Możesz dodać najwyżej ${MAX_CUSTOM} własnych partii.`);
      return;
    }
    track({ event: "custom_party_add", meta: preset.id });
    playSfx("party.add");
    setScenario((s) => {
      if ((s.customParties ?? []).some((c) => c.id === preset.id)) return s;
      let districts = s.districts;
      if (preset.defaultDistrictId && preset.defaultSeats && preset.defaultSeats > 0) {
        const distId = preset.defaultDistrictId;
        const distMeta = DISTRICTS.find((d) => d.id === distId);
        const current = s.districts[distId] ?? {
          shares: { ...(distMeta?.base ?? {}) },
          turnout: BASE_TURNOUT,
          ...(distMeta?.electorate !== undefined ? { electorate: distMeta.electorate } : {}),
        };
        const targetShare = computeShareForTargetSeats(s, preset.id, distId, preset.defaultSeats);
        districts = {
          ...s.districts,
          [distId]: {
            ...current,
            shares: { ...current.shares, [preset.id]: targetShare },
          },
        };
      }
      return {
        ...s,
        districts,
        customParties: [
          ...(s.customParties ?? []),
          { id: preset.id, name: preset.name, short: preset.short, color: preset.color },
        ],
        parties: {
          ...s.parties,
          [preset.id]: { threshold: preset.threshold, turnoutSensitivity: 0, enabled: true },
        },
      };
    });
    if (preset.defaultDistrictId && preset.defaultSeats) {
      const distName = DISTRICTS.find((d) => d.id === preset.defaultDistrictId)?.name ?? `okręg ${preset.defaultDistrictId}`;
      toast.success(`Dodano: ${preset.name} (brak progu, domyślnie ${preset.defaultSeats} mandat w okręgu ${distName})`);
    } else {
      toast.success(`Dodano: ${preset.name}`);
    }
  };

  const patchParty = (id: string, patch: Partial<CustomPartyDef>) =>
    setScenario((s) => ({
      ...s,
      customParties: (s.customParties ?? []).map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));

  const removeEntity = (id: string) => {
    playSfx("entity.remove");
    writeCustomLogo(id, null);
    setScenario((s) => {
      const parties = { ...s.parties };
      delete parties[id];
      const targetMerger = s.mergers?.find((m) => m.id === id);

      const districts = Object.fromEntries(
        Object.entries(s.districts).map(([k, d]) => {
          const did = Number(k);
          const shares = { ...d.shares };
          const mergerShare = shares[id] ?? 0;
          delete shares[id];

          if (targetMerger) {
            const savedMembers = targetMerger.memberShares?.[did];
            const savedSum = savedMembers ? Object.values(savedMembers).reduce((a, b) => a + b, 0) : 0;
            for (const mid of targetMerger.members) {
              if (savedSum > 0 && savedMembers?.[mid] != null) {
                const ratio = savedMembers[mid] / savedSum;
                shares[mid] = Math.round(mergerShare * ratio * 10) / 10;
              } else {
                const baseVal = DISTRICTS.find((x) => x.id === did)?.base[mid] ?? 0;
                shares[mid] = baseVal;
              }
            }
          }
          return [k, { ...d, shares }];
        }),
      );

      let coalitions = s.coalitions;
      if (targetMerger) {
        coalitions = s.coalitions.map((c) =>
          c.members.includes(id)
            ? { ...c, members: [...c.members.filter((x) => x !== id), ...targetMerger.members] }
            : c,
        );
      } else {
        coalitions = s.coalitions.map((c) => ({ ...c, members: c.members.filter((x) => x !== id) }));
      }

      return {
        ...s,
        parties,
        districts,
        customParties: (s.customParties ?? []).filter((c) => c.id !== id),
        mergers: (s.mergers ?? [])
          .filter((m) => m.id !== id)
          .map((m) => ({ ...m, members: m.members.filter((x) => x !== id) }))
          .filter((m) => m.members.length >= 2),
        coalitions,
      };
    });
  };

  const createMerger = () => {
    if (mergers.length >= MAX_MERGERS) {
      toast.error(`Możesz utworzyć najwyżej ${MAX_MERGERS} wspólnych list.`);
      return;
    }
    if (draft.length < 2) return;
    const id = newId("ml");
    const first = PARTY_MAP[draft[0]!];
    const name = draft.map((m) => PARTY_MAP[m]?.short ?? m).join(" + ");
    track({ event: "merger_create", meta: [...draft].sort().join("+").slice(0, 40) });
    playSfx("list.merge");

    setScenario((s) => {
      const memberShares: Record<number, Record<string, number>> = {};
      const nextDistricts: Record<number, { shares: Record<string, number>; turnout: number }> = {};
      const retention = 0.85;

      for (const d of DISTRICTS) {
        const currentSt = s.districts[d.id] ?? { shares: { ...d.base }, turnout: BASE_TURNOUT };
        const dMembers: Record<string, number> = {};
        let joint = 0;
        for (const mid of draft) {
          const val = currentSt.shares[mid] ?? d.base[mid] ?? 0;
          dMembers[mid] = val;
          joint += val;
        }
        memberShares[d.id] = dMembers;

        const kept = Math.round(joint * retention * 10) / 10;
        const lost = Math.round((joint - kept) * 10) / 10;

        const nextShares = { ...currentSt.shares, [id]: kept };
        for (const mid of draft) {
          delete nextShares[mid];
        }
        if (!(s.independentSupport ?? true) && nextShares["inne"] != null) {
          nextShares["inne"] = Math.round((nextShares["inne"] + lost) * 10) / 10;
        }
        nextDistricts[d.id] = { ...currentSt, shares: nextShares };
      }

      let sensSum = 0;
      for (const mid of draft) {
        sensSum += s.parties[mid]?.turnoutSensitivity ?? PARTY_MAP[mid]?.turnoutSensitivity ?? 0;
      }
      const mergerSens = draft.length > 0 ? Math.round((sensSum / draft.length) * 100) / 100 : 0;

      return {
        ...s,
        districts: nextDistricts,
        mergers: [
          ...(s.mergers ?? []),
          {
            id,
            name,
            short: name.slice(0, 10),
            color: first?.color ?? "#475569",
            members: draft,
            retention: 85,
            memberShares,
          },
        ],
        parties: { ...s.parties, [id]: { threshold: 8, turnoutSensitivity: mergerSens, enabled: true } },
        coalitions: s.coalitions.map((c) =>
          c.members.some((m) => draft.includes(m))
            ? { ...c, members: [...c.members.filter((m) => !draft.includes(m)), id] }
            : c,
        ),
      };
    });
    setDraft([]);
  };

  const patchMerger = (id: string, patch: Partial<MergerDef>) =>
    setScenario((s) => {
      let nextDistricts = s.districts;
      const targetMerger = s.mergers?.find((m) => m.id === id);
      if (targetMerger && patch.retention != null && patch.retention !== targetMerger.retention) {
        const oldR = Math.max(1, targetMerger.retention);
        const newR = patch.retention;
        const factor = newR / oldR;
        nextDistricts = Object.fromEntries(
          Object.entries(s.districts).map(([did, dst]) => {
            const currentVal = dst.shares[id] ?? 0;
            const newVal = Math.round(currentVal * factor * 10) / 10;
            const diff = newVal - currentVal;
            const nextShares = { ...dst.shares, [id]: newVal };
            if (!(s.independentSupport ?? true) && nextShares["inne"] != null) {
              nextShares["inne"] = Math.max(0, Math.round((nextShares["inne"] - diff) * 10) / 10);
            }
            return [did, { ...dst, shares: nextShares }];
          }),
        );
      }
      return {
        ...s,
        districts: nextDistricts,
        mergers: (s.mergers ?? []).map((m) => (m.id === id ? { ...m, ...patch } : m)),
      };
    });

  const candidates = mergeableParties();

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="panel p-5" aria-labelledby="custom-parties-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="custom-parties-title" className="font-display text-xl font-bold text-ink">{tr("Własne partie")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {tr("Dodaj nowe ugrupowanie, a potem ustaw jego poparcie suwakiem w wyniku ogólnokrajowym lub w wybranym okręgu na mapie.")}</p>
          </div>
          <Button onClick={addParty} variant="outline" className="min-h-11">
            <Plus className="mr-1.5 h-4 w-4" /> {tr("Dodaj partię")}</Button>
        </div>

        <div className="mt-4 rounded-lg border border-border/70 bg-surface-strong/35 p-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs font-semibold text-ink">{tr("Sugerowane partie")}</p>
            <p className="text-[11px] text-muted-foreground">
              {tr("Kliknij, aby dodać z gotowym logotypem.")}
            </p>
          </div>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SUGGESTED_CUSTOM_PARTIES.map((preset) => {
              const added = custom.some((c) => c.id === preset.id);
              return (
                <button
                  key={preset.id}
                  type="button"
                  disabled={added}
                  onClick={() => addSuggestedParty(preset)}
                  className={`flex min-h-12 w-full items-center gap-2.5 rounded-md border px-2.5 py-1.5 text-left transition-colors ${
                    added
                      ? "cursor-default border-border/60 bg-muted/60 text-muted-foreground"
                      : "border-border bg-surface text-ink hover:border-ink/35 hover:bg-muted/40"
                  }`}
                >
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded bg-surface ring-1 ring-border">
                    <img
                      src={preset.logo}
                      alt={preset.name}
                      width={32}
                      height={32}
                      decoding="async"
                      loading="lazy"
                      className="h-full w-full object-contain p-[2px]"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold leading-tight">
                      {preset.name}
                    </span>
                    <span className="block truncate text-[11px] leading-tight text-muted-foreground">
                      {preset.note ? tr(preset.note) : preset.short}
                    </span>
                  </span>
                  {added ? (
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-muted-foreground">
                      <Check className="h-3.5 w-3.5" />
                      {tr("Dodano")}
                    </span>
                  ) : (
                    <Plus className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {custom.length === 0 ? (
            <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">{tr("Nie dodano jeszcze własnych partii.")}</p>
          ) : null}
          {custom.map((c) => (
            <div key={c.id} className="space-y-2 rounded-lg border border-border/70 p-3">
              <div className="flex items-center gap-2">
                <PartyLogo id={c.id} size={32} />
                <span className="truncate text-sm font-semibold">{c.name}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="ml-auto min-h-11 min-w-11"
                  aria-label={`Usuń partię ${c.name}`}
                  onClick={() => removeEntity(c.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <IdentityFields item={c} onPatch={(patch) => patchParty(c.id, patch)} />
              <LogoPicker id={c.id} label={c.name} onDone={onLogoChange} />
            </div>
          ))}
        </div>
      </section>

      <section className="panel p-5" aria-labelledby="mergers-title">
        <h2 id="mergers-title" className="font-display text-xl font-bold text-ink">{tr("Wspólne listy")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {tr("Połącz partie w jeden komitet. Ich poparcie się sumuje, a suwak określa, jaka część wyborców zostaje przy wspólnej liście.")}</p>

        <div className="mt-4 rounded-lg border border-dashed border-border p-3">
          <p className="text-xs font-semibold text-muted-foreground">{tr("Wybierz partie do połączenia")}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {candidates.map((p) => {
              const on = draft.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setDraft((d) => (on ? d.filter((x) => x !== p.id) : [...d, p.id]))}
                  className={`flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
                    on ? "border-transparent text-white" : "border-border bg-surface text-muted-foreground hover:border-ink/30"
                  }`}
                  style={on ? { background: p.color } : undefined}
                >
                  <PartyLogo id={p.id} size={16} /> {p.short}
                </button>
              );
            })}
          </div>
          <Button onClick={createMerger} className="mt-3 min-h-11" disabled={draft.length < 2}>
            <Plus className="mr-1.5 h-4 w-4" /> {tr("Utwórz wspólną listę")}</Button>
        </div>

        <div className="mt-4 space-y-3">
          {mergers.map((m) => (
            <div key={m.id} className="space-y-3 rounded-lg border border-border/70 p-3">
              <div className="flex items-center gap-2">
                <PartyLogo id={m.id} size={32} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{m.name}</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {m.members.map((x) => PARTY_MAP[x]?.short ?? x).join(" + ")}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="ml-auto min-h-11 min-w-11"
                  aria-label={`Rozwiąż listę ${m.name}`}
                  onClick={() => removeEntity(m.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <IdentityFields item={m} onPatch={(patch) => patchMerger(m.id, patch)} />
              <LogoPicker id={m.id} label={m.name} onDone={onLogoChange} />
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold">{tr("Zachowane poparcie")}</span>
                  <span className="num text-sm font-bold text-primary">{m.retention}%</span>
                </div>
                <Slider
                  className="mt-2"
                  min={50}
                  max={100}
                  step={1}
                  value={[m.retention]}
                  aria-label={`Zachowane poparcie listy ${m.name}`}
                  onValueChange={([v = 85]) => patchMerger(m.id, { retention: v })}
                />
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {tr("Pozostałe")}{100 - m.retention}{tr("% wyborców partii składowych przechodzi do innych komitetów.")} </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="text-xs text-muted-foreground lg:col-span-2">
        {tr("Własne partie i listy zapisują się w bibliotece, w pobieranym pliku i w linkach. Wgrane obrazki zostają tylko w tej przeglądarce (logotypy sugerowanych partii są wbudowane).")}</p>
    </div>
  );
}
