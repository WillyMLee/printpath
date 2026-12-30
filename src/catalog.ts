/** Everything visitors can download. Add an entry here to publish a print. */
export type PrintFile = { label: string; url: string };
export type Print = {
  id: string;
  name: string;
  line: string;
  about: string;
  picture: string;
  alt: string;
  tall: number;
  /** The color its page and card stand on. */
  field: string;
  /** The print plate, a deeper shade of the same color. */
  plateColor: string;
  time: string;
  filament: string;
  pieces: string;
  /** Largest plate, in mm. Used to answer "will it fit my printer?" */
  plate: [width: number, depth: number, height: number];
  files: PrintFile[];
  moreFiles?: PrintFile[];
  need: string[];
  steps: Array<[title: string, text: string]>;
  careful: string[];
  details: Array<[label: string, value: string]>;
  guide: string;
  extra?: { image: string; alt: string; text: string }[];
};

const planter = "/projects/geometric-planter-dec-2026";
const scooter = "/projects/pocket-scooter-dec-2026";
const hex = "/projects/magnetic-hex-token";

const vaseSteps = (name: string): Print["steps"] => [
  ["Open the file", "Open the STL in your slicer and choose your printer. The vase should stand upright, 245 mm tall."],
  ["Pick the settings", "Choose PETG filament, 0.2 mm layers, 15% infill and no supports. Don't use vase mode: the wall is already the right thickness."],
  ["Add a brim", "A 6 mm brim helps a tall print stay stuck to the plate."],
  ["Slice and check", `Look through the preview. The floor should be solid and the rim should be one unbroken line. Then print the ${name}.`],
  ["Test it with water", "Fill it over a sink, then leave it on a dry towel for 12 hours before it goes on furniture."],
];
const vaseCareful = ["Printed vases can seep, even when they look solid. If yours does, use a liner or keep it for dried flowers.", "It's a long print, so check that the first few layers have stuck before you walk away."];

