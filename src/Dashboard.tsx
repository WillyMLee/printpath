import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Bath,
  BedDouble,
  Box,
  Cable,
  Check,
  ChevronRight,
  CircleDot,
  Coins,
  CreditCard,
  Database,
  Download,
  Droplets,
  ExternalLink,
  Flower2,
  Gamepad2,
  Gem,
  Grid3X3,
  GitBranch,
  HardDrive,
  KeyRound,
  Layers3,
  LayoutGrid,
  LockKeyhole,
  PackageCheck,
  PanelsTopLeft,
  Printer,
  ShieldCheck,
  Smartphone,
  Sprout,
  WandSparkles,
  Wifi,
  WifiOff,
  Wrench,
  Workflow,
} from "lucide-react";

export type AppPage = "overview" | "projects" | "help" | "ideas" | "library" | "process" | "make" | "workbench" | "settings";

export type StarterTemplate =
  | "grid-fit-tile" | "loose-tray" | "drawer-strip" | "grid-customizer" | "grid-edge-filler" | "grid-fractional-bin"
  | "token-tray" | "card-holder" | "board-game-insert"
  | "vanity-organizer" | "toothbrush-dock"
  | "nightstand-dock" | "jewelry-tray"
  | "plant-drip-tray" | "trellis-clips" | "propagation-stand"
  | "utensil-tray" | "sink-caddy" | "bag-clip"
  | "cable-guide" | "wall-hook" | "blank";

type DashboardProps = {
  page: Exclude<AppPage, "workbench" | "overview" | "projects" | "help" | "ideas">;
  routeProject?: string;
  activeProjectName: string;
  nozzle: number;
  plate: string;
  onNavigate: (page: AppPage) => void;
  onOpenProject: () => void;
  onNewProject: () => void;
  onStartIdea: (idea: string) => void;
  onUseTemplate: (template: StarterTemplate) => void;
  onNozzleChange: (value: number) => void;
  onPlateChange: (value: string) => void;
  bridgeStatus: "checking" | "online" | "offline";
  bridgePaired: boolean;
  bridgeVersion?: string;
  bambuStudioDetected?: boolean;
  pairingCode: string;
  onPairingCodeChange: (value: string) => void;
  onCheckBridge: () => void;
  projectId: string;
  projectCount: number;
  versionCount: number;
  storageProvider: string;
  syncTarget: string;
  lastSavedAt?: string;
  orchestrationLabel: string;
  orchestrationDetail: string;
  orchestrationAgents: number;
  projectApproved: boolean;
  projectCompleted: boolean;
  accessMode: "checking" | "public" | "maker";
  aiConfigured: boolean;
  onRequestAccess: () => void;
  onAskAi: (idea: string) => Promise<string>;
};

const plateOptions = [
  "Textured PEI Plate",
  "Smooth PEI / High Temp Plate",
  "Cool Plate",
  "Engineering Plate",
];

const printPriorities: ReadonlyArray<{ id: string; title: string; step: string }> = [
  { id: "oral-b-dock-slim", title: "Oral-B Charger Dock", step: "Dry-fit a charger and vertical clip on the R6 sample. Add a front catch before printing the full dock." },
  { id: "printer-stand-wire-panels", title: "Upper Stand Panels", step: "Fit the ledge for the upper bottom-right panel, then finish the three faces under the desk." },
  { id: "printer-stand-plant-shelf", title: "Top Shelf", step: "Check bar spacing at both ends, then fit the first two beams and tray samples." },
  { id: "vase", title: "Porcelain Reed Vase", step: "Slice in white PETG and check the finished vase with water." },
  { id: "printer-stand-wire-panels", title: "Lower Stand Panels", step: "Print the staged right face and check which existing faces and clips can be reused." },
  { id: "seven-wonders", title: "7 Wonders Duel Insert", step: "Measure the box interior and the thickest deck with its sleeves." },
  { id: "magnetic", title: "Magnetic Hex Token Pods", step: "Fit the 6 × 2 mm magnet coupon before printing the trays." },
];


function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return (
    <header className="page-header">
      <div>
        <span className="page-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </header>
  );
}

