import { Link } from "@tanstack/react-router";
import { useLanguage, useTranslation } from "@/lib/i18n";

/**
 * Wspólna, przejrzysta stopka serwisu (bez separatorów kropek, pogrupowana tematycznie).
 */
export function SiteFooter({ className = "" }: { className?: string }) {
  const tr = useTranslation();
  const en = useLanguage() === "en";

  return (
    <footer
      className={`border-t border-border bg-background/90 px-5 py-8 text-xs leading-relaxed text-muted-foreground ${className}`}
    >
      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl space-y-2">
          <p className="font-display text-sm font-bold text-ink">
            SejmSim<span className="text-primary">.pl</span>
          </p>
          <p>
            {tr(
              "SejmSim jest niekomercyjnym serwisem obywatelskim. Średnią sondażową liczy sam z badań wpisanych w zbiorze, z podaniem źródła. Mandaty liczone są metodą D'Hondta osobno w każdym z 41 okręgów, z progami od głosów w skali kraju. Liczba uprawnionych w okręgu jest przybliżana proporcjonalnie do liczby mandatów. To symulacja scenariuszy, nie sondaż i nie prognoza. W ciszy wyborczej nie publikujemy nowych wyników.",
            )}
          </p>
          <p className="text-[11px] text-muted-foreground/85">
            {tr("Logotypy partii pochodzą z Wikimedia Commons i należą do ich właścicieli.")}
          </p>
        </div>

        <nav
          aria-label={en ? "Footer navigation" : "Nawigacja w stopce"}
          className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3 shrink-0"
        >
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/80">
              {en ? "Polls & Data" : "Sondaże i dane"}
            </p>
            <ul className="space-y-1.5">
              <li>
                <Link to="/sondaze" className="text-primary hover:underline">
                  {tr("Sondaże i historia badań")}
                </Link>
              </li>
              <li>
                <Link to="/zrodla" className="text-primary hover:underline">
                  {tr("Źródła i metodologia")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/80">
              {en ? "Electoral System" : "Ordynacja"}
            </p>
            <ul className="space-y-1.5">
              <li>
                <Link to="/metoda-dhondta" className="text-primary hover:underline">
                  {tr("Kalkulator i metoda D'Hondta")}
                </Link>
              </li>
              <li>
                <Link to="/korekta-okregow" className="text-primary hover:underline">
                  {tr("Korekta okręgów (wniosek PKW)")}
                </Link>
              </li>
              <li>
                <Link to="/senat" className="text-primary hover:underline">
                  {tr("Senat (100 JOW) i pakty")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/80">
              {en ? "Project" : "Projekt"}
            </p>
            <ul className="space-y-1.5">
              <li>
                <Link to="/o-projekcie" className="text-primary hover:underline">
                  {tr("O projekcie")}
                </Link>
              </li>
              <li>
                <Link to="/polityka-prywatnosci" className="text-primary hover:underline">
                  {tr("Polityka prywatności")}
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </div>
    </footer>
  );
}