export const prints: Print[] = [
  {
    id: "pocket-scooter",
    name: "Pocket Scooter",
    line: "A Vespa-style desk toy that clicks together.",
    about: "A little desk scooter with wheels designed to spin. The pieces click together, so there's no glue and no screws. The number plate says Franz '27.",
    picture: "/prints/scooter.webp",
    alt: "A white toy scooter with a black saddle and a yellow headlight",
    tall: 83,
    field: "#f2583a",
    plateColor: "#c2351b",
    time: "About 2 h 35 min",
    filament: "About 60 g PLA",
    pieces: "17 pieces",
    plate: [237.4, 241.5, 55],
    files: [{ label: "Download scooter", url: `${scooter}/pocket-scooter-franz-27.3mf` }],
    need: ["PLA in white, black, yellow and red", "A printer that can change colors, such as a Bambu with an AMS", "Fine sandpaper, in case a click is tight"],
    steps: [
      ["Open the file", "Open it in Bambu Studio and choose your printer. Everything is already laid out on one plate."],
      ["Match your colors", "Load white in slot 1, black in 2, yellow in 3 and red in 4. Can't change colors? Set every part to the same filament and print it in one color."],
      ["Leave the pieces where they are", "Don't move them or use Auto Arrange. The gaps keep the print head from bumping finished pieces."],
      ["Slice and print", "No supports needed."],
      ["Click it together", "Start with one hub cap on an axle to feel the click. If it's too tight, sand it lightly. The build guide covers the rest."],
    ],
    careful: ["It has small parts, so keep it away from small children.", "The clicks and the spinning wheels have only been tested in a computer simulation so far."],
    details: [["Finished size", "117 × 60 × 83 mm"], ["Made for", "Bambu Lab P1S, 0.4 mm nozzle, Textured PEI plate"], ["Layer height", "0.2 mm"], ["Supports", "None"], ["Color changes", "3, wasting about 2 g"], ["Print order", "By object"]],
    guide: `${scooter}/PRINT-GUIDE.md`,
    extra: [{ image: `${scooter}/back.webp`, alt: "The back of the scooter, with a red tail light and a yellow plate that says Franz '27", text: "The back, with its Franz '27 plate" }, { image: `${scooter}/pieces.webp`, alt: "All the scooter's printed pieces laid out", text: "The pieces you'll click together" }],
  },
  {
    id: "geometric-planter",
    name: "Geometric Planter",
    line: "A swirly pot with its own water catcher.",
    about: "A low, rounded pot with drain holes, plus a dish that catches the water. The pot lifts out for watering.",
    picture: "/prints/planter.webp",
    alt: "A cream planter with swirling sides sitting in a terracotta dish",
    tall: 151,
    field: "#a9cbe6",
    plateColor: "#5b8fbd",
    time: "6 h 35 min",
    filament: "409 g PLA",
    pieces: "2 pieces",
    plate: [242.4, 242.4, 145.4],
    files: [{ label: "Download pot", url: `${planter}/planter-pot.3mf` }, { label: "Download water catcher", url: `${planter}/planter-drip-plate.3mf` }],
    need: ["About 410 g of PLA: 297 g for the pot, 112 g for the catcher", "A printer with a 256 mm plate", "A towel for the leak test"],
    steps: [
      ["Open the pot file", "Open it in Bambu Studio and choose your printer. The pot nearly fills the plate, so keep it centered."],
      ["Pick the settings", "Choose your PLA and the 0.20 mm Standard profile. The file takes care of the rest."],
      ["Slice and print", "No supports needed. The pot takes about 4 h 54 min with Bambu PLA Basic. Other PLA can be slower."],
      ["Print the water catcher", "Clear the plate, then do the same with the second file. It takes about 1 h 41 min."],
      ["Test for leaks", "Leave water in the catcher overnight on a towel before it goes on wood."],
    ],
    careful: ["Lift a full pot from underneath, not by the rim.", "Leave the pot somewhere cool. PLA can soften in a hot car or a very sunny window."],
    details: [["Finished size", "242 × 242 × 151 mm"], ["Made for", "Bambu Lab P1S, 0.4 mm nozzle, Textured PEI plate"], ["Layer height", "0.24 mm"], ["Walls and infill", "2 walls, 15% infill"], ["Supports", "None"], ["Wall thickness", "1.8 mm, with a 1.4 mm floor in the catcher"]],
    guide: `${planter}/PRINT-GUIDE.md`,
    extra: [{ image: `${planter}/drip-plate.webp`, alt: "The empty water catcher with six raised ribs", text: "Ribs in the catcher hold the pot above the water" }],
  },
  {
    id: "porcelain-reed-vase",
    name: "Porcelain Reed Vase",
    line: "Tall, quiet and finely ribbed.",
    about: "A plain vase with 36 fine ribs and a wide, round opening. It looks best in white.",
    picture: "/prints/porcelain-reed.webp",
    alt: "A tall white vase with fine vertical ribs",
    tall: 245,
    field: "#2c4ccc",
    plateColor: "#16287c",
    time: "About 9–11 h",
    filament: "About 275 g PETG",
    pieces: "1 piece",
    plate: [116.7, 116.7, 245],
    files: [{ label: "Download vase", url: "/projects/porcelain-reed-vase-aug-2026.stl" }],
    need: ["About 275 g of PETG", "A printer that can print 245 mm tall", "A towel for the leak test"],
    steps: vaseSteps("vase"),
    careful: vaseCareful,
    details: [["Finished size", "116.7 × 116.7 × 245 mm"], ["Opening", "About 91 mm"], ["Wall and floor", "2.4 mm wall, 3.2 mm floor"], ["Layer height", "0.2 mm"], ["Walls", "4"], ["Supports", "None"]],
    guide: "/projects/porcelain-reed-vase-aug-2026-print-guide.md",
  },
  {
    id: "petal-twist-vase",
    name: "Petal Twist Vase",
    line: "Eight soft folds and a scalloped rim.",
    about: "A rounded vase that narrows toward a petal-shaped opening. Good for a small bunch of flowers.",
    picture: "/prints/petal-twist.webp",
    alt: "A coral vase with soft vertical folds and a scalloped rim",
    tall: 245,
    field: "#f6beb4",
    plateColor: "#d98072",
    time: "Most of a day",
    filament: "About 250 g PETG",
    pieces: "1 piece",
    plate: [122.6, 122.6, 245],
    files: [{ label: "Download vase", url: "/projects/petal-twist-vase-aug-2026.stl" }],
    need: ["About 250 g of PETG", "A printer that can print 245 mm tall", "A towel for the leak test"],
    steps: vaseSteps("vase"),
    careful: vaseCareful,
    details: [["Finished size", "122.6 × 122.6 × 245 mm"], ["Opening", "About 77 mm"], ["Wall and floor", "2.4 mm wall, 3.2 mm floor"], ["Layer height", "0.2 mm"], ["Walls", "6"], ["Supports", "None"]],
    guide: "/projects/petal-twist-vase-aug-2026-print-guide.md",
  },
  {
    id: "leaf-bloom-vase",
    name: "Leaf Bloom Vase",
    line: "A leafy vase that opens wide at the top.",
    about: "Seven leaf-like folds rise into a flared rim, with room for a fuller, leafier bunch.",
    picture: "/prints/leaf-bloom.webp",
    alt: "A green vase with twisting folds and a flared, leafy rim",
    tall: 245,
    field: "#f0dca4",
    plateColor: "#c99a3a",
    time: "Most of a day",
    filament: "About 260 g PETG",
    pieces: "1 piece",
    plate: [122.9, 122.5, 245],
    files: [{ label: "Download vase", url: "/projects/leaf-bloom-vase-aug-2026.stl" }],
    need: ["About 260 g of PETG", "A printer that can print 245 mm tall", "A towel for the leak test"],
    steps: vaseSteps("vase"),
    careful: vaseCareful,
    details: [["Finished size", "122.9 × 122.5 × 245 mm"], ["Opening", "About 105 mm"], ["Layer height", "0.2 mm"], ["Supports", "None"]],
    guide: "/projects/leaf-bloom-vase-aug-2026-print-guide.md",
  },
  {
    id: "token-trays",
    name: "Magnetic Token Trays",
    line: "Snap-together trays for board game pieces.",
    about: "Six-sided trays that hold tokens and join with small magnets. The starter set makes two.",
    picture: "/prints/hex.webp",
    alt: "Two blue six-sided trays with twelve small magnet cups",
    tall: 22,
    field: "#f7b731",
    plateColor: "#d6860c",
    time: "About 5–6 h",
    filament: "About 80 g PLA",
    pieces: "2 trays, 12 cups",
    plate: [200, 113.4, 22],
    files: [{ label: "Download magnet test", url: `${hex}-tray-fit-coupon-aug-2026.stl` }, { label: "Download starter set", url: `${hex}-two-pod-starter-kit-aug-2026.stl` }],
    moreFiles: [
      { label: "One tray, open", url: `${hex}-tray-single-aug-2026.stl` },
      { label: "One tray, two sections", url: `${hex}-tray-split-aug-2026.stl` },
      { label: "One tray, three sections", url: `${hex}-tray-triple-aug-2026.stl` },
      { label: "Spare magnet cup", url: `${hex}-magnet-cup-6x2-aug-2026.stl` },
    ],
    need: ["About 80 g of PLA", "12 round magnets, 6 × 2 mm", "Super glue or two-part epoxy"],
    steps: [
      ["Print the magnet test first", "It's a small strip with three hole sizes. Find the one that holds your magnets firmly without cracking."],
      ["Print the starter set", "Use 0.2 mm layers, 3 walls, 15% infill and no supports."],
      ["Check which way the magnets face", "Magnets push apart if one is flipped. Mark the tray sides A and B in turn, and put the magnets one way up on A sides and the other way up on B sides."],
      ["Try one pair", "Glue one cup on each tray and check that they pull together. Then glue the rest."],
    ],
    careful: ["Small magnets are dangerous if swallowed. Keep them away from children and pets.", "Keep magnets away from pacemakers and other medical devices.", "The trays aren't food safe."],
    details: [["Tray size", "96 × 83 × 22 mm each"], ["Starter set on the plate", "200 × 113 mm"], ["Layer height", "0.2 mm"], ["Walls and infill", "3 walls, 12–15% infill"], ["Supports", "None"]],
    guide: `${hex}-system-aug-2026-print-guide.md`,
  },
];