function PrinterProfile({ nozzle, plate, compact = false }: { nozzle: number; plate: string; compact?: boolean }) {
  return (
    <div className={`printer-profile ${compact ? "compact" : ""}`}>
      <div className="printer-visual" aria-hidden="true">
        <div className="printer-frame"><span /><i /></div>
      </div>
      <div className="printer-copy">
        <span className="page-eyebrow">Your machine</span>
        <h3>Bambu Lab P1S</h3>
        <div className="profile-pills">
          <span><Box size={13} /> 256³ mm</span>
          <span><CircleDot size={13} /> {nozzle} mm</span>
          <span><Layers3 size={13} /> {plate}</span>
        </div>
      </div>
      <span className="profile-ready"><Check size={13} /> Profile active</span>
    </div>
  );
}

function GridTileGraphic() {
  return (
    <div className="grid-tile-graphic" aria-hidden="true">
      {Array.from({ length: 9 }).map((_, index) => <span key={index}><i /></span>)}
      <em>42 mm</em>
    </div>
  );
}

function DesignPage(props: DashboardProps) {
  const [idea, setIdea] = useState("");
  const [aiBrief, setAiBrief] = useState("");
  const [aiError, setAiError] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  async function askAi() {
    if (props.accessMode !== "maker") { props.onRequestAccess(); return; }
    setAiLoading(true);
    setAiBrief("");
    setAiError("");
    try { setAiBrief(await props.onAskAi(idea.trim())); }
    catch (error) { setAiError(error instanceof Error ? error.message : "Could not complete that request."); }
    finally { setAiLoading(false); }
  }

  return (
    <>
      <header className="folio-simple-heading"><p className="folio-label">Maker workspace</p><h1>Start a design</h1><p>Describe what you want to fit, hold, or organize.</p></header>
      <section className="folio-maker-form">
        <label htmlFor="folio-idea">Your idea</label>
        <textarea id="folio-idea" value={idea} onChange={(event) => setIdea(event.target.value)} rows={4} placeholder="A narrow tray for the gap next to my drawer organizer…" />
        <div className="folio-maker-actions">
          <button className="primary-button" disabled={!idea.trim()} onClick={() => props.onStartIdea(idea.trim())}>Guided setup <ArrowRight size={16} /></button>
          <button className="secondary-button" disabled={!idea.trim() || aiLoading || props.accessMode === "checking"} onClick={() => void askAi()}>{props.accessMode === "maker" ? <WandSparkles size={16} /> : <LockKeyhole size={15} />}{aiLoading ? "Thinking…" : "Ask PrintPath AI"}</button>
        </div>
        {props.accessMode === "maker" && !props.aiConfigured && <p>AI is not configured for this workspace.</p>}
        {aiError && <p className="ai-response-error" role="alert">{aiError}</p>}
        {aiBrief && <div className="folio-ai-brief"><p>{aiBrief}</p><button className="text-link" onClick={() => props.onStartIdea(idea.trim() + "\n\nPrintPath AI intake:\n" + aiBrief)}>Continue with this brief <ArrowRight size={14} /></button></div>}
        <div className="folio-maker-actions"><button className="text-link" onClick={props.onNewProject}>Start blank <ArrowRight size={14} /></button>{props.accessMode === "maker" && <button className="text-link" onClick={props.onOpenProject}>Resume active design <ArrowRight size={14} /></button>}</div>
      </section>
      <details className="folio-disclosure"><summary>Print queue <ChevronRight size={16} aria-hidden="true" /></summary><ol className="folio-queue">{printPriorities.map(({ id, title, step }) => <li key={title}><a href={`#projects/${id}`}>{title}</a><p>{step}</p></li>)}</ol></details>
    </>
  );
}

type CatalogCategory = "Kitchen" | "Bathroom" | "Bedroom" | "Board Games" | "Plants" | "Desk & Workshop";

const catalogCategories: Array<"Popular" | CatalogCategory> = ["Popular", "Kitchen", "Bathroom", "Bedroom", "Board Games", "Plants", "Desk & Workshop"];

