import { useTranslation } from "@/lib/i18n";
import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BarChart3,
  ExternalLink,
  Globe,
  Mail,
  MapPinned,
  Play,
  Save,
  UsersRound,
} from "lucide-react";

import { FeedbackDialog } from "@/components/FeedbackDialog";
import { FloatingNav } from "@/components/FloatingNav";
import { ParticleField } from "@/components/ParticleField";
import { SiteFooter } from "@/components/SiteFooter";
import { SupportButton } from "@/components/SupportButton";
import { Button } from "@/components/ui/button";
import { AccessibilityMenu } from "@/components/AccessibilityMenu";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { track, trackPageViewOncePerSession } from "@/lib/analytics";

const TITLE = "O projekcie i twórcy | SejmSim 2027 (sejmsim.pl) | Iwo Laskowski";
const DESCRIPTION =
  "Poznaj historię SejmSim (sejmsim.pl) oraz twórcę projektu Iwo Laskowskiego (@jifo). Dowiedz się, jak działa kalkulator mandatów Sejmu i symulator ordynacji wyborczej.";

export const Route = createFileRoute("/o-projekcie")({
  staticData: { sitemap: true },
  head: () => ({
    links: [{ rel: "canonical", href: "https://sejmsim.pl/o-projekcie" }],
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://sejmsim.pl/o-projekcie" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
  }),
  component: AboutProject,
});

const features = [
  {
    icon: MapPinned,
    title: "41 okręgów wyborczych",
    text: "W każdym okręgu można edytować poparcie i frekwencję, aby dokładnie stwierdzić które regiony mają znaczenie przy naszym scenariuszu.",
  },
  {
    icon: BarChart3,
    title: "Mandaty metodą D'Hondta",
    text: "Progi wyborcze (5% i 8%) oraz wielkość samych ugrupowań bardzo mocno wpływa na finalny układ koalicyjny, co jest tutaj ilustrowane.",
  },
  {
    icon: UsersRound,
    title: "Frekwencja i koalicje",
    text: "Narzędzie umożliwia testowanie frekwencji i jej wpływu na wynik i badanie, jakie zmienia to dynamikę tworzenia koalicji.",
  },
  {
    icon: Save,
    title: "Własne scenariusze",
    text: "Istnieje możliwość zapisywania własnych wariantów, pobieranie plików JSON i udostępnianie swoich analiz przez bezpośredni link.",
  },
];

