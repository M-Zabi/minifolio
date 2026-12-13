export type ArtifactCategory = "relic" | "monolith" | "citadel";
export type ArtifactOrientation = "portrait" | "landscape";

export interface ArtifactItem {
  id: string;
  src: string;
  plate: string;
  title: string;
  category: ArtifactCategory;
  orientation: ArtifactOrientation;
  width: number;
  height: number;
  provenance: string;
  note: string;
  alt: string;
}

/**
 * Curated archive of ancient syncretic artifacts, monoliths and ruined sanctuaries
 * stored under /public/artifacts for use across About, Writing and future essays.
 */
export const artifacts: readonly ArtifactItem[] = [
  {
    id: "city-sunken-citadel",
    src: "/artifacts/city-sunken-citadel.jpg",
    plate: "Plate I",
    title: "The Sunken Citadel",
    category: "citadel",
    orientation: "landscape",
    width: 1344,
    height: 756,
    provenance: "Carved sandstone · Crimson boughs · Mist canal",
    note: "A terraced temple city where dragon-prowed skiffs drift past ribbed stone spires at golden dusk.",
    alt: "Vast terraced golden-sandstone ancient citadel with ribbed temple domes, gabled watch-spires, crimson autumn trees, and a lone hooded figure steering a dragon-prowed boat across misty canal waters",
  },
  {
    id: "monolith-sky-ring",
    src: "/artifacts/monolith-sky-ring.jpg",
    plate: "Plate II",
    title: "The Sky Ring",
    category: "monolith",
    orientation: "landscape",
    width: 1344,
    height: 756,
    provenance: "Riveted iron · Patinated bronze · Basalt axis",
    note: "Interlocking celestial rings suspended motionless above northern waters beneath parting storm clouds.",
    alt: "Colossal ancient stone, iron, and corroded bronze celestial ring-engine levitating horizontally over a misty dark lagoon under storm clouds pierced by golden sunlight",
  },
  {
    id: "monolith-obelisk-gate",
    src: "/artifacts/monolith-obelisk-gate.jpg",
    plate: "Plate III",
    title: "The Obelisk Threshold",
    category: "monolith",
    orientation: "landscape",
    width: 1344,
    height: 756,
    provenance: "Battered pylon stone · Engraved bronze rings · Coastal basalt",
    note: "Twin weathered pylons held aloft by calendar wheels over salt-worn headland ruins.",
    alt: "Colossal fractured basalt and sandstone temple pylons encircled by patinated bronze astronomical rings hovering above mossy coastal ruins and dark sea at dusk",
  },
  {
    id: "monolith-leviathan-vessel",
    src: "/artifacts/monolith-leviathan-vessel.jpg",
    plate: "Plate IV",
    title: "The Leviathan Vessel",
    category: "monolith",
    orientation: "landscape",
    width: 1344,
    height: 756,
    provenance: "Oxidized bronze keel · Stepped sandstone spire · Solar fins",
    note: "A sanctuary barque adrift between twilight cloud banks, part longship and part temple tower.",
    alt: "Colossal oxidized bronze and basalt sanctuary-vessel fusing a dragon-prow longship keel, stepped sandstone temple spire, winged solar fins, and stabilizer rings drifting over a calm twilight sea",
  },
  {
    id: "monolith-pyramid-crown",
    src: "/artifacts/monolith-pyramid-crown.jpg",
    plate: "Plate V",
    title: "The Crowned Apex",
    category: "monolith",
    orientation: "landscape",
    width: 1344,
    height: 756,
    provenance: "Stepped volcanic masonry · Concentric astrolabe rings",
    note: "A severed stepped summit hovering above its mossy highland base in rain-laden mist.",
    alt: "Fractured stepped stone pyramid capstone encircled by weathered concentric astrolabe rings levitating above its mossy mountain base in misty highland crags",
  },
  {
    id: "relic-codex-cylinder",
    src: "/artifacts/relic-codex-cylinder.jpg",
    plate: "Plate VI",
    title: "The Rotary Codex",
    category: "relic",
    orientation: "landscape",
    width: 1344,
    height: 756,
    provenance: "Hammered brass · Bog-iron · Carnelian · Sandstone spindle",
    note: "Seven interlocking cipher drums incised with degree ticks, runic keys and geometric star seals.",
    alt: "Horizontal seven-drum weathered antique brass and blackened iron rotary cipher-cylinder on a sandstone-and-obsidian spindle with vermilion carnelian inlays on a deep obsidian void",
  },
  {
    id: "relic-sun-astrolabe",
    src: "/artifacts/relic-sun-astrolabe.jpg",
    plate: "Plate VII",
    title: "The Shikhara Astrolabe",
    category: "relic",
    orientation: "portrait",
    width: 864,
    height: 1152,
    provenance: "Cracked obsidian sphere · Verdigris bronze · Cinnabar recesses",
    note: "A dark celestial core braced between twin temple-finial prongs and toothed solar rings.",
    alt: "Antique bronze and dark iron celestial astrolabe with verdigris patina, carved runes, twin stepped temple-finial prongs, and a cracked black obsidian sphere banded in gold on a dark void",
  },
  {
    id: "relic-horizon-astrolabe",
    src: "/artifacts/relic-horizon-astrolabe.jpg",
    plate: "Plate VIII",
    title: "The Solstice Instrument",
    category: "relic",
    orientation: "portrait",
    width: 864,
    height: 1152,
    provenance: "Burnished bronze · Winged horizon blades · Obsidian core",
    note: "Built to measure the longest dusk; its horizontal arms mark the hinge between light and shadow.",
    alt: "Antique gilded bronze astrolabe with tall twin vertical prongs, horizontal solstice horizon arms, engraved glyph ring, and cracked dark obsidian center on a dark obsidian void",
  },
  {
    id: "relic-vegvisir-compass",
    src: "/artifacts/relic-vegvisir-compass.jpg",
    plate: "Plate IX",
    title: "The Wayfinder’s Dial",
    category: "relic",
    orientation: "portrait",
    width: 864,
    height: 1152,
    provenance: "Volcanic basalt · Lapis & turquoise inlay · Forged iron ankh",
    note: "Eight runic staves nested inside carved lotus petals for keeping bearings across uncharted fog.",
    alt: "Ancient basalt, Chola bronze, turquoise and lapis navigator compass topped with a forged iron ankh loop, centering runic wayfinder staves within carved lotus petals on a dark void",
  },
  {
    id: "relic-yantra-compass",
    src: "/artifacts/relic-yantra-compass.jpg",
    plate: "Plate X",
    title: "The Yantra Compass",
    category: "relic",
    orientation: "portrait",
    width: 864,
    height: 1152,
    provenance: "Chola bronze · Smoky quartz · Geometric star matrix",
    note: "Interlocking triangles under a brass gimbal needle: a system reduced to pure proportion.",
    alt: "Ancient basalt and bronze astronomical compass-key inlaid with turquoise and lapis uniting a geometric nine-triangle yantra star core beneath a brass gimbal needle on a dark void",
  },
  {
    id: "relic-serpent-stela",
    src: "/artifacts/relic-serpent-stela.jpg",
    plate: "Plate XI",
    title: "The Feathered Stela",
    category: "relic",
    orientation: "portrait",
    width: 864,
    height: 1152,
    provenance: "Fractured sandstone · Obsidian shards · Cinnabar & gold leaf",
    note: "A plumed serpent coiled around a carved lotus wheel beneath a winged solar disc, stapled in iron.",
    alt: "Fractured golden-sandstone ancient stela bound by iron clamps and black obsidian shards, carved with a coiled feathered serpent around a lotus medallion beneath a winged solar disc",
  },
  {
    id: "relic-jormungandr-stela",
    src: "/artifacts/relic-jormungandr-stela.jpg",
    plate: "Plate XII",
    title: "The Knotwork Tablet",
    category: "relic",
    orientation: "portrait",
    width: 864,
    height: 1152,
    provenance: "Carved sandstone · Volcanic glass · Forged iron clamps",
    note: "Bound together across ancient fractures: interlace bands, lotus symmetry and weathered gold dust.",
    alt: "Fractured monolithic sandstone tablet stitched with hammered iron staples and black obsidian wedges, carved with Norse knotwork, world-serpent coils, lotus chakra, and winged solar disc",
  },
  {
    id: "relic-sovereign-helm",
    src: "/artifacts/relic-sovereign-helm.jpg",
    plate: "Plate XIII",
    title: "The Scholar-King’s Helm",
    category: "relic",
    orientation: "portrait",
    width: 864,
    height: 1152,
    provenance: "Blackened iron · Mosaic turquoise · Hammered temple brass",
    note: "Salt-pitted ironwork crowned with a miniature temple spire and a hammered gold solar brow.",
    alt: "Ceremonial blackened iron spectacle-helm engraved with interlace patterns, inlaid with an obsidian-and-turquoise mosaic brow band, hammered gold solar disc, and brass temple-spire crest on a dark void",
  },
] as const;

export type ArtifactId = (typeof artifacts)[number]["id"];

export function getArtifact(id: ArtifactId): ArtifactItem {
  return artifacts.find((a) => a.id === id) ?? artifacts[0];
}

/** Curated specimens featured in the interactive Field Archive viewer on /about. */
export const aboutArchivePlates: readonly ArtifactItem[] = [
  getArtifact("monolith-pyramid-crown"),
  getArtifact("relic-codex-cylinder"),
  getArtifact("monolith-obelisk-gate"),
  getArtifact("monolith-leviathan-vessel"),
  getArtifact("relic-jormungandr-stela"),
  getArtifact("monolith-sky-ring"),
];