const catalogTemplates: Array<{
  id: StarterTemplate;
  title: string;
  category: CatalogCategory;
  description: string;
  time: string;
  parts: string;
  input: string;
  icon: typeof Grid3X3;
  tone: string;
  popular?: boolean;
}> = [
  { id: "utensil-tray", title: "Custom utensil tray", category: "Kitchen", description: "Measured lanes for the utensils you actually use, sized around the drawer and its awkward edges.", time: "~3 hr", parts: "1–2 parts", input: "Drawer + utensil groups", icon: PanelsTopLeft, tone: "sand", popular: true },
  { id: "sink-caddy", title: "Ventilated sink caddy", category: "Kitchen", description: "Drainable storage for a sponge, brush, and cloth with removable wet-zone pieces.", time: "~2.4 hr", parts: "2 parts", input: "Sink edge + tools", icon: Droplets, tone: "aqua" },
  { id: "bag-clip", title: "Reusable bag clips", category: "Kitchen", description: "A small batch of flexible clips matched to common snack, coffee, and freezer bags.", time: "~28 min", parts: "6 clips", input: "Bag fold thickness", icon: PackageCheck, tone: "sand" },
  { id: "loose-tray", title: "Exact-fit pantry tray", category: "Kitchen", description: "A production-ready measured tray for packets, small jars, or other loose pantry items.", time: "~1.5 hr", parts: "1 part", input: "Outer W × D × H", icon: Box, tone: "sand", popular: true },
  { id: "grid-customizer", title: "Custom drawer grid", category: "Desk & Workshop", description: "Centers full 42 mm cells and turns the leftover width into intentional edge space.", time: "~2–6 hr", parts: "2–6 parts", input: "Drawer W × D", icon: LayoutGrid, tone: "mint", popular: true },
  { id: "grid-edge-filler", title: "Edge & corner fillers", category: "Desk & Workshop", description: "Measured strips and corners that lock a standard grid into an awkward drawer.", time: "~45 min", parts: "1–4 parts", input: "Remaining gap", icon: PanelsTopLeft, tone: "mint" },
  { id: "grid-fractional-bin", title: "Fractional-width bins", category: "Desk & Workshop", description: "Half- and quarter-width storage when a full cell wastes too much room.", time: "~1.2 hr", parts: "1 part", input: "Object width", icon: Grid3X3, tone: "mint", popular: true },
  { id: "token-tray", title: "Pourable token tray", category: "Board Games", description: "Rounded token wells with a low pouring corner for fast setup and cleanup.", time: "~1.4 hr", parts: "1 part", input: "Token count + size", icon: Coins, tone: "coral", popular: true },
  { id: "card-holder", title: "Sleeved card holder", category: "Board Games", description: "A leaning card well sized for sleeved or unsleeved decks with finger access.", time: "~1.8 hr", parts: "1–2 parts", input: "Deck W × D × H", icon: CreditCard, tone: "coral" },
  { id: "board-game-insert", title: "Full box organizer", category: "Board Games", description: "Maps cards, boards, tokens, and player pieces into labeled printable modules.", time: "~8–16 hr", parts: "4–8 parts", input: "Box + components", icon: Gamepad2, tone: "coral" },
  { id: "vanity-organizer", title: "Vanity drawer organizer", category: "Bathroom", description: "Custom compartments around pipes, drawer rails, cosmetics, and daily tools.", time: "~3.5 hr", parts: "1–3 parts", input: "Drawer + obstacles", icon: Bath, tone: "aqua", popular: true },
  { id: "toothbrush-dock", title: "Toothbrush & razor dock", category: "Bathroom", description: "Ventilated upright storage with removable drip cups for easier cleaning.", time: "~2.1 hr", parts: "2 parts", input: "Handle diameters", icon: Droplets, tone: "aqua" },
  { id: "nightstand-dock", title: "Nightstand charging dock", category: "Bedroom", description: "A phone rest with routed charging cable, watch space, and pocket tray.", time: "~2.8 hr", parts: "1–2 parts", input: "Phone + cable", icon: BedDouble, tone: "violet", popular: true },
  { id: "jewelry-tray", title: "Stackable jewelry tray", category: "Bedroom", description: "Soft-corner compartments with optional ring rows and stack alignment.", time: "~2.4 hr", parts: "1 part", input: "Drawer footprint", icon: Gem, tone: "violet" },
  { id: "plant-drip-tray", title: "Exact-fit drip tray", category: "Plants", description: "A low-profile waterproof saucer matched to a planter’s actual base shape.", time: "~1.7 hr", parts: "1 part", input: "Pot base + runoff", icon: Flower2, tone: "leaf", popular: true },
  { id: "trellis-clips", title: "Plant & trellis clips", category: "Plants", description: "Reusable clips tuned to a stem and trellis diameter without pinching growth.", time: "~22 min", parts: "6–12 clips", input: "Stem + rod diameter", icon: Sprout, tone: "leaf" },
  { id: "propagation-stand", title: "Propagation tube stand", category: "Plants", description: "Stable modular holder for glass tubes with a broad water-safe footprint.", time: "~2.2 hr", parts: "1–2 parts", input: "Tube diameter", icon: Flower2, tone: "leaf" },
  { id: "cable-guide", title: "Measured cable guide", category: "Desk & Workshop", description: "Snap-in routing matched to cable thickness and the edge it mounts beneath.", time: "~30 min", parts: "2–8 clips", input: "Cable + edge", icon: Cable, tone: "slate" },
  { id: "wall-hook", title: "Purpose-fit wall hook", category: "Desk & Workshop", description: "A load-aware hook shaped around the exact object and mounting method.", time: "~1.1 hr", parts: "1 part", input: "Object + fastener", icon: Wrench, tone: "slate" },
];

