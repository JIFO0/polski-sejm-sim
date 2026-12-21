import { useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import "maplibre-gl/dist/maplibre-gl.css";
import { Maximize2, Minus, Plus } from "lucide-react";
import { PARTY_MAP } from "@/data/parties";
import { useDarkTheme } from "@/components/ThemeToggle";
import type { SenateDistrictResult, SenateSimulationResult } from "@/lib/senate-simulation";

export type SenateMapMode = "winner" | "margin" | "party" | "diff";

const POLAND_CENTER: [number, number] = [19.14, 51.92];
const POLAND_FIT_BOUNDS: [[number, number], [number, number]] = [
  [14.07, 48.98],
  [24.2, 54.86],
];
const POLAND_MAX_BOUNDS: [[number, number], [number, number]] = [
  [11.5, 47.4],
  [26.8, 56.3],
];

const SPLIT_CITY_GROUPS = [
  { label: "Warszawa", ids: [42, 43, 44, 45] },
  { label: "Kraków", ids: [32, 33] },
  { label: "Łódź", ids: [23, 24] },
  { label: "Wrocław", ids: [7, 8] },
] as const;

function mixColor(hex: string, amount: number, dark: boolean): string {
  const h = hex.replace("#", "");
  if (h.length !== 6) return dark ? "#334155" : "#E2E8F0";
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const target = dark ? 22 : 255;
  const w = (v: number) => Math.round(v + (target - v) * (1 - amount));
  return `rgb(${w(r)}, ${w(g)}, ${w(b)})`;
}

function marginColor(d: SenateDistrictResult, dark: boolean): string {
  if (d.tier === "tossup") return dark ? "#F59E0B" : "#FBBF24";
  if (d.tier === "lean") return mixColor(d.winnerColor, 0.55, dark);
  if (d.tier === "likely") return mixColor(d.winnerColor, 0.78, dark);
  return mixColor(d.winnerColor, 0.96, dark);
}

interface RawCountyFeature {
  type: "Feature";
  properties: {
    name: string;
    senateId: number;
    senateIds: number[];
    isSplit: boolean;
  };
  geometry: GeoJSON.Geometry;
}

export function SenateMap({
  result,
  compareResult,
  mode,
  selectedId,
  onSelect,
}: {
  result: SenateSimulationResult;
  compareResult?: SenateSimulationResult | null;
  mode: SenateMapMode;
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const dark = useDarkTheme();
  const [rawGeo, setRawGeo] = useState<RawCountyFeature[] | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/geo/senat-100.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: { features: RawCountyFeature[] }) => {
        if (active) setRawGeo(json.features ?? []);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const byId = useMemo(
    () => Object.fromEntries(result.districts.map((d) => [d.id, d])),
    [result],
  );
  const compareById = useMemo(
    () =>
      compareResult
        ? Object.fromEntries(compareResult.districts.map((d) => [d.id, d]))
        : null,
    [compareResult],
  );

  const geojson = useMemo(() => {
    if (!rawGeo) return null;
    const features = rawGeo.map((f) => {
      const sid = f.properties.senateId;
      const d = byId[sid];
      const c = compareById?.[sid];
      let fill = dark ? "#334155" : "#CBD5E1";
      let opacity = 0.9;

      if (d) {
        if (mode === "winner") {
          fill = mixColor(d.winnerColor, d.marginPp > 15 ? 0.95 : d.marginPp > 6 ? 0.78 : 0.62, dark);
        } else if (mode === "party") {
          fill = PARTY_MAP[d.winnerPartyId]?.color ?? d.winnerColor;
        } else if (mode === "margin") {
          fill = marginColor(d, dark);
        } else if (mode === "diff" && c) {
          if (d.winnerId !== c.winnerId) {
            fill = d.winnerColor;
            opacity = 0.98;
          } else {
            fill = dark ? "#1E293B" : "#E2E8F0";
            opacity = 0.55;
          }
        }
      }

      if (f.properties.isSplit && mode === "diff" && compareById) {
        const changedAny = f.properties.senateIds.some(
          (id) => byId[id]?.winnerId !== compareById[id]?.winnerId,
        );
        if (changedAny) {
          fill = "#F59E0B";
          opacity = 0.95;
        }
      }

      return {
        type: "Feature" as const,
        id: sid,
        properties: {
          ...f.properties,
          fill,
          opacity,
          isSelected:
            selectedId != null &&
            (f.properties.senateId === selectedId || f.properties.senateIds.includes(selectedId)),
        },
        geometry: f.geometry,
      };
    });
    return { type: "FeatureCollection" as const, features };
  }, [rawGeo, byId, compareById, mode, dark, selectedId]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    if ("setWorkerUrl" in maplibregl && typeof maplibregl.setWorkerUrl === "function") {
      maplibregl.setWorkerUrl(maplibreWorkerUrl);
    }
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {},
        layers: [
          {
            id: "bg",
            type: "background",
            paint: { "background-color": dark ? "#0B1120" : "#F8FAFC" },
          },
        ],
      },
      center: POLAND_CENTER,
      zoom: 4.5,
      minZoom: 3.5,
      maxZoom: 9.5,
      maxBounds: POLAND_MAX_BOUNDS,
      attributionControl: false,
    });
    mapRef.current = map;

    const fitAll = (duration = 0) => {
      map.fitBounds(POLAND_FIT_BOUNDS, { padding: 20, duration });
    };

    const ro = new ResizeObserver(() => {
      map.resize();
      fitAll(0);
    });
    ro.observe(containerRef.current);

    map.on("load", () => {
      fitAll(0);
      map.addSource("senate-counties", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: "senate-fill",
        type: "fill",
        source: "senate-counties",
        paint: {
          "fill-color": ["get", "fill"],
          "fill-opacity": ["get", "opacity"],
        },
      });
      map.addLayer({
        id: "senate-line",
        type: "line",
        source: "senate-counties",
        paint: {
          "line-color": dark ? "rgba(15,23,42,0.55)" : "rgba(255,255,255,0.65)",
          "line-width": 0.45,
        },
      });
      map.addLayer({
        id: "senate-selected",
        type: "line",
        source: "senate-counties",
        filter: ["==", ["get", "isSelected"], true],
        paint: {
          "line-color": dark ? "#F8FAFC" : "#0F172A",
          "line-width": 2.2,
        },
      });

      map.on("mousemove", "senate-fill", (e) => {
        const feat = e.features?.[0];
        const sid = Number(feat?.properties?.["senateId"]);
        if (Number.isFinite(sid) && sid > 0) {
          setHoveredId(sid);
          map.getCanvas().style.cursor = "pointer";
        }
      });
      map.on("mouseleave", "senate-fill", () => {
        setHoveredId(null);
        map.getCanvas().style.cursor = "";
      });
      map.on("click", "senate-fill", (e) => {
        const feat = e.features?.[0];
        const sid = Number(feat?.properties?.["senateId"]);
        if (Number.isFinite(sid) && sid > 0) {
          onSelectRef.current(sid);
        }
      });
    });

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, [dark]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !geojson) return;
    const update = () => {
      const src = map.getSource("senate-counties") as maplibregl.GeoJSONSource | undefined;
      if (src) src.setData(geojson);
    };
    if (map.isStyleLoaded()) update();
    else map.once("load", update);
  }, [geojson]);

  const hovered = hoveredId ? byId[hoveredId] : null;
  const hoveredCompare = hoveredId && compareById ? compareById[hoveredId] : null;

  return (
    <div className="space-y-3">
      <div className="relative h-[460px] w-full overflow-hidden rounded-xl border border-border bg-surface sm:h-[560px] lg:h-[620px]">
        <div ref={containerRef} className="h-full w-full" />

        {loadError ? (
          <div className="absolute inset-0 flex items-center justify-center bg-surface/90 p-4 text-xs text-muted-foreground">
            Nie udało się wczytać geometrii 100 okręgów senackich (/geo/senat-100.json).
          </div>
        ) : !rawGeo ? (
          <div className="absolute inset-0 flex items-center justify-center bg-surface/70 text-xs text-muted-foreground">
            Wczytywanie mapy 100 JOW...
          </div>
        ) : null}

        {/* Zoom controls */}
        <div className="absolute right-3 top-3 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface/90 text-ink shadow-sm backdrop-blur hover:bg-muted"
            aria-label="Przybliż mapę"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface/90 text-ink shadow-sm backdrop-blur hover:bg-muted"
            aria-label="Oddal mapę"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              mapRef.current?.fitBounds(POLAND_FIT_BOUNDS, { padding: 20, duration: 350 })
            }
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface/90 text-ink shadow-sm backdrop-blur hover:bg-muted"
            aria-label="Resetuj widok mapy"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Hover card */}
        {hovered ? (
          <div className="pointer-events-none absolute bottom-3 left-3 max-w-xs rounded-lg border border-border bg-surface/95 p-3 text-xs shadow-lg backdrop-blur">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold text-ink">
                Okręg nr {hovered.id}
                {hovered.hasAbroad ? " (+ zagranica)" : ""}
              </span>
              <span
                className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-white"
                style={{ background: hovered.winnerColor }}
              >
                {hovered.winnerLabel}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground line-clamp-1">{hovered.name}</p>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between gap-4">
                <span className="text-ink font-medium">
                  1. {hovered.winnerLabel} ({PARTY_MAP[hovered.winnerPartyId]?.short ?? hovered.winnerPartyId})
                </span>
                <span className="num font-bold text-ink">{hovered.winnerShare.toFixed(1)}%</span>
              </div>
              {hovered.runnerUpLabel ? (
                <div className="flex justify-between gap-4 text-muted-foreground">
                  <span>2. {hovered.runnerUpLabel}</span>
                  <span className="num">{hovered.runnerUpShare.toFixed(1)}%</span>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-border/60 pt-1 text-[11px]">
                <span className="text-muted-foreground">Przewaga:</span>
                <span className="num font-semibold text-primary">
                  +{hovered.marginPp.toFixed(1)} p.p. (~{hovered.marginVotes.toLocaleString("pl-PL")} gł.)
                </span>
              </div>
              {mode === "diff" && hoveredCompare ? (
                <div className="text-[11px] text-muted-foreground">
                  W scenariuszu B:{" "}
                  <strong className="text-ink">{hoveredCompare.winnerLabel}</strong>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {/* Szybki wybór okręgów w 4 dzielonych miastach */}
      <div className="rounded-lg border border-border/70 bg-surface/70 p-3">
        <p className="text-[11px] font-semibold text-muted-foreground mb-2">
          Miasta podzielone na więcej niż 1 okręg senacki (kliknij konkretny JOW):
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {SPLIT_CITY_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-wrap items-center gap-1">
              <span className="text-[11px] font-semibold text-ink mr-0.5">{group.label}:</span>
              {group.ids.map((id) => {
                const d = byId[id];
                const active = selectedId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelect(id)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      active
                        ? "border-primary bg-primary/15 text-ink"
                        : "border-border bg-background/70 text-muted-foreground hover:text-ink"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: d?.winnerColor ?? "#64748B" }}
                    />
                    <span>
                      {id}
                      {id === 44 ? " (zagr.)" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
