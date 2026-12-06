import "./App.css";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Box,
  Building2,
  CalendarDays,
  Compass,
  Layers3,
  MapPin,
  Menu,
  Wallet,
  Waves,
  X,
} from "lucide-react";
import { project, layouts, views, readSelection } from "./lib/residences";
import { ResidenceStudio, SelectionBrief } from "./components/residence-studio";
import { ShowroomDialog } from "./components/showroom-dialog";
const BuildingExplorer = lazy(() => import("./components/building-explorer"));

export default function App() {
  const [selection, setSelection] = useState(readSelection);
  const [view, setView] = useState(0);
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
        <section
          id="overview"
          className={"hero slide-" + view}
          aria-label="Development overview"
        >
          <picture key={view}>
            {view === 0 && project.exterior === "/img/solaya-exterior.webp" && (
              <source
                media="(min-width: 1000px)"
                srcSet="/img/solaya-panorama.webp"
              />
            )}
            <img
              className="hero-image"
              src={views[view].src}
              alt={views[view].alt}
              fetchPriority="high"
            />
          </picture>
          <div className="hero-wash" />
          <div className="hero-body">
            <div className="eyebrow location">
              <MapPin size={15} />
              {project.district} <span>/</span> Concept showroom
            </div>
            <h1>
              {project.title}
              <br />
              <em>Residences</em>
            </h1>
            <p>{project.introduction}</p>
            <div className="hero-actions">
              <button className="primary-button" onClick={() => go("studio")}>
                Explore residences <ArrowRight size={18} />
              </button>
              <button className="text-button" onClick={() => setPanel("model")}>
                <Box size={18} /> Explore in 3D
              </button>
            </div>
          </div>
          <div className="hero-bottom">
            <button className="discover" onClick={() => go("studio")}>
              <ArrowDown size={15} /> Discover the project
            </button>
            <div className="view-switcher" aria-label="Architectural views">
              <button
                aria-label="Previous architectural view"
                onClick={() => setView((view + 2) % 3)}
              >
                <ArrowLeft size={16} />
              </button>
              <span aria-live="polite">
                <b>0{view + 1}</b> / 03 <i /> {views[view].title}
              </span>
              <button
                aria-label="Next architectural view"
                onClick={() => setView((view + 1) % 3)}
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>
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