function LibraryPage(props: DashboardProps) {
  const [activeCategory, setActiveCategory] = useState<(typeof catalogCategories)[number]>("Popular");
  const visible = catalogTemplates.filter((item) => activeCategory === "Popular" ? item.popular : item.category === activeCategory);
  return <>
    <header className="folio-simple-heading"><p className="folio-label">Design library</p><h1>Templates</h1><p>Start with a pattern. Make it fit your space.</p></header>
    <div className="folio-filters" role="group" aria-label="Template categories">{catalogCategories.map((category) => <button key={category} aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)}>{category}</button>)}</div>
    <div className="folio-template-grid">{visible.map((item) => {
      const Icon = item.icon;
      return <button key={item.id} className="folio-template" onClick={() => props.onUseTemplate(item.id)}>
        <span className={`minimal-template-icon tone-${item.tone}`}><Icon size={22} aria-hidden="true" /></span>
        <span><strong>{item.title}</strong><small>{item.input}</small></span><ArrowRight size={16} aria-hidden="true" />
      </button>;
    })}</div>
  </>;
}

function ProcessPage(props: DashboardProps) {
  const connected = props.bridgeStatus === "online";
  const steps = [
    ["Measure", "Capture the space and what needs to fit."],
    ["Design", "Choose a shape and confirm the clearances."],
    ["Slice", "Review the plate, material, and time in Bambu Studio."],
    ["Print", "Start the job from Studio when the printer is ready."],
  ];
  return <>
    <header className="folio-simple-heading"><p className="folio-label">Behind the work</p><h1>From idea to print.</h1></header>
    <ol className="folio-process">{steps.map(([title, caption]) => <li key={title}><h2>{title}</h2><p>{caption}</p></li>)}</ol>
    <a className="folio-solid-button" href="#make">Start a design <ArrowRight size={17} aria-hidden="true" /></a>
    <details className="folio-disclosure">
      <summary>Local Bambu Studio handoff <ChevronRight size={16} aria-hidden="true" /></summary>
      <p>Download the helper to open supported files directly in Bambu Studio. PrintPath never starts a print automatically.</p>
      <div className={`process-connection ${props.bridgeStatus}`}>
        {connected ? <Wifi size={17} /> : <WifiOff size={17} />}
        <span><strong>{props.bridgePaired ? "Ready on this computer" : connected ? "Helper found · pairing needed" : "Local helper not connected"}</strong><small>{props.bambuStudioDetected ? "Bambu Studio detected" : "Open or install Bambu Studio separately"}</small></span>
      </div>
      {!props.bridgePaired && <div className="process-pairing"><input value={props.pairingCode} onChange={(event) => props.onPairingCodeChange(event.target.value.toUpperCase())} placeholder="PP-XXXX-XXXX-XXXX" aria-label="PrintPath Bridge pairing code" /><button className="secondary-button" onClick={props.onCheckBridge}>{connected ? "Pair" : "Check"}</button></div>}
      <div className="process-actions"><a className="secondary-button" href="/downloads/printpath-bridge-windows.zip" download><Download size={16} /> Get local helper</a><button className="text-link" onClick={props.onOpenProject}>Open active design <ArrowRight size={15} /></button></div>
    </details>
    <details className="folio-disclosure"><summary>Where designs are saved <ChevronRight size={16} aria-hidden="true" /></summary><p>Drafts and checkpoints are saved in this browser. PrintPath does not store your Bambu account credentials.</p></details>
  </>;
}

