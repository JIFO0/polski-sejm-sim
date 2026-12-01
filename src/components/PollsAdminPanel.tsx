import { useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileUp,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  formatPolishDate,
  setRuntimePollsState,
  type Poll,
} from "@/lib/poll-average";
import {
  POLLS_CSV_TEMPLATE,
  POLLS_JSON_TEMPLATE,
  parsePollsImportText,
  pollsToCsv,
} from "@/lib/poll-import";
import {
  deleteManagedPollFn,
  resetManagedPollsFn,
  updateLastPollsUpdateFn,
  upsertPollsFn,
  type MergedPollsPayload,
} from "@/lib/polls.functions";

interface OwnerCreds {
  login: string;
  key: string;
  securityKey?: string;
}

function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Warsaw",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function PollsAdminPanel({
  creds,
  state,
  onStateChange,
}: {
  creds: OwnerCreds;
  state: MergedPollsPayload;
  onStateChange: (next: MergedPollsPayload) => void;
}) {
  const upsertPolls = useServerFn(upsertPollsFn);
  const updateDate = useServerFn(updateLastPollsUpdateFn);
  const deletePoll = useServerFn(deleteManagedPollFn);
  const resetOverrides = useServerFn(resetManagedPollsFn);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const [checkDateInput, setCheckDateInput] = useState(state.lastPollsUpdate);
  const [savingDate, setSavingDate] = useState(false);

  const [rawText, setRawText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [alsoUpdateDate, setAlsoUpdateDate] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const parsed = useMemo(() => {
    if (!rawText.trim()) return null;
    return parsePollsImportText(rawText);
  }, [rawText]);

  const customSet = useMemo(() => new Set(state.customIds), [state.customIds]);

  const filteredPolls = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return state.polls;
    return state.polls.filter((p) =>
      `${p.id} ${p.institute ?? ""} ${p.commissioner ?? ""} ${p.publicationTitle ?? ""}`
        .toLowerCase()
        .includes(q),
    );
  }, [search, state.polls]);

  const syncState = (res: MergedPollsPayload) => {
    onStateChange(res);
    setCheckDateInput(res.lastPollsUpdate);
    setRuntimePollsState(res.polls, res.lastPollsUpdate);
  };

  const handleFile = async (file: File) => {
    const content = await file.text();
    setFileName(file.name);
    setRawText(content);
  };

  const handleSaveDate = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(checkDateInput)) {
      toast.error("Podaj datę w formacie RRRR-MM-DD.");
      return;
    }
    setSavingDate(true);
    try {
      const res = await updateDate({
        data: { ...creds, date: checkDateInput },
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      syncState(res);
      toast.success(`Zaktualizowano datę sprawdzenia sondaży na ${checkDateInput}.`);
    } catch {
      toast.error("Nie udało się zapisać daty.");
    } finally {
      setSavingDate(false);
    }
  };

  const handleImportSubmit = async () => {
    if (!parsed || !parsed.ok || parsed.polls.length === 0) return;
    setSubmitting(true);
    try {
      const targetDate = parsed.lastPollsUpdate ?? (alsoUpdateDate ? todayIso() : null);
      const res = await upsertPolls({
        data: {
          ...creds,
          polls: parsed.polls,
          ...(targetDate ? { lastPollsUpdate: targetDate } : {}),
        },
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      syncState(res);
      toast.success(
        `Zapisano ${res.count} ${res.count === 1 ? "sondaż" : "sondaży"} w bazie serwera${
          targetDate ? ` i ustawiono datę na ${targetDate}` : ""
        }.`,
      );
      setRawText("");
      setFileName(null);
    } catch {
      toast.error("Błąd podczas zapisywania sondaży na serwerze.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePoll = async (poll: Poll) => {
    if (!window.confirm(`Usunąć sondaż „${poll.id}” z aktywnego zbioru na stronie?`)) return;
    setBusyId(poll.id);
    try {
      const res = await deletePoll({ data: { ...creds, id: poll.id } });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      syncState(res);
      toast.success(`Usunięto sondaż ${poll.id}.`);
    } catch {
      toast.error("Nie udało się usunąć sondażu.");
    } finally {
      setBusyId(null);
    }
  };

  const handleResetAll = async () => {
    if (
      !window.confirm(
        "Przywrócić zbiór sondaży i datę sprawdzenia do stanu z pliku polls.json (usunie wpisy wgrane przez panel)?",
      )
    ) {
      return;
    }
    setSubmitting(true);
    try {
      const res = await resetOverrides({ data: creds });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      syncState(res);
      toast.success("Przywrócono domyślny stan sondaży z repozytorium.");
    } catch {
      toast.error("Nie udało się przywrócić domyślnych sondaży.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-ink flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" /> Zarządzanie sondażami (CSV / JSON)
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Wgrywaj nowe badania bez przebudowywania serwera — zmiany zapisują się w bazie SQLite i od razu aktualizują średnią na stronie głównej oraz na <code>/sondaze</code>.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => downloadTextFile("szablon-sondaze.csv", POLLS_CSV_TEMPLATE, "text/csv;charset=utf-8")}
            className="text-xs"
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> Szablon CSV
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => downloadTextFile("szablon-sondaze.json", POLLS_JSON_TEMPLATE, "application/json")}
            className="text-xs"
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> Szablon JSON
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              downloadTextFile(
                `polls-${state.lastPollsUpdate}.json`,
                JSON.stringify(state.polls, null, 2),
                "application/json",
              )
            }
            className="text-xs"
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> Eksportuj aktualne JSON ({state.polls.length})
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              downloadTextFile(`polls-${state.lastPollsUpdate}.csv`, pollsToCsv(state.polls), "text/csv;charset=utf-8")
            }
            className="text-xs"
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> Eksportuj CSV
          </Button>
        </div>
      </div>

      {/* Data ostatniego sprawdzenia sondaży */}
      <div className="rounded-lg border border-border bg-surface/60 p-4 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-ink flex items-center gap-1.5">
            <CalendarCheck className="h-4 w-4 text-primary" /> Data ostatniego sprawdzenia sondaży
          </p>
          <p className="text-xs text-muted-foreground">
            Aktualnie wyświetlana na stronie:{" "}
            <strong className="text-ink">{formatPolishDate(state.lastPollsUpdate)}</strong> (
            <code>{state.lastPollsUpdate}</code>) · baza z kodu: <code>{state.repoLastUpdate}</code>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="date"
            value={checkDateInput}
            onChange={(e) => setCheckDateInput(e.target.value)}
            className="w-40 h-8 text-xs"
            aria-label="Data ostatniego sprawdzenia sondaży"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCheckDateInput(todayIso())}
            className="h-8 text-xs"
          >
            Dzisiaj
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSaveDate}
            disabled={savingDate}
            className="h-8 text-xs"
          >
            {savingDate ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : null}
            Zapisz datę
          </Button>
        </div>
      </div>

      {/* Upload pliku lub wklejenie CSV / JSON */}
      <div className="space-y-3 rounded-lg border border-dashed border-border/90 bg-card/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
              <Upload className="mr-1.5 h-3.5 w-3.5" /> Wybierz plik CSV lub JSON
            </Button>
            {fileName ? (
              <span className="text-xs text-muted-foreground">
                Plik: <strong className="text-ink">{fileName}</strong>
              </span>
            ) : null}
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.json,text/csv,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFile(f);
                e.target.value = "";
              }}
            />
          </div>
          {rawText ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={() => {
                setRawText("");
                setFileName(null);
              }}
            >
              Wyczyść podgląd
            </Button>
          ) : null}
        </div>

        <Textarea
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          rows={5}
          placeholder="Wczytaj plik .csv / .json przyciskiem wyżej albo wklej tutaj dane CSV (separator ; lub ,) lub JSON..."
          className="font-mono text-xs"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
            <Checkbox
              checked={alsoUpdateDate}
              onCheckedChange={(v) => setAlsoUpdateDate(Boolean(v))}
            />
            <span>Zaktualizuj datę sprawdzenia sondaży na dzisiejszą ({todayIso()}) przy imporcie</span>
          </label>
          <Button
            type="button"
            size="sm"
            disabled={!parsed?.ok || submitting}
            onClick={handleImportSubmit}
          >
            {submitting ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileUp className="mr-1.5 h-3.5 w-3.5" />
            )}
            Wgraj {parsed?.ok ? `(${parsed.polls.length})` : ""} na serwer
          </Button>
        </div>

        {parsed && !parsed.ok ? (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4" /> Błąd walidacji ({parsed.format.toUpperCase()})
            </p>
            {parsed.errors.map((err, i) => (
              <p key={i}>{err}</p>
            ))}
          </div>
        ) : null}

        {parsed && parsed.ok ? (
          <div className="space-y-2 rounded-md border border-emerald-500/30 bg-emerald-500/5 p-3">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> Poprawnie rozpoznano {parsed.polls.length}{" "}
              {parsed.polls.length === 1 ? "sondaż" : "sondaży"} ({parsed.format.toUpperCase()})
              {parsed.lastPollsUpdate ? ` · data z pliku: ${parsed.lastPollsUpdate}` : ""}
            </p>
            {parsed.warnings.length > 0 ? (
              <ul className="list-disc pl-5 text-[11px] text-amber-600 dark:text-amber-400">
                {parsed.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            ) : null}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px]">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-1 pr-2">ID</th>
                    <th className="py-1 pr-2">Ośrodek</th>
                    <th className="py-1 pr-2">Publikacja</th>
                    <th className="py-1 pr-2">N</th>
                    <th className="py-1 pr-2">Metoda</th>
                    <th className="py-1 pr-2">KO / PiS / Konf</th>
                  </tr>
                </thead>
                <tbody>
                  {parsed.polls.map((p) => (
                    <tr key={p.id} className="border-b border-border/50">
                      <td className="py-1 pr-2 font-mono">{p.id}</td>
                      <td className="py-1 pr-2">{p.institute ?? "—"}</td>
                      <td className="py-1 pr-2 num">{p.publishedAt ?? "—"}</td>
                      <td className="py-1 pr-2 num">{p.sampleSize ?? "—"}</td>
                      <td className="py-1 pr-2">{p.method ?? "—"}</td>
                      <td className="py-1 pr-2 num">
                        {p.results?.ko ?? "-"}% / {p.results?.pis ?? "-"}% / {p.results?.konf ?? "-"}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>

      {/* Lista aktywnych sondaży na serwerze */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
              Aktywne sondaże w bazie ({state.polls.length})
            </h3>
            {state.customIds.length > 0 || state.deletedIds.length > 0 ? (
              <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                +{state.customIds.length} w SQLite / -{state.deletedIds.length} usuniętych
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtruj po ID lub ośrodku..."
              className="h-7 w-52 text-xs"
            />
            {state.customIds.length > 0 || state.deletedIds.length > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetAll}
                disabled={submitting}
                className="h-7 text-xs"
              >
                <RotateCcw className="mr-1 h-3 w-3" /> Przywróć z repo
              </Button>
            ) : null}
          </div>
        </div>

        <div className="max-h-72 overflow-y-auto rounded-lg border border-border divide-y divide-border/70">
          {filteredPolls.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-muted/30"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono font-semibold text-ink">{p.id}</span>
                  {customSet.has(p.id) ? (
                    <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                      SQLite
                    </span>
                  ) : null}
                  <span className="text-muted-foreground">· {p.institute ?? "—"}</span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Publikacja: {p.publishedAt ?? "brak"} · N={p.sampleSize ?? "?"} · {p.method ?? "?"} ·
                  KO {p.results?.ko ?? "-"}%, PiS {p.results?.pis ?? "-"}%
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {p.sourceUrl ? (
                  <a
                    href={p.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline px-1.5"
                  >
                    Źródło <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive hover:text-destructive"
                  disabled={busyId === p.id}
                  onClick={() => handleDeletePoll(p)}
                  title={`Usuń ${p.id}`}
                >
                  {busyId === p.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
