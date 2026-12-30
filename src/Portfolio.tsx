import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Download } from "lucide-react";

const dockPath = "/projects/oral-b-dock-r6-vertical-dec-2026";
const priorDockPath = "/projects/oral-b-clip-dock-r4-dec-2026";
export const dockImage = `${dockPath}/dock-assembly.webp`;
export const projectHref = (id: string) => `#projects/${id}`;

export type PortfolioState = "Completed" | "Ready to print" | "In progress" | "Concepts";
export type PortfolioEntry = { id: string; title: string; category: string; image: string; state: PortfolioState; alt?: string };

export const newDock: PortfolioEntry = {
  id: "oral-b-dock-slim", title: "Oral-B Charger Dock", category: "Bathroom", image: dockImage, state: "In progress",
  alt: "The cup deck lifted above the cord tray, with two short vertical clips behind it",
};

export function GalleryCard({ item }: { item: PortfolioEntry }) {
  return (
    <a className="folio-card" href={projectHref(item.id)}>
      <div className={`folio-card-image ${item.id === newDock.id ? "folio-dock-image" : ""}`}>
        <img src={item.image} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="folio-card-caption">
        <div><h3>{item.title}</h3><p>{item.category} <span aria-hidden="true">·</span> {item.state === "Concepts" ? "Concept" : item.state}</p></div>
        <ArrowUpRight size={17} aria-hidden="true" />
      </div>
    </a>
  );
}

export function PortfolioHome({ featured }: { featured: PortfolioEntry[] }) {
  return (
    <>
      <section className="folio-hero" aria-labelledby="folio-home-title">
        <div className="folio-hero-copy">
          <p className="folio-label">3D design portfolio</p>
          <h1 id="folio-home-title">Objects made to fit.</h1>
          <p className="folio-intro">Practical 3D prints for the spaces and things we use every day.</p>
          <a className="folio-link" href="#projects">Explore projects <ArrowRight size={17} aria-hidden="true" /></a>
        </div>
        <a className="folio-feature" href={projectHref(newDock.id)}>
          <img src={dockImage} alt={newDock.alt} fetchPriority="high" width={1400} height={910} />
          <div className="folio-feature-caption"><span><small>Latest project</small><strong>{newDock.title}</strong></span><ArrowUpRight size={21} aria-hidden="true" /></div>
        </a>
      </section>
      <section className="folio-section" aria-labelledby="folio-selection-title">
        <div className="folio-section-heading"><h2 id="folio-selection-title">Selected work</h2><a className="folio-link" href="#projects">All projects <ArrowRight size={16} aria-hidden="true" /></a></div>
        <div className="folio-grid">{featured.map((item) => <GalleryCard key={item.id} item={item} />)}</div>
      </section>
    </>
  );
}

export function ProjectBackLink() {
  return <a href="#projects" className="folio-back"><ArrowLeft size={16} aria-hidden="true" /> All projects</a>;
}

export function DockProject() {
  const quickSpecs = [["1 plate", "Bambu Lab P1S"], ["1 h 14 min", "Sliced estimate"], ["30.3 g", "PLA"], ["None", "Supports"]];
  return (
    <article className="dock-case-study">
      <header className="folio-project-header">
        <div><p className="folio-label">Bathroom · Dec 2026</p><h1>{newDock.title}</h1><p>Two cups, two tapered charger openings, and a removable cord tray.</p></div>
        <span className="folio-tag">R6 · Current prototype</span>
      </header>
      <div className="dock-layout">
        <figure className="dock-image"><img src={dockImage} alt={newDock.alt} fetchPriority="high" width={1400} height={910} /></figure>
        <section className="dock-print" aria-labelledby="dock-print-title">
          <h2 id="dock-print-title">Test one charger first</h2>
          <dl className="dock-metrics">{quickSpecs.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <a className="folio-solid-button" href={`${dockPath}/r6-charger-and-clip-fit-SLICED-PREVIEW.3mf`} download><Download size={17} aria-hidden="true" /> Download charger fit plate</a>
          <a className="folio-link" href={`${dockPath}/r6-full-dock-SOURCE.3mf`} download>Full dock · review only <ArrowRight size={15} aria-hidden="true" /></a>
          <p>The front edge can lift with both rear clips engaged in CAD. The full dock is pending a front catch and physical fit.</p>
        </section>
      </div>
      <section className="dock-understory" aria-labelledby="dock-routing-title">
        <div><p className="folio-label">Design detail</p><h2 id="dock-routing-title">Cords cross under the lid.</h2><p>Two lanes keep the cords below the ridge tips. Two replaceable clips slide down from the back and release by hand.</p></div>
        <figure className="dock-image"><img src={`${dockPath}/wire-crossover.webp`} alt="Open wire tray with two colored gauges crossing through clear lanes" loading="lazy" decoding="async" width={1120} height={625} /></figure>
      </section>
      <details className="folio-disclosure">
        <summary>Dimensions, setup, and first fit <ChevronDown size={17} aria-hidden="true" /></summary>
        <dl className="dock-tech">
          <div><dt>Assembled size</dt><dd>250 × 86.05 × 23 mm, including release tabs</dd></div>
          <div><dt>Construction</dt><dd>2 flat halves · 2 replaceable clips · no screws</dd></div>
          <div><dt>Print profile</dt><dd>P1S · 0.4 mm nozzle · 0.20 mm layers · Textured PEI</dd></div>
          <div><dt>Reference fit</dt><dd>Original 23 mm height and tapered charger openings. Two Ø4.2 mm cord gauges cleared in CAD.</dd></div>
          <div><dt>Full-plate estimate</dt><dd>5 h 2 min · 150.4 g PLA · no supports. Review only.</dd></div>
        </dl>
        <a className="folio-link" href={`${dockPath}/FIT-GUIDE.md`} download>Download R6 fit guide <ArrowRight size={15} aria-hidden="true" /></a>
      </details>
      <details className="folio-disclosure">
        <summary>Earlier version <ChevronDown size={17} aria-hidden="true" /></summary>
        <p>R4 was the printed solid-floor prototype. Its long connector needed rework; R6 replaces it with vertical clips.</p>
        <a className="folio-link" href={`${priorDockPath}/PRINT-GUIDE.md`} download>R4 guide (archive) <ArrowRight size={15} aria-hidden="true" /></a>
      </details>
      <p className="dock-credit">Remix of <a href="https://makerworld.com/en/models/1203613-oral-b-charger-dock-toothbrush-holder">André’s Oral-B Charger Dock</a> under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. R6 restores the original height and taper and changes the tray and latch. Physical fit is unconfirmed.</p>
    </article>
  );
}