function SettingsPage(props: DashboardProps) {
  const nozzleNotes: Record<number, string> = {
    0.2: "Fine detail, slower prints, thinner minimum features",
    0.4: "Best general-purpose default for early projects",
    0.6: "Faster, stronger walls, less tiny detail",
    0.8: "Fastest large parts, coarse details",
  };
  return (
    <>
      <PageHeader eyebrow="Machine setup" title="Your P1S profile" description="One trusted machine profile keeps every project check consistent." />
      <div className="settings-grid">
        <section className="page-card machine-settings-card">
          <PrinterProfile nozzle={props.nozzle} plate={props.plate} compact />
          <div className="settings-form">
            <label><span>Printer</span><div className="locked-field"><Printer size={16} /> Bambu Lab P1S <BadgeCheck size={16} /></div><small>Other machines can be added later.</small></label>
            <label><span>Installed nozzle</span><select value={props.nozzle} onChange={(event) => props.onNozzleChange(Number(event.target.value))}><option value={0.2}>0.2 mm</option><option value={0.4}>0.4 mm — included/default</option><option value={0.6}>0.6 mm</option><option value={0.8}>0.8 mm</option></select><small>{nozzleNotes[props.nozzle]}</small></label>
            <label><span>Build plate</span><select value={props.plate} onChange={(event) => props.onPlateChange(event.target.value)}>{plateOptions.map((plate) => <option key={plate}>{plate}</option>)}</select><small>The project review will always show this plate explicitly.</small></label>
          </div>
        </section>
        <section className="page-card limit-card">
          <span className="page-eyebrow">Known limits</span><h2>What PrintPath checks</h2>
          <div className="limit-list">
            <div><span><Box size={18} /></span><div><strong>Build envelope</strong><p>256 × 256 × 256 mm before skirts, brims, and purge space.</p></div></div>
            <div><span><CircleDot size={18} /></span><div><strong>Nozzle-aware walls</strong><p>Flags walls below two nozzle widths as a starting safeguard.</p></div></div>
            <div><span><Layers3 size={18} /></span><div><strong>Plate awareness</strong><p>Shows the selected surface at review and export.</p></div></div>
            <div><span><ShieldCheck size={18} /></span><div><strong>Human slice review</strong><p>Bambu Studio remains the final authority before printing.</p></div></div>
          </div>
          <button className="secondary-button setup-handoff-link" onClick={() => props.onNavigate("process")}><Workflow size={16} /> View print process <ChevronRight size={15} /></button>
        </section>
      </div>
    </>
  );
}

