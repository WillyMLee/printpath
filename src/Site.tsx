import { useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Check, Download } from "lucide-react";
import { fits, ideas, oldPrintIds, printers, prints, type Idea, type Print, type PrinterId } from "./catalog";
import { PixelIcon, PixelSketch, Sprite } from "./PixelSketch";
import { ideaNotes, phoneOceanVersions } from "./ideaNotes";

const PRINTER_KEY = "printpath-my-printer";
const link = (id: string) => `#projects/${id}`;

function usePrinter() {
  const [printer, setPrinter] = useState<PrinterId>(() => {
    try {
      const saved = localStorage.getItem(PRINTER_KEY);
      return printers.find((item) => item.id === saved)?.id ?? "";
    } catch { return ""; }
  });
  const choose = (id: PrinterId) => {
    setPrinter(id);
    try { localStorage.setItem(PRINTER_KEY, id); } catch { /* Remembering the printer is optional. */ }
  };
  return [printer, choose] as const;
}

function PrinterPicker({ value, onChange }: { value: PrinterId; onChange: (id: PrinterId) => void }) {
  return (
    <div className="pp-picker">
      <label htmlFor="pp-printer">My printer</label>
      <select id="pp-printer" value={value} onChange={(event) => onChange(event.target.value as PrinterId)}>
        <option value="">Choose to see what fits</option>
        {printers.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
    </div>
  );
}

function FitNote({ print, printer }: { print: Print; printer: PrinterId }) {
  const result = fits(print, printer);
  if (result === undefined) return null;
  return result
    ? <span className="pp-fit yes"><Check size={16} aria-hidden="true" /> Fits your printer</span>
    : <span className="pp-fit no">Too big for your printer</span>;
}

const heroPrints = [["pocket-scooter", "Scooter"], ["geometric-planter", "Planter"], ["petal-twist-vase", "Vase"]] as const;

/* The drawing shares one sheet with the words: right of them on a wide screen, below on a phone. */
const heroPlace = (w: number, h: number) => w > 820
  ? { x: w * 0.47, y: h * 0.03, w: Math.min(w * 0.45, 760), h: h * 0.9 }
  : { x: 0, y: h - Math.min(w * 0.92, 440) - 52, w: w * 0.86, h: Math.min(w * 0.92, 440) };

function PrintCard({ print, printer }: { print: Print; printer: PrinterId }) {
  const [pixels, setPixels] = useState(false);
  return (
    <a className="pp-card" href={link(print.id)} onPointerEnter={(event) => event.pointerType === "mouse" && setPixels(true)} onPointerLeave={() => setPixels(false)} onFocus={() => setPixels(true)} onBlur={() => setPixels(false)}>
      <span className="pp-card-art"><PixelSketch id={print.id} picture={print.picture} pixels={pixels} /></span>
      <span className="pp-card-copy">
        <h3>{print.name}</h3>
        <p>{print.line}</p>
        <span className="pp-card-facts">{print.time}<br />{print.filament}</span>
        <FitNote print={print} printer={printer} />
      </span>
    </a>
  );
}

function Home() {
  const [printer, setPrinter] = usePrinter();
  const [hero, setHero] = useState(0);
  const heroPrint = prints.find((print) => print.id === heroPrints[hero][0])!;
  return (
    <>
      <section className="pp-hero" aria-labelledby="pp-title">
        <PixelSketch id={heroPrint.id} picture={heroPrint.picture} alt={heroPrint.alt} place={heroPlace} turn doodle measure key={heroPrint.id} />
        <div className="pp-wrap pp-hero-inner">
          <div className="pp-hero-copy pp-rise">
            <h1 id="pp-title">Pick something. Print it.</h1>
            <p>Free 3D prints with plain instructions. You don't need to design anything.</p>
            <a className="pp-button" href="#prints" onClick={(event) => { event.preventDefault(); document.getElementById("prints")?.scrollIntoView(); }}>See the prints</a>
          </div>
          <div className="pp-switch" role="group" aria-label="Show a print" style={{ "--at": hero } as CSSProperties}>
            {heroPrints.map(([id, label], index) => <button key={id} aria-pressed={index === hero} onClick={() => setHero(index)}>{label}</button>)}
          </div>
        </div>
      </section>
      <section className="pp-wrap pp-section" id="prints" aria-labelledby="pp-prints-title">
        <div className="pp-section-top">
          <h2 id="pp-prints-title">Prints</h2>
          <PrinterPicker value={printer} onChange={setPrinter} />
        </div>
        <div className="pp-grid pp-sheet">{prints.map((print) => <PrintCard print={print} printer={printer} key={print.id} />)}</div>
        <p className="pp-honest">These designs are new. Nobody has confirmed a finished print of them yet, so treat your first one as a test.</p>
      </section>
      <section className="pp-band">
        <div className="pp-wrap pp-band-inner">
          <div className="pp-shelf">{prints.map((print) => <a href={link(print.id)} key={print.id} aria-label={print.name}><Sprite id={print.id} width={38} height={44} /></a>)}</div>
          <div className="pp-band-copy">
            <h2>First time printing?</h2>
            <p>Go from a downloaded file to a finished print in five steps.</p>
            <a className="pp-button" href="#help">Show me how</a>
          </div>
        </div>
      </section>
    </>
  );
}

function LayerViewer({ print }: { print: Print }) {
  const [built, setBuilt] = useState(100);
  const [pixels, setPixels] = useState(false);
  const total = print.tall;
  return (
    <div className="pp-viewer">
      <div className="pp-print-art"><PixelSketch id={print.id} picture={print.picture} alt={print.alt} grow={built / 100} pixels={pixels} turn measure /></div>
      <div className="pp-viewer-tools">
        <label htmlFor="pp-built">Watch it build</label>
        <input id="pp-built" type="range" min={4} max={100} value={built} onChange={(event) => setBuilt(Number(event.target.value))} aria-valuetext={`${Math.round((built / 100) * total)} of ${total} millimeters tall`} style={{ "--fill": `${((built - 4) / 96) * 100}%` } as CSSProperties} />
        <div className="pp-switch two" role="group" aria-label="Drawing style" style={{ "--at": pixels ? 1 : 0 } as CSSProperties}>
          <button aria-pressed={!pixels} onClick={() => setPixels(false)}>Sketch</button><button aria-pressed={pixels} onClick={() => setPixels(true)}>Pixels</button>
        </div>
      </div>
    </div>
  );
}

function PrintPage({ print }: { print: Print }) {
  const [printer, setPrinter] = usePrinter();
  return (
    <article className="pp-wrap pp-print">
      <a className="pp-back" href="#home"><ArrowLeft size={18} aria-hidden="true" /> All prints</a>
      <div className="pp-print-top">
        <LayerViewer print={print} />
        <div className="pp-print-copy pp-rise">
          <h1>{print.name}</h1>
          <p className="pp-lead">{print.about}</p>
          <dl className="pp-facts">
            <div><dt>Print time</dt><dd>{print.time}</dd></div>
            <div><dt>Filament</dt><dd>{print.filament}</dd></div>
            <div><dt>You get</dt><dd>{print.pieces}</dd></div>
          </dl>
          <div className="pp-downloads">
            {print.files.map((file) => <a className="pp-button" href={file.url} download key={file.url}><Download size={18} aria-hidden="true" /> {file.label}</a>)}
          </div>
          <PrinterPicker value={printer} onChange={setPrinter} />
          <FitNote print={print} printer={printer} />
        </div>
      </div>
      <div className="pp-columns">
        <section aria-labelledby="pp-steps">
          <h2 id="pp-steps">How to print it</h2>
          <ol className="pp-steps">{print.steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
          <p>Stuck on a word or a step? See <a href="#help">print help</a>.</p>
        </section>
        <aside>
          <section aria-labelledby="pp-need"><h2 id="pp-need">You'll need</h2><ul className="pp-list">{print.need.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <section className="pp-careful" aria-labelledby="pp-careful"><h2 id="pp-careful">Good to know</h2><ul className="pp-list">
            <li>Nobody has confirmed a finished print of this one yet.</li>
            {print.careful.map((item) => <li key={item}>{item}</li>)}
          </ul></section>
        </aside>
      </div>
      <div className="pp-extras">
        <figure className="pp-extra"><img className="cut" src={print.picture} alt="" loading="lazy" decoding="async" /><figcaption>How it should look</figcaption></figure>
        {print.extra?.map((item) => <figure className="pp-extra" key={item.image}><img src={item.image} alt={item.alt} loading="lazy" decoding="async" /><figcaption>{item.text}</figcaption></figure>)}
      </div>
      <details className="pp-more">
        <summary>All the details</summary>
        <dl className="pp-table">{print.details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <ul className="pp-files">
          <li><a href={print.guide} download>Full guide</a></li>
          {print.moreFiles?.map((file) => <li key={file.url}><a href={file.url} download>{file.label}</a></li>)}
        </ul>
      </details>
    </article>
  );
}

const helpSteps = [
  ["Get a slicer", <>A slicer is a free app that turns a 3D file into instructions for your printer. Bambu owners can use <a href="https://bambulab.com/en/download/studio" target="_blank" rel="noreferrer">Bambu Studio</a>. Most other printers work with <a href="https://www.orcaslicer.com" target="_blank" rel="noreferrer">OrcaSlicer</a>.</>],
  ["Open the file", "Download a print from this site and open it in your slicer. Choose your printer, and the filament you've loaded."],
  ["Slice it", "Press Slice. You'll see how long it takes and how much filament it uses. Drag the slider to watch it build up, layer by layer."],
  ["Check the printer", "Make sure the plate is clean, dry and empty, and that there's enough filament on the spool."],
  ["Print, and watch the start", "Stay for the first few layers. If they stick flat to the plate, the rest usually goes well. Let the plate cool before you lift the print off."],
] as const;

const problems = [
  ["It won't stick to the plate", "Wash the plate with dish soap and warm water, dry it well, and don't touch the middle. For tall prints, turn on a brim."],
  ["There are thin hairs all over it", "That's stringing. Your filament may be damp, so try drying it. You can trim the hairs off."],
  ["Pieces are too tight", "Trim any stray bits, then sand lightly and try again. Don't force it."],
  ["It came out as spaghetti", "The print came loose or something shifted. Stop it, clean the plate, and start again with a brim."],
];

const words = [
  ["PLA", "The easiest filament to start with. It softens in heat, so keep it out of hot cars."],
  ["PETG", "Tougher than PLA and better with water. A little stringier to print."],
  ["Supports", "Throwaway scaffolding under parts that would print in mid-air. None of the prints here need it."],
  ["Brim", "A thin skirt around the bottom that helps a print stick. You peel it off afterward."],
  ["Infill", "The pattern inside a print. 15% is plenty for most things."],
  ["Walls", "How many outlines make up the outside. More walls make it stronger."],
  ["AMS", "Bambu's add-on that swaps filament colors for you."],
  ["3MF and STL", "Two kinds of 3D file. A 3MF can remember settings. An STL is only the shape."],
];

function Help() {
  return (
    <div className="pp-wrap pp-help">
      <header className="pp-page-top"><h1>How to print</h1><p className="pp-lead">Five steps, whatever printer you have.</p></header>
      <ol className="pp-steps big">{helpSteps.map(([title, text], index) => <li key={title}><PixelIcon name={["app", "file", "slice", "plate", "print"][index]} /><h2>{title}</h2><p>{text}</p></li>)}</ol>
      <div className="pp-columns even">
        <section aria-labelledby="pp-problems"><h2 id="pp-problems">If something goes wrong</h2>{problems.map(([title, text]) => <details className="pp-more" key={title}><summary>{title}</summary><p>{text}</p></details>)}</section>
        <section aria-labelledby="pp-words"><h2 id="pp-words">Words you'll see</h2><dl className="pp-words">{words.map(([word, text]) => <div key={word}><dt>{word}</dt><dd>{text}</dd></div>)}</dl></section>
      </div>
      <a className="pp-button" href="#home">Pick a print</a>
    </div>
  );
}

function Ideas() {
  const stages = [["Being tested", "The fit is still being checked."], ["Made to measure", "Finished, but sized for one spot."], ["Just an idea", "Sketches that might become prints."]] as const;
  return (
    <div className="pp-wrap">
      <header className="pp-page-top"><h1>What's next</h1><p className="pp-lead">Designs that aren't ready to print yet.</p></header>
      {stages.map(([stage, text]) => <section className="pp-section" key={stage} aria-label={stage}>
        <h2>{stage}</h2><p>{text}</p>
        <div className="pp-grid small">{ideas.filter((idea) => idea.stage === stage).map((idea) => (
          <a className="pp-card" href={link(idea.id)} key={idea.id}>
            <span className="pp-card-art plain"><img src={idea.image} alt="" loading="lazy" decoding="async" /></span>
            <span className="pp-card-copy"><h3>{idea.name}</h3><p>{idea.line}</p></span>
          </a>))}</div>
      </section>)}
    </div>
  );
}

function IdeaPage({ idea, onStart }: { idea: Idea; onStart?: (prompt: string) => void }) {
  const note = ideaNotes.find((item) => item.id === idea.id);
  const gallery = idea.gallery ?? note?.views?.filter((view) => view.image !== idea.image).map((view) => ({ image: view.image, label: view.label })) ?? [];
  const start = idea.start ?? note?.prompt;
  const sources = [...(note?.sources ?? []), ...(idea.id === "phone-stands" ? phoneOceanVersions.flatMap((version) => version.sources) : [])]
    .filter(([, url], index, all) => all.findIndex((item) => item[1] === url) === index);
  return (
    <article className="pp-wrap pp-print">
      <a className="pp-back" href="#ideas"><ArrowLeft size={18} aria-hidden="true" /> What's next</a>
      <div className="pp-print-top">
        <div className="pp-print-art plain"><img src={idea.image} alt={idea.name} fetchPriority="high" /></div>
        <div className="pp-print-copy">
          <p className="pp-stage">{idea.stage}</p>
          <h1>{idea.name}</h1>
          <p className="pp-lead">{idea.line}</p>
          {idea.files && <ul className="pp-files">{idea.files.map((file) => <li key={file.url}><a href={file.url} download>{file.label}</a></li>)}</ul>}
          {onStart && start && <button className="pp-button" onClick={() => onStart(start)}>Work on this <ArrowRight size={18} aria-hidden="true" /></button>}
        </div>
      </div>
      {gallery.length > 0 && <div className="pp-grid small">{gallery.map((item) => <figure className="pp-shot" key={item.image}><img src={item.image} alt={`${idea.name}: ${item.label}`} loading="lazy" decoding="async" /><figcaption>{item.label}</figcaption></figure>)}</div>}
      {idea.credit && <p className="pp-credit">Remix of <a href="https://makerworld.com/en/models/1203613-oral-b-charger-dock-toothbrush-holder">André's Oral-B Charger Dock</a>, shared under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. This version changes the wire tray and the clips. Its fit isn't confirmed yet.</p>}
      {note && <details className="pp-more">
        <summary>Design notes</summary>
        <p>{note.description}</p>
        <dl className="pp-table">{note.facts.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}{note.modules.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        {note.printPlan && <><h2>Print order</h2><ul className="pp-list">{note.printPlan.map((step) => <li key={step.range}><strong>{step.title}.</strong> {step.detail} {step.meta}.</li>)}</ul></>}
        <h2>Still to work out</h2><ul className="pp-list">{note.questions.map((question) => <li key={question}>{question}</li>)}</ul>
        {note.primaryFiles && <ul className="pp-files">{note.primaryFiles.map((file) => <li key={file.url}><a href={file.url} target="_blank" rel="noreferrer">{file.label}</a></li>)}</ul>}
      </details>}
      {sources.length > 0 && <details className="pp-more"><summary>Sources</summary><ul className="pp-list">{sources.map(([label, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul></details>}
    </article>
  );
}

function Missing() {
  return <div className="pp-wrap pp-page-top"><h1>That print isn't here</h1><p className="pp-lead">It may have moved or been renamed.</p><a className="pp-button" href="#home">See all prints</a></div>;
}

export default function Site({ page, project, onStart }: { page: "overview" | "projects" | "help" | "ideas"; project?: string; onStart?: (prompt: string) => void }) {
  let content = <Home />;
  if (page === "help") content = <Help />;
  if (page === "ideas") content = <Ideas />;
  if (page === "projects" && project) {
    const print = prints.find((item) => item.id === (oldPrintIds[project] ?? project));
    const idea = ideas.find((item) => item.id === project);
    content = print ? <PrintPage print={print} key={print.id} /> : idea ? <IdeaPage idea={idea} onStart={onStart} key={idea.id} /> : <Missing />;
  }
  return <main className="pp-main" id="main-content" tabIndex={-1}><div className="pp-page" key={`${page}/${project ?? ""}`}>{content}</div></main>;
}
