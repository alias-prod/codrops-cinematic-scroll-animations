import "./App.css";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Building2,
  CalendarDays,
  Compass,
  Layers3,
  Menu,
  Wallet,
  Waves,
  X,
} from "lucide-react";
import { project, layouts, views, readSelection } from "./lib/residences";
import { ResidenceStudio, SelectionBrief } from "./components/residence-studio";
import { ShowroomDialog } from "./components/showroom-dialog";
import { TowerTour } from "./components/tower-tour";
const BuildingExplorer = lazy(() => import("./components/building-explorer"));

export default function App() {
  const [selection, setSelection] = useState(readSelection);
  const [panel, setPanel] = useState<"model" | "brief" | "gallery" | null>(
    null,
  );
  const [galleryView, setGalleryView] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [active, setActive] = useState("overview");
  const studio = useRef<HTMLElement>(null);
  useEffect(() => {
    if (location.hash === "#studio") studio.current?.scrollIntoView();
    const ob = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-10% 0px -55% 0px" },
    );
    for (const id of ["overview", "studio", "gallery"]) {
      const el = document.getElementById(id);
      if (el) ob.observe(el);
    }
    return () => ob.disconnect();
  }, []);
  function go(id: string) {
    setMobile(false);
    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    setActive(id);
  }
  const stats = [
    {
      Icon: Wallet,
      label: "Indicative starting price",
      value: `AED ${(Math.min(...layouts.map((l) => l.price)) / 1e6).toLocaleString("en-US", { maximumFractionDigits: 2 })}M`,
    },
    {
      Icon: Building2,
      label: "Residence types",
      value: `${Math.min(...layouts.map((l) => l.bedrooms))}–${Math.max(...layouts.map((l) => l.bedrooms))} bedrooms`,
    },
    {
      Icon: Layers3,
      label: "Residential levels",
      value: `${project.levels} floors`,
    },
    { Icon: CalendarDays, label: "Target handover", value: project.handover },
  ];
  const nav = [
    ["overview", "Overview"],
    ["studio", "Residences"],
    ["gallery", "Gallery"],
  ];
  return (
    <>
      <a className="skip" href="#studio">
        Skip to residence studio
      </a>
      <header className="topbar">
        <div className="header-inner">
          <button
            className="brand"
            onClick={() => go("overview")}
            aria-label="Solaya overview"
          >
            <img src="/solaya-mark.svg" alt="" />
            <span>
              {project.title.toUpperCase()}
              <small>RESIDENCES</small>
            </span>
          </button>
          <nav
            aria-label="Main navigation"
            className={mobile ? "nav open" : "nav"}
          >
            {nav.map(([id, label]) => (
              <button
                key={id}
                aria-current={active === id ? "location" : undefined}
                onClick={() => go(id)}
              >
                {label}
              </button>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="outline-button"
              onClick={() => setPanel("brief")}
            >
              <Bookmark size={16} /> My selection
            </button>
            <button
              className="mobile-menu icon-button"
              aria-label={mobile ? "Close navigation" : "Open navigation"}
              aria-expanded={mobile}
              onClick={() => setMobile(!mobile)}
            >
              {mobile ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <TowerTour onStudio={() => go("studio")} />
        <section className="facts" aria-label="Illustrative development facts">
          {stats.map(({ Icon, label, value }) => (
            <div className="fact" key={label}>
              <Icon size={23} strokeWidth={1.35} />
              <div>
                <span className="eyebrow">{label}</span>
                <strong>{value}</strong>
              </div>
            </div>
          ))}
        </section>
        <section id="studio" ref={studio} className="section">
          <div className="section-head">
            <div>
              <div className="eyebrow section-label">
                <span /> Residence studio
              </div>
              <h2>
                Find your residence<span>.</span>
              </h2>
            </div>
            <p>
              Choose your layout, level and finish.
              <br />
              See your indicative price as you explore.
            </p>
          </div>
          <ResidenceStudio
            selection={selection}
            change={setSelection}
            onModel={() => setPanel("model")}
            onBrief={() => setPanel("brief")}
          />
        </section>
        <section id="gallery" className="section gallery-section">
          <div className="section-head">
            <div>
              <div className="eyebrow section-label">
                <span /> The gallery
              </div>
              <h2>
                A closer look<span>.</span>
              </h2>
            </div>
            <p>Architectural impressions of life by the creek.</p>
          </div>
          <div className="gallery-grid">
            {views.map((v, i) => (
              <button
                key={v.title}
                onClick={() => {
                  setGalleryView(i);
                  setPanel("gallery");
                }}
              >
                <img loading="lazy" src={v.src} alt={v.alt} />
                <span>
                  {v.title}
                  <ArrowUpRight size={18} />
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <div>
          <Waves size={22} />
          <strong>{project.title} Residences</strong>
          <span>{project.district}, Dubai</span>
        </div>
        <p>
          Illustrative development concept. Plans, prices and dates are not a
          live offer or reservation.
        </p>
      </footer>
      {panel && (
        <ShowroomDialog
          title={
            panel === "model"
              ? "Explore the building"
              : panel === "brief"
                ? "Your selection"
                : "Architectural gallery"
          }
          close={() => setPanel(null)}
          wide={panel !== "brief"}
        >
          {panel === "model" ? (
            <Suspense
              fallback={
                <p className="loading">Preparing the building explorer…</p>
              }
            >
              <BuildingExplorer
                floor={selection.floor}
                setFloor={(floor) => setSelection({ ...selection, floor })}
                onChoose={() => {
                  setPanel(null);
                  requestAnimationFrame(() => go("studio"));
                }}
              />
            </Suspense>
          ) : panel === "brief" ? (
            <SelectionBrief
              selection={selection}
              onEdit={() => {
                setPanel(null);
                requestAnimationFrame(() => go("studio"));
              }}
            />
          ) : (
            <div className="gallery-view">
              <img src={views[galleryView].src} alt={views[galleryView].alt} />
              <div>
                <button
                  className="icon-button"
                  aria-label="Previous image"
                  onClick={() => setGalleryView((galleryView + 2) % 3)}
                >
                  <ArrowLeft />
                </button>
                <span aria-live="polite">
                  <Compass size={16} /> {views[galleryView].title} ·{" "}
                  {galleryView + 1} / 3
                </span>
                <button
                  className="icon-button"
                  aria-label="Next image"
                  onClick={() => setGalleryView((galleryView + 1) % 3)}
                >
                  <ArrowRight />
                </button>
              </div>
            </div>
          )}
        </ShowroomDialog>
      )}
    </>
  );
}