function ControlTowerPage(props: DashboardProps) {
  return (
    <>
      <PageHeader
        eyebrow="Control tower"
        title="One design record, wherever it runs."
        description="PrintPath keeps projects local today and exposes one storage boundary for a future Convex workspace—without creating a second application database."
        action={<button className="primary-button page-action" onClick={props.onOpenProject}><Wrench size={17} /> Open active design</button>}
      />
      <section className="page-card control-hero">
        <div><span className="control-status"><CircleDot size={14} /> Local source active</span><h2>{props.storageProvider}</h2><p>Drafts and immutable checkpoints live in this browser’s IndexedDB. Cloudflare only hosts the application files.</p></div>
        <div className="control-metrics"><span><strong>{Math.max(1, props.projectCount)}</strong><small>projects</small></span><span><strong>{props.versionCount}</strong><small>checkpoints</small></span><span><strong>{props.projectCompleted ? "Completed" : props.projectApproved ? "Approved" : "Draft"}</strong><small>active state</small></span></div>
      </section>

      <div className="control-grid">
        <section className="page-card control-card">
          <div className="control-card-heading"><span><Database size={19} /></span><div><small>DATA ROUTING</small><strong>Convex is the planned shared store</strong></div></div>
          <div className="data-route"><span className="active"><HardDrive size={16} /><strong>IndexedDB</strong><small>Active · offline-first</small></span><i /><span><Database size={16} /><strong>Convex</strong><small>{props.syncTarget} · not connected</small></span></div>
          <p>When enabled, the Convex adapter will own projects, versions, profiles, approvals, and artifact metadata. The local store becomes an offline cache and outbox.</p>
          <div className="control-note"><ShieldCheck size={16} /><span><strong>No database sprawl</strong><small>No D1 project database and no Bambu credentials in either store.</small></span></div>
        </section>

        <section className="page-card control-card">
          <div className="control-card-heading"><span><Workflow size={19} /></span><div><small>ORCHESTRATION</small><strong>{props.orchestrationLabel}</strong></div></div>
          <p>{props.orchestrationDetail}. The selected route is recorded in the design packet so expensive reasoning only runs when it adds value.</p>
          <div className="routing-lanes"><span className={props.orchestrationAgents === 0 ? "active" : ""}><strong>0 agents</strong><small>Known template</small></span><span className={props.orchestrationAgents === 1 ? "active" : ""}><strong>1 agent</strong><small>Ambiguous intent</small></span><span className={props.orchestrationAgents >= 2 ? "active" : ""}><strong>2 agents</strong><small>Plan + review</small></span></div>
        </section>

        <section className="page-card control-card wide">
          <div className="control-card-heading"><span><GitBranch size={19} /></span><div><small>CANONICAL DESIGN PACKET</small><strong>What the website now gives a modeling workflow</strong></div></div>
          <div className="packet-grid"><span><Check size={15} /> Object intent</span><span><Check size={15} /> Dimension meaning</span><span><Check size={15} /> Grid relationship</span><span><Check size={15} /> Fit and allowances</span><span><Check size={15} /> Printer profile</span><span><Check size={15} /> Orchestration route</span><span><Check size={15} /> Approval state</span><span><Check size={15} /> Artifact handoff</span></div>
          <div className="project-identity"><span>Active project</span><code>{props.projectId}</code><small>{props.lastSavedAt ? `Last local save ${new Date(props.lastSavedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "Waiting for first local save"}</small></div>
        </section>
      </div>
    </>
  );
}

function BridgePage(props: DashboardProps) {
  const connected = props.bridgeStatus === "online";
  return (
    <>
      <PageHeader
        eyebrow="Bambu handoff"
        title="Connect PrintPath to Bambu Studio."
        description="A small helper stays on this Windows computer so the website can create local files without ever receiving your Bambu credentials."
      />
      <section className="bridge-page-hero page-card">
        <div>
          <span className={`bridge-page-status ${props.bridgeStatus}`}>
            {connected ? <Wifi size={15} /> : <WifiOff size={15} />}
            {props.bridgeStatus === "checking" ? "Checking this computer" : connected ? `Bridge ${props.bridgeVersion || "online"}` : "Not connected yet"}
          </span>
          <h2>{props.bridgePaired ? "This browser is paired." : connected ? "Bridge found. Enter its pairing code." : "Start the bridge and allow local access."}</h2>
          <p>{props.bridgePaired ? "PrintPath can now save supported models locally and open them in Bambu Studio for your review." : connected ? "The helper only listens to this computer and never talks to your Bambu account." : "If the helper is already open, allow PrintPath to access local devices when your browser asks, then check again."}</p>
        </div>
        <div className="bridge-flow-visual" aria-hidden="true"><span><WandSparkles size={21} /></span><i /><span><HardDrive size={21} /></span><i /><span><Printer size={21} /></span></div>
      </section>

      <div className="bridge-page-grid">
        <section className="page-card bridge-install-card">
          <span className="page-eyebrow">One-time setup</span>
          <div className="install-step"><span>1</span><div><strong>Download the Windows bridge</strong><p>A small open-source ZIP containing the local helper and setup instructions.</p><a className="primary-button" href="/downloads/printpath-bridge-windows.zip" download><Download size={16} /> Download bridge</a></div></div>
          <div className="install-step"><span>2</span><div><strong>Extract it and start the helper</strong><p>Double-click <code>bridge/start-bridge.cmd</code>. Keep that window open while designing.</p></div></div>
          <div className="install-step"><span>3</span><div><strong>Allow local access, then pair</strong><p>Approve the browser’s local-device prompt and copy the helper code. It is local—not a Bambu password.</p><div className="page-pairing"><input value={props.pairingCode} onChange={(event) => props.onPairingCodeChange(event.target.value.toUpperCase())} placeholder="PP-XXXX-XXXX-XXXX" aria-label="PrintPath Bridge pairing code" /><button className="secondary-button" disabled={props.bridgeStatus === "checking"} onClick={props.onCheckBridge}><KeyRound size={15} /> {!connected ? "Check connection" : props.bridgePaired ? "Recheck" : "Pair"}</button></div></div></div>
        </section>

        <aside className="page-card bridge-trust-card">
          <span className="page-eyebrow">Safety boundary</span>
          <h2>Bambu stays in control.</h2>
          <div className="trust-list">
            <div><ShieldCheck size={17} /><span><strong>No account credentials</strong><small>Login remains inside Bambu Studio.</small></span></div>
            <div><HardDrive size={17} /><span><strong>Local files only</strong><small>Models stay under Documents/PrintPath Exports.</small></span></div>
            <div><Printer size={17} /><span><strong>No automatic print</strong><small>You inspect the sliced preview and press Print.</small></span></div>
          </div>
          <div className="studio-detection"><span className={!connected ? "pending" : props.bambuStudioDetected ? "detected" : "fallback"} /><div><strong>{!connected ? "Bambu detection pending" : props.bambuStudioDetected ? "Bambu Studio detected" : "Windows association fallback"}</strong><p>{!connected ? "Connect the helper before PrintPath checks this computer." : props.bambuStudioDetected ? "The bridge can launch it directly." : "The bridge will ask Windows to open the STL with its registered app."}</p></div></div>
          <a className="text-link bridge-source-link" href="https://github.com/WillyMLee/printpath/tree/codex/p1s-confidence-workflow/bridge" target="_blank" rel="noreferrer">Inspect the bridge source <ExternalLink size={14} /></a>
        </aside>
      </div>

      {props.bridgePaired && <section className="page-card bridge-ready-banner"><CircleDot size={18} /><div><strong>Ready for a supported design.</strong><p>Try the Exact-fit open tray, then use its Review step to create and open the STL.</p></div><button className="primary-button" onClick={() => props.onUseTemplate("loose-tray")}>Open starter template <ArrowRight size={15} /></button></section>}
      <section className="page-card print-runbook">
        <div className="runbook-heading"><span><PackageCheck size={20} /></span><div><small>SAFE PRINT RUNBOOK</small><h2>From approval to your P1S</h2><p>The bridge performs the file handoff. Bambu Studio remains the final safety stop.</p></div></div>
        <div className="runbook-columns">
          <div><strong>First print from this computer</strong><ol><li>Approve the intent statement in PrintPath.</li><li>Create the model and let it open in Bambu Studio.</li><li>Confirm P1S, 0.4 mm nozzle, Textured PEI Plate, and your loaded filament.</li><li>Click <b>Slice Plate</b>; inspect every layer for a continuous floor, walls, and no out-of-bounds warning.</li><li>Click <b>Print Plate</b>, select the P1S, and review the final confirmation.</li></ol></div>
          <div><strong><Smartphone size={16} /> Reprint from your phone</strong><ol><li>Keep the P1S bound to the same Bambu account used by Studio.</li><li>After the first cloud print, open Bambu Handy and look in your print history.</li><li>Select the approved job and use the app’s reprint flow, checking filament and plate again.</li></ol><p className="runbook-caution">PrintPath does not upload arbitrary files into Bambu Handy or store your Bambu login.</p></div>
        </div>
      </section>
    </>
  );
}

export default function Dashboard(props: DashboardProps) {
  return (
    <main className="workspace page-workspace" id="main-content" tabIndex={-1}>
      <nav className="pp-tools" aria-label="Workshop">
        {([["make", "Start a design"], ["library", "Templates"], ["settings", "My printer"], ["process", "Send to Bambu Studio"]] as const).map(([page, label]) => <a key={page} href={`#${page}`} aria-current={props.page === page ? "page" : undefined}>{label}</a>)}
      </nav>
      {props.page === "library" && <LibraryPage {...props} />}
      {props.page === "process" && <ProcessPage {...props} />}
      {props.page === "settings" && <SettingsPage {...props} />}
      {props.page === "make" && <DesignPage {...props} />}
    </main>
  );
}