function AboutProject() {
  const tr = useTranslation();
  useEffect(() => {
    trackPageViewOncePerSession();
    track({ event: "about_view" });
  }, []);

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <ParticleField className="pointer-events-none fixed inset-0 z-0 h-dvh w-screen" />
      <FloatingNav mode="about" />

      {/* Górny pasek nawigacji */}
      <header className="relative z-10 border-b border-border bg-surface/80 backdrop-blur-sm">
        <nav
          className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3 sm:px-5 sm:py-3.5"
          aria-label="Nawigacja strony O projekcie"
        >
          <Button variant="ghost" size="sm" asChild className="h-9 px-2.5 sm:px-3">
            <Link to="/" title={tr("Wróć do symulatora")} aria-label={tr("Wróć do symulatora")}>
              <ArrowLeft className="h-4 w-4 sm:mr-1.5 shrink-0" />
              <span className="hidden sm:inline">{tr("Wróć do symulatora")}</span>
            </Link>
          </Button>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <FeedbackDialog />
            <Button variant="outline" size="sm" asChild className="h-9 px-2.5 sm:px-3">
              <a
                href="https://jifo.dev/#kontakt"
                target="_blank"
                rel="noreferrer"
                title={tr("Kontakt")}
                aria-label={tr("Kontakt")}
                onClick={() => track({ event: "contact_click" })}
              >
                <span className="hidden sm:inline">{tr("Kontakt")}</span>
                <ExternalLink className="h-3.5 w-3.5 sm:ml-1 shrink-0" />
              </a>
            </Button>
            <SupportButton size="sm" />
            <AccessibilityMenu />
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-4xl space-y-12 px-5 py-8 md:py-12">
        <article className="space-y-12">
          {/* GŁÓWNA HISTORIA / MOTYWACJA (naturalny, bezpośredni język) */}
          <header className="space-y-4">
            <p className="eyebrow">{tr("Dlaczego powstał SejmSim")}</p>
            <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl md:text-5xl">
              {tr("O półokręgu (sejmowym) decydują okręgi (wyborcze)")}</h1>
            <div className="space-y-4 text-base leading-relaxed text-muted-foreground md:text-lg">
              <p>
                {tr("Cześć, nazywam się")}<strong>Iwo Laskowski</strong>.
              </p>
              <p>
                {tr("Pomysł na SejmSim zrodził się z dyskusji z przyjacielem o kolejnych sondażach i prospektach na najbliższe wybory. Niestety nie było za bardzo narzędzia które w łatwy i wygodny sposób dawało możliwość na edycję wszystkich parametrów. Inna sprawa jest też taka, że w mediach widzimy zasadniczo głównie słupki z poparciem ogólnokrajowym, a niekoniecznie skupiamy się na poszczególnych konkretnych okręgach, które mają wbrew pozorom bardzo duże znaczenie.")}</p>
              <p>
                {tr("O mandatach decydują")} <strong>{tr("41 okręgów wyborczych")}</strong>{tr(", lokalna frekwencja oraz metoda D'Hondta, która premiuje silniejsze ugrupowania, a mniejsze partie zepchnąć pod próg. Różnica 1–2 punktów procentowych w odpowiednich regionach może przesądzić o tym, kto ma większość 231 posłów, a kto ląduje w opozycji. Celem tego narzędzia jest to uświadomić.")} </p>
              <p>
                {tr("Jestem programistą, więc tego typu problem uznałem że jest w granicach moich możliwości. Zacząłem od skryptu w Pythonie na własny użytek, a potem rozwinąłem go w publiczny, bezpłatny symulator na")}{" "}
                <strong className="text-foreground">sejmsim.pl</strong>{tr(". Potrzebowałem troszkę konsultacji z ludźmi mądrzejszymi ode mnie, ale przecież na tym polega nauka nowych rzeczy. Ostatecznie jednak po prostu chcę, żeby cała Polska mogła analizować poparcie, scenariusze i być świadomymi wyborcami zaangażowanymi w proces demokratyczny.")} </p>
            </div>
          </header>

          {/* CO POTRAFI SEJMSIM */}
          <section aria-labelledby="funkcje-projektu" className="border-t border-border pt-10">
            <p className="eyebrow">{tr("Możliwości narzędzia")}</p>
            <h2
              id="funkcje-projektu"
              className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl"
            >
              {tr("Co można sprawdzić w SejmSim?")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
              {tr("Gdy w zbiorze są opublikowane sondaże, punktem wyjścia jest średnia liczona przez sam SejmSim. Każdy parametr można potem zmienić. Opis danych, wag i ciszy wyborczej jest na stronie źródeł.")}</p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {features.map(({ icon: Icon, title, text }) => (
                <li key={title} className="panel p-5 transition-shadow hover:shadow-md">
                  <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-base font-bold text-ink">{tr(title)}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {tr(text)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {/* SYMULATOR NIE WRÓŻKA (Req 7) */}
          <section className="rounded-2xl border border-border bg-surface/80 p-6 text-center backdrop-blur-sm sm:p-8">
            <p className="eyebrow">{tr("Ważna uwaga")}</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink">{tr("Symulator nie wróżka")}</h2>
            <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {tr("SejmSim pokazuje matematyczne skutki przyjętych założeń w oparciu o algorytm D'Hondta i rozkład okręgowy. To narzędzie analityczne do sprawdzania scenariuszy i nie jest prognozą ani oficjalnym badaniem opinii.")} </p>
          </section>

          {/* POŁĄCZONY, ELEGANCKI BOX TWÓRCY I WSPARCIA (Req 6 & Req 8) */}
          <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-md">
            {/* Zmniejszony, subtelny baner na samym dole */}
            <div className="relative h-24 w-full bg-slate-950 sm:h-28">
              <img
                src="/images/iwo-banner.png"
                alt="Iwo Laskowski - banner twórcy"
                className="h-full w-full object-cover object-center opacity-85"
              />
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-border shadow-sm">
                    <img
                      src="/images/iwo-photo.png"
                      alt="Iwo Laskowski"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-ink">Iwo Laskowski</h3>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                        @jifo
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{tr("Twórca SejmSim z Gdyni")}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <a href="https://jifo.dev" target="_blank" rel="noreferrer">
                      <Globe className="mr-1.5 h-3.5 w-3.5" /> jifo.dev
                    </a>
                  </Button>
                  <Button variant="ghost" size="sm" asChild>
                    <a
                      href="https://jifo.dev/#kontakt"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => track({ event: "contact_click" })}
                    >
                      <Mail className="mr-1.5 h-3.5 w-3.5" /> {tr("Kontakt z Iwo")}</a>
                  </Button>
                </div>
              </div>

              <div className="mt-5 border-t border-border pt-5 space-y-3">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {tr("Platforma")} <strong className="text-foreground">sejmsim.pl</strong> {tr("powstaje pro bono jako niezależne, darmowe, ogólnodostępne narzędzie obywatelskie bez reklam. Każda wpłata jest ogromnie doceniana i pomaga utrzymać serwery, dopracowywać algorytmy i dodawać nowe funkcje. Jeżeli masz jakieś pomysły, daj koniecznie znać!")} </p>
                <p className="font-display text-sm font-semibold text-ink">
                  {tr("Pomyślnych analiz życzy JIFO!")}</p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Button asChild>
                    <Link to="/">
                      <Play className="mr-1.5 h-4 w-4 fill-current" /> {tr("Uruchom SejmSim")}</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/sondaze">{tr("Sondaże i wykresy")}</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/zrodla">{tr("Źródła i metodologia")}</Link>
                  </Button>
                  <SupportButton size="default" />
                </div>
              </div>
            </div>
          </section>
        </article>
      </main>
      <SiteFooter className="relative z-10" />
    </div>
  );
}
