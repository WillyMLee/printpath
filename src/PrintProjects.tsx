import { ArrowRight, ChevronDown, Download } from "lucide-react";
import type { PortfolioEntry } from "./Portfolio";

type PrintFile = { label: string; url: string };
type PrintProject = PortfolioEntry & {
  alt: string;
  date: string;
  intro: string;
  tag: string;
  printTitle: string;
  specs: Array<[value: string, label: string]>;
  files: PrintFile[];
  note: string;
  detail: { title: string; body: string; image: string; alt: string };
  tech: Array<[label: string, value: string]>;
  guide: string;
};

const planterPath = "/projects/geometric-planter-dec-2026";
const scooterPath = "/projects/pocket-scooter-dec-2026";

/** Finished designs with downloadable print files. Add an entry here to publish one. */
export const printProjects: PrintProject[] = [
  {
    id: "geometric-planter",
    title: "Geometric Planter",
    category: "Plants",
    date: "Dec 2026",
    state: "Ready to print",
    image: `${planterPath}/planter-assembly.webp`,
    alt: "A cream twelve-sided planter with swirling facets, sitting in a terracotta water catcher",
    intro: "A low, rounded pot with swirling facets and a lift-out water catcher.",
    tag: "Ready to print",
    printTitle: "Print the pot, then the catcher",
    specs: [["2 plates", "Bambu Lab P1S"], ["6 h 35 min", "Sliced estimate"], ["409 g", "PLA"], ["None", "Supports"]],
    files: [
      { label: "Download pot", url: `${planterPath}/planter-pot.3mf` },
      { label: "Download water catcher", url: `${planterPath}/planter-drip-plate.3mf` },
    ],
    note: "Not yet confirmed on a physical print. Leave water in the catcher overnight before using it on wood.",
    detail: {
      title: "Water drains clear of the pot.",
      body: "Thirteen drain holes sit between six ribs, which hold the pot 4 mm above the catcher's floor. By calculation, about 150 ml collects before water touches the pot.",
      image: `${planterPath}/drip-plate.webp`,
      alt: "The empty water catcher, showing six ribs that hold up the pot",
    },
    tech: [
      ["Assembled size", "242 × 242 × 151 mm"],
      ["Pot", "242 × 242 × 145.4 mm · 1.8 mm walls · thicker rim"],
      ["Water catcher", "239 × 239 × 26 mm · 1.4 mm floor"],
      ["Print profile", "P1S · 0.4 mm nozzle · 0.24 mm layers · 2 walls · Textured PEI"],
      ["Pot estimate", "4 h 54 min · 297 g with Bambu PLA Basic, or about 6 h 50 min with Generic PLA"],
      ["Catcher estimate", "1 h 41 min · 112 g with Bambu PLA Basic"],
      ["Lifting", "Support a full pot from underneath, not by the rim. Strength is untested."],
    ],
    guide: `${planterPath}/PRINT-GUIDE.md`,
  },
  {
    id: "pocket-scooter",
    title: "Pocket Scooter",
    category: "Toys & Gifts",
    date: "Dec 2026",
    state: "Ready to print",
    image: `${scooterPath}/scooter-assembled.webp`,
    alt: "A small white Vespa-style scooter with a black saddle, yellow headlight and red tail light",
    intro: "A Vespa-style desk scooter that clicks together, with wheels designed to spin.",
    tag: "Ready to print",
    printTitle: "One plate, no glue or screws",
    specs: [["1 plate", "Bambu Lab P1S"], ["2 h 35 min", "Sliced estimate"], ["60 g", "PLA, 4 colors"], ["None", "Supports"]],
    files: [{ label: "Download scooter", url: `${scooterPath}/pocket-scooter-click-together.3mf` }],
    note: "Not yet confirmed on a physical print. Latch fit and wheel spin have only been checked in simulation. Small parts: not for small children.",
    detail: {
      title: "Everything clicks into place.",
      body: "Hub caps snap onto split axles, and click pins hold the saddle and handlebar. The headlight, tail light and license plate press in.",
      image: `${scooterPath}/pieces.webp`,
      alt: "The scooter's printed pieces laid out: body, handlebar, hub caps, saddle, wheels, axles, pins, lights and license plate",
    },
    tech: [
      ["Assembled size", "117 × 60 × 83 mm"],
      ["Construction", "17 printed pieces · no glue or screws"],
      ["Print profile", "P1S · 0.4 mm nozzle · 0.20 mm layers · Textured PEI"],
      ["Colors", "AMS 1 white · 2 black · 3 yellow · 4 red"],
      ["Color changes", "3, with about 2 g purged"],
      ["Plate layout", "Prints by object. Do not move the parts or use Auto Arrange."],
    ],
    guide: `${scooterPath}/PRINT-GUIDE.md`,
  },
];

export function PrintProjectPage({ project }: { project: PrintProject }) {
  return (
    <article className="dock-case-study">
      <header className="folio-project-header">
        <div><p className="folio-label">{project.category} · {project.date}</p><h1>{project.title}</h1><p>{project.intro}</p></div>
        <span className="folio-tag">{project.tag}</span>
      </header>
      <div className="dock-layout">
        <figure className="dock-image"><img src={project.image} alt={project.alt} fetchPriority="high" width={1400} height={910} /></figure>
        <section className="dock-print" aria-labelledby={`${project.id}-print`}>
          <h2 id={`${project.id}-print`}>{project.printTitle}</h2>
          <dl className="dock-metrics">{project.specs.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          {project.files.map((file, index) => index === 0
            ? <a className="folio-solid-button" href={file.url} download key={file.url}><Download size={17} aria-hidden="true" /> {file.label}</a>
            : <a className="folio-link" href={file.url} download key={file.url}>{file.label} <ArrowRight size={15} aria-hidden="true" /></a>)}
          <p>{project.note}</p>
        </section>
      </div>
      <section className="dock-understory" aria-labelledby={`${project.id}-detail`}>
        <div><p className="folio-label">Design detail</p><h2 id={`${project.id}-detail`}>{project.detail.title}</h2><p>{project.detail.body}</p></div>
        <figure className="dock-image"><img src={project.detail.image} alt={project.detail.alt} loading="lazy" decoding="async" width={1120} height={625} /></figure>
      </section>
      <details className="folio-disclosure">
        <summary>Dimensions and print setup <ChevronDown size={17} aria-hidden="true" /></summary>
        <dl className="dock-tech">{project.tech.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <a className="folio-link" href={project.guide} download>Download guide <ArrowRight size={15} aria-hidden="true" /></a>
      </details>
    </article>
  );
}