export const printers = [
  { id: "a1-mini", label: "Bambu A1 mini", size: [180, 180, 180] },
  { id: "bambu-256", label: "Bambu A1, P1P, P1S or X1C", size: [256, 256, 256] },
  { id: "medium", label: "Other, about 220 × 220 × 250 mm", size: [220, 220, 250] },
  { id: "large", label: "Other, 256 mm or bigger", size: [256, 256, 256] },
] as const;
export type PrinterId = (typeof printers)[number]["id"] | "";

export function fits(print: Print, printerId: PrinterId): boolean | undefined {
  const printer = printers.find((item) => item.id === printerId);
  if (!printer) return undefined;
  const [bedShort, bedLong] = [printer.size[0], printer.size[1]].sort((a, b) => a - b);
  const [short, long] = [print.plate[0], print.plate[1]].sort((a, b) => a - b);
  return short <= bedShort && long <= bedLong && print.plate[2] <= printer.size[2];
}

/** Addresses from the previous site keep working. */
export const oldPrintIds: Record<string, string> = { vase: "porcelain-reed-vase", magnetic: "token-trays" };

export type Idea = { id: string; name: string; line: string; image: string; stage: "Being tested" | "Made to measure" | "Just an idea"; start?: string; files?: PrintFile[]; credit?: boolean; gallery?: Array<{ image: string; label: string }> };

const p = "/projects/";
export const ideas: Idea[] = [
  { id: "oral-b-dock-slim", name: "Oral-B Charger Dock", line: "Holds two toothbrush chargers and two cups, with the cords tucked underneath. A test piece is ready; the full dock still needs a catch at the front.", image: `${p}oral-b-dock-r6-vertical-dec-2026/dock-assembly.webp`, stage: "Being tested", credit: true,
    files: [{ label: "Charger test piece (1 h 14 min, 30 g)", url: `${p}oral-b-dock-r6-vertical-dec-2026/r6-charger-and-clip-fit-SLICED-PREVIEW.3mf` }, { label: "Full dock, for looking only", url: `${p}oral-b-dock-r6-vertical-dec-2026/r6-full-dock-SOURCE.3mf` }, { label: "Test guide", url: `${p}oral-b-dock-r6-vertical-dec-2026/FIT-GUIDE.md` }, { label: "Older version's guide", url: `${p}oral-b-clip-dock-r4-dec-2026/PRINT-GUIDE.md` }],
    gallery: [{ image: `${p}oral-b-dock-r6-vertical-dec-2026/wire-crossover.webp`, label: "Cords cross under the lid" }] },
  { id: "printer-stand-wire-panels", name: "Printer Stand Panels", line: "Black panels that clip onto a printer stand and hide the wires.", image: `${p}printer-stand-wire-panels-product-draft.png`, stage: "Being tested" },
  { id: "printer-stand-plant-shelf", name: "Printer Stand Plant Shelf", line: "Lift-off trays that turn the top of a printer stand into a plant shelf.", image: `${p}stand-crossbeam-shelf-current.png`, stage: "Being tested" },
  { id: "drawer-gap", name: "Drawer Gap Tray", line: "One long tray that fills the leftover gap beside a drawer organizer. It was made for one drawer, so yours would need its own size.", image: `${p}drawer-gap-tray-aug-2026-product.png`, stage: "Made to measure" },
  { id: "printer-stand-drawer", name: "Printer Stand Drawer", line: "A slim tool drawer that hangs under a printer stand.", image: `${p}printer-stand-drawer-oct-2026/drawer-closed-study.png`, stage: "Just an idea" },
  { id: "flower-bouquet", name: "Printed Flowers", line: "Snap-together flowers with swappable centers, made to go in the Porcelain Reed Vase.", image: `${p}evergarden-bouquet-product-draft.png`, stage: "Just an idea",
    start: "Continue the Porcelain Reed Evergarden bouquet. Keep the approved 245 mm white fine-fluted vase. Design seven reusable 3D-printed flowers using three original head silhouettes, one universal keyed stem joint, flat-print stems and leaves, separate snap-fit color centers, and a removable arrangement grid for the approximately 91 mm vase opening. Keep every part support-free for a Bambu Lab P1S with a 0.4 mm nozzle and split the bouquet into practical color plates without requiring an AMS." },
  { id: "phone-stands", name: "Phone Stands", line: "Three looks for one phone stand: a manta ray, a shell and a tiny farm.", image: `${p}tidepool-buddy-product-draft.png`, stage: "Just an idea",
    gallery: [{ image: `${p}tidepool-buddy-product-draft.png`, label: "Tidepool Buddy" }, { image: `${p}capiz-cove-product-draft.png`, label: "Capiz Cove" }, { image: `${p}cozy-harvest-product-draft.png`, label: "Cozy Harvest" }] },
  { id: "seven-wonders", name: "7 Wonders Duel Organizer", line: "Four trays that sort the cards, coins and tokens inside the game box.", image: `${p}seven-wonders-duel-organizer-concept.svg`, stage: "Just an idea",
    files: [{ label: "Layout notes", url: `${p}seven-wonders-duel-organizer-v1-aug-2026.md` }],
    start: "A responsive four-module 7 Wonders Duel organizer for the base game: an Age card bank for 73 cards at 44 × 68 mm, a Wonder cradle for 12 cards at 65 × 100 mm, a three-value coin bank, and a token caddy for Progress, Military, and Conflict pieces. Published outer boxes vary around 205–208 mm square; confirm only the inside box dimensions and usable height, sleeve brand or unsleeved plus expansion scope, and board/rule stack thickness plus storage orientation before CAD." },
  { id: "cozy", name: "Cozy Stickerville Organizer", line: "Keeps each year's cards, the resources and your saved game in order.", image: `${p}cozy-stickerville-organizer-concept.svg`, stage: "Just an idea",
    files: [{ label: "Layout notes", url: `${p}cozy-stickerville-organizer-v1-aug-2026.md` }],
    start: "A Cozy Stickerville campaign organizer for the published 305 × 225 × 51 mm box and 181 unsleeved 63 × 88 mm cards, with a ten-deck Year Library, ordered Catalog Library, four lift-out resource bowls, a die home, a dock for the supplied save-game box, and a supported top layer for the map, sticker book, and storybook. Confirm only the inside box dimensions, supplied save box outside size, and flat stack thickness plus storage orientation before CAD." },
  { id: "sink-rack-drain-bridge", name: "Sink Rack Drain", line: "A small channel that carries drips from a drying rack into the sink.", image: `${p}sink-rack-drain-bridge-concept.svg`, stage: "Just an idea" },
  { id: "retainer-drying-dock", name: "Retainer Dock", line: "A vented home where a retainer or night guard can dry.", image: `${p}retainer-drying-dock-concept.svg`, stage: "Just an idea" },
  { id: "shower-tool-rail", name: "Shower Rail", line: "Hooks for a squeegee, a loofah and a scrub brush.", image: `${p}shower-tool-rail-concept.svg`, stage: "Just an idea" },
  { id: "perfume-susan", name: "Perfume Turntable", line: "A low spinning tray that keeps every bottle in reach.", image: `${p}perfume-lazy-susan-concept.svg`, stage: "Just an idea" },
  { id: "ceramic-risers", name: "Cabinet Risers", line: "Little shelves that split tall cupboard space for plates and bowls.", image: `${p}ceramic-cabinet-risers-concept.svg`, stage: "Just an idea" },
  { id: "steam-controller-dock", name: "Steam Controller Dock", line: "A stand for the controller and its charging puck.", image: `${p}steam-controller-dock-concept.svg`, stage: "Just an idea" },
  { id: "token-upgrades", name: "Better Game Tokens", line: "Chunkier replacement pieces for board games.", image: `${p}board-game-token-upgrades-concept.svg`, stage: "Just an idea" },
  { id: "magnetic-island", name: "3D Island Board", line: "A raised, magnetic board for hex-tile island games.", image: `${p}magnetic-3d-island-board-concept.svg`, stage: "Just an idea" },
  { id: "film-camera-tools", name: "Film Camera Kit", line: "Lens caps, stands and trays for old cameras.", image: `${p}film-camera-tools-concept.svg`, stage: "Just an idea" },
  { id: "pottery-stamps", name: "Pottery Stamps", line: "Personal maker's marks to press into clay.", image: `${p}pottery-signature-stamps-concept.svg`, stage: "Just an idea" },
  { id: "quiet-utility-kit", name: "Apartment Helpers", line: "A key ledge, a remote holder and other small fixes for clutter.", image: `${p}apartment-quiet-utility-concept.svg`, stage: "Just an idea" },
];
