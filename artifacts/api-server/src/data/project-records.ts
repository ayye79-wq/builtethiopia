/**
 * Researched corrections, photos and sources for the atlas records.
 *
 * These are layered over the matching database row (by slug) until an editor
 * saves that record; from then on the database row is used as it stands. See
 * `withRecord` and `seedValues`. Every figure here appears in one of the listed
 * sources. `null` removes a value no source could be found for.
 */
export const RESEARCHED_AT = "2026-12-14T00:00:00.000Z";

interface Source {
  title: string;
  url: string;
}

interface ProjectRecord {
  status?: "completed" | "ongoing" | "planned";
  shortDescription?: string;
  description?: string;
  historicalSignificance?: string | null;
  investmentAmount?: string | null;
  completionYear?: number | null;
  /** Shown instead of SNNPR, which the region table still lists although it no longer exists. */
  regionName?: string;
  photo: { file: string; alt: string; credit: string; sourceUrl: string };
  sourceOrganization: string;
  sources: Source[];
  /** Replacement descriptions, keyed by attraction name. */
  attractions?: Record<string, string>;
}

const ena = (id: string, title: string): Source => ({
  title: `${title} (Ethiopian News Agency)`,
  url: `https://www.ena.et/web/eng/w/${id}`,
});

const RECORDS: Record<string, ProjectRecord> = {
  "addis-ababa-corridor-development": {
    status: "ongoing",
    completionYear: null,
    investmentAmount: null,
    shortDescription:
      "A phased rebuild of Addis Ababa's main roads with new walkways, cycle lanes and public spaces.",
    description:
      "The Addis Ababa Corridor Development project is rebuilding the capital's main roads in phases. Reporting by the state news agency in 2024 put the programme at about 240 kilometres of road and related infrastructure, including more than 48 kilometres of newly asphalted road, 96 kilometres of pedestrian walkways and 100 kilometres of cycle lanes. The first phase has been completed and a second phase followed, including the 314-hectare Arat Kilo to Entoto corridor opened in August 2025.",
    photo: {
      file: "addis-corridor",
      alt: "Aerial view of rebuilt roads and public space in Addis Ababa",
      credit: "Addis Ababa Corridor & Riverside Project",
      sourceUrl: "https://corridorandriverside.gov.et/",
    },
    sourceOrganization: "Ethiopian News Agency; Addis Ababa Corridor & Riverside Project",
    sources: [
      ena("eng_5073575", "Transforming Addis Ababa"),
      ena("eng_5625627", "First phase complete, second phase under way"),
      ena("eng_7071779", "Arat Kilo to Entoto corridor opened"),
      { title: "Addis Ababa Corridor & Riverside Project", url: "https://corridorandriverside.gov.et/" },
    ],
  },
  "sheger-river-restoration": {
    status: "ongoing",
    completionYear: null,
    investmentAmount: "29 billion ETB",
    shortDescription:
      "Riverside parks, paths and cleaner water along Addis Ababa's rivers, opening in stages since 2020.",
    description:
      "Launched in 2019 as Beautifying Sheger, this project is turning the banks of Addis Ababa's rivers into public green space, from the Entoto hills down towards Akaki. It was announced at 29 billion birr; official reports give its planned length as between 51 and 58 kilometres. Sheger Park opened in September 2020 and a second phase in October 2022. In June 2026 a 9.6-kilometre stretch from Entoto to Kechene and a 10.5-kilometre stretch along the Kebena River were inaugurated.",
    historicalSignificance: null,
    photo: {
      file: "sheger-riverside",
      alt: "Kebena dam and riverside park in Addis Ababa at dusk",
      credit: "Ethiopian News Agency",
      sourceUrl: "https://www.ena.et/web/eng/w/eng_9202877",
    },
    sourceOrganization: "Ethiopian News Agency",
    sources: [
      ena("en_6343", "Project to make river banks green launched, 2019"),
      ena("en_16822", "Sheger Park inaugurated, 2020"),
      ena("en_39695", "Second phase of Sheger Park inaugurated, 2022"),
      ena("eng_8973695", "Entoto to Kechene riverside inaugurated, 2026"),
      ena("eng_9202877", "Kebena Reborn: from polluted river to urban oasis, 2026"),
    ],
    attractions: {
      "Sheger Cycling Path": "Cycling and walking routes along the restored riverbanks.",
    },
  },
  "lalibela-rock-hewn-churches": {
    shortDescription:
      "Eleven medieval churches carved from solid rock, still in use as places of worship.",
    description:
      "Lalibela is home to eleven medieval churches carved out of the rock around the 12th and 13th centuries, a project traditionally attributed to King Lalibela. They are a UNESCO World Heritage Site and remain active places of worship. Bete Medhane Alem is supported by 72 pillars, while Bete Giyorgis is a free-standing church in the shape of a cross. The French-backed Sustainable Lalibela project has been working on conservation since March 2021.",
    photo: {
      file: "lalibela",
      alt: "Bete Giyorgis, the church of Saint George, in Lalibela",
      credit: "Hulivili, CC BY 2.0 (resized)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bete_Giyorgis_Lalibela.jpg",
    },
    sourceOrganization: "Visit Ethiopia; Ethiopian News Agency; UNESCO",
    sources: [
      { title: "Lalibela (Visit Ethiopia, Ministry of Tourism)", url: "https://visitethiopia.et/space/lalibela-1" },
      ena("eng_2886717", "Sustainable Lalibela project"),
      { title: "Rock-Hewn Churches, Lalibela (UNESCO)", url: "https://whc.unesco.org/en/list/18/" },
    ],
  },
  "hawassa-industrial-park": {
    regionName: "Sidama",
    completionYear: null,
    investmentAmount: null,
    shortDescription:
      "A 300-hectare special economic zone with 52 factory sheds, built around textiles and clothing.",
    description:
      "Hawassa Industrial Park, in Sidama Region, is now designated a special economic zone. The Ethiopian Investment Commission lists it at 300 hectares with 52 sheds, for textiles, clothing and leather. In August 2024 its general manager reported 24,000 jobs and 44 million US dollars in exports for the previous fiscal year. Solar equipment factories were inaugurated in the park in 2026.",
    historicalSignificance: null,
    photo: {
      file: "hawassa-industrial-park",
      alt: "Buildings beside a pond at Hawassa Industrial Park",
      credit: "Ethiopian Investment Commission",
      sourceUrl: "https://investethiopia.gov.et/sezs/public-sezs/",
    },
    sourceOrganization: "Ethiopian Investment Commission; Ethiopian News Agency",
    sources: [
      { title: "Public special economic zones (Ethiopian Investment Commission)", url: "https://investethiopia.gov.et/sezs/public-sezs/" },
      ena("eng_5075948", "Jobs and exports at Hawassa Industrial Park, 2024"),
      ena("eng_8721673", "Solar factories inaugurated at Hawassa, 2026"),
    ],
  },
  "aksum-obelisks-heritage-site": {
    completionYear: 300,
    shortDescription:
      "Carved granite stelae of the Aksumite kingdom, the largest cut from a single 33-metre block.",
    description:
      "The stelae of Aksum were raised by the Aksumite kingdom in what is now Tigray. The largest, a 33-metre granite block attributed to a 3rd-century king, fell and broke; the two tallest still standing are about 25 and 23 metres high. One stele taken to Rome in 1937 came back in 2005 and was raised again in 2008. Aksum has been a UNESCO World Heritage Site since 1980.",
    photo: {
      file: "aksum",
      alt: "Standing and fallen stelae in the northern stelae field, Aksum",
      credit: "Sailko, CC BY 3.0 (resized)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Aksum,_parco_delle_stele_settentrionali,_04.jpg",
    },
    sourceOrganization: "Visit Ethiopia; UNESCO",
    sources: [
      { title: "Aksum (Visit Ethiopia, Ministry of Tourism)", url: "https://visitethiopia.et/space/aksum" },
      { title: "Aksum (UNESCO)", url: "https://whc.unesco.org/en/list/15/" },
      { title: "Aksum Obelisk successfully reinstalled, 2008 (UNESCO)", url: "https://whc.unesco.org/en/news/456" },
    ],
    attractions: {
      "Obelisk of Axum": "A 24-metre stele taken to Rome in 1937, returned in 2005 and raised again in 2008.",
    },
  },
  "bole-lemi-industrial-park": {
    completionYear: null,
    investmentAmount: null,
    shortDescription:
      "A special economic zone in Addis Ababa, working mainly in clothing manufacture.",
    description:
      "Bole Lemi is a government-built manufacturing park in Addis Ababa, now designated a special economic zone. The Ethiopian Investment Commission lists its first section at 156 hectares with 20 sheds and its second at 176 hectares, for textiles, clothing and leather. In June 2021 the park's manager reported about 18,000 jobs and 44.5 million US dollars in exports for the fiscal year.",
    photo: {
      file: "bole-lemi",
      alt: "Main gate of Bole Lemi Industrial Park",
      credit: "Ethiopian News Agency",
      sourceUrl: "https://www.ena.et/web/eng/w/en_25981",
    },
    sourceOrganization: "Ethiopian Investment Commission; Ethiopian News Agency",
    sources: [
      { title: "Public special economic zones (Ethiopian Investment Commission)", url: "https://investethiopia.gov.et/sezs/public-sezs/" },
      ena("en_25981", "Jobs and exports at Bole Lemi, 2021"),
      ena("eng_6006951", "Investment in the Bole Lemi Special Economic Zone, 2025"),
    ],
  },
  "entoto-natural-park": {
    completionYear: 2020,
    investmentAmount: null,
    shortDescription:
      "A forest park in the hills above Addis Ababa with trails, city views and sports facilities.",
    description:
      "Entoto Natural Park lies in the Entoto hills above Addis Ababa. It was inaugurated on 10 October 2020, with more than 460 women finding work there when it opened. Visitors will find hiking and cycling trails, picnic areas, horse riding, an artificial lake, a library, sports centres, restaurants and views across the city.",
    photo: {
      file: "entoto",
      alt: "Copper-coloured monument among eucalyptus trees in Entoto Park",
      credit: "Visit Ethiopia (Ministry of Tourism)",
      sourceUrl: "https://visitethiopia.et/space/ethiopia",
    },
    sourceOrganization: "Ethiopian News Agency; Visit Ethiopia",
    sources: [
      ena("en_17509", "Entoto Natural Park inaugurated, 2020"),
      ena("eng_3573199", "City parks attracting tourists, 2023"),
      { title: "Entoto Park (Visit Ethiopia, Ministry of Tourism)", url: "https://visitethiopia.et/space/ethiopia" },
    ],
  },
  "harar-jugol-walled-city": {
    completionYear: null,
    shortDescription:
      "A walled historic city with 82 mosques, 102 shrines and a maze of narrow alleys.",
    description:
      "Harar Jugol is the walled old city of Harar in eastern Ethiopia. Its walls were built between the 13th and 16th centuries and enclose 82 mosques and 102 shrines, along with traditional Harari houses and busy markets. It was inscribed as a UNESCO World Heritage Site in 2006 and received a UNESCO Cities for Peace Prize in 2002.",
    historicalSignificance:
      "Harar was an important trade centre in the Horn of Africa, and its concentration of mosques is among the largest in the world.",
    photo: {
      file: "harar-jugol",
      alt: "Harar Gate lit up in the evening",
      credit: "Visit Ethiopia (Ministry of Tourism)",
      sourceUrl: "https://visitethiopia.et/space/harar-eco-tourism-village",
    },
    sourceOrganization: "Visit Ethiopia; Ethiopian News Agency; UNESCO",
    sources: [
      { title: "Harar (Visit Ethiopia, Ministry of Tourism)", url: "https://visitethiopia.et/space/harar-eco-tourism-village" },
      ena("eng_6184478", "Harar's walls, mosques and markets"),
      { title: "Harar Jugol, the Fortified Historic Town (UNESCO)", url: "https://whc.unesco.org/en/list/1189/" },
    ],
  },
  "rift-valley-lakes-tourism": {
    completionYear: null,
    investmentAmount: null,
    regionName: "Oromia and Sidama",
    shortDescription:
      "A chain of lakes south of Addis Ababa, known for birdlife, beaches and boat trips.",
    description:
      "A string of freshwater and soda lakes runs south from Addis Ababa towards Hawassa. Lake Langano is a popular beach retreat, Lake Ziway has an island monastery, and Lake Abijatta is known for its flamingos. The Abijatta-Shalla Lakes National Park, established in 1970, protects 887 square kilometres of the area. This record describes the route; no official source was found for a single funded corridor programme.",
    photo: {
      file: "rift-valley-lakes",
      alt: "Lake shore and acacia woodland in the central Rift Valley",
      credit: "Visit Ethiopia (Ministry of Tourism)",
      sourceUrl: "https://visitethiopia.et/space/central-rift-valley-lakes",
    },
    sourceOrganization: "Visit Ethiopia; Ethiopian Wildlife Conservation Authority",
    sources: [
      { title: "Central Rift Valley lakes (Visit Ethiopia, Ministry of Tourism)", url: "https://visitethiopia.et/space/central-rift-valley-lakes" },
      { title: "Abijatta-Shalla Lakes National Park (Ethiopian Wildlife Conservation Authority)", url: "https://ewca.gov.et/abijatta-shalla-lakes-national-park/" },
    ],
  },
  "addis-ababa-light-rail": {
    shortDescription:
      "A 34-kilometre, two-line light rail system with 39 stations, running since 2015.",
    description:
      "The Addis Ababa Light Rail runs on two lines, east to west and north to south, covering 34 kilometres and 39 stations. The Ethiopian Railway Corporation puts its cost at 475 million US dollars, 85 percent of it financed by the Export-Import Bank of China. Service began in 2015. In November 2024 a government review looked at problems with its operation and recommended better maintenance.",
    historicalSignificance: null,
    photo: {
      file: "addis-light-rail",
      alt: "Passengers boarding an Addis Ababa Light Rail train",
      credit: "Ethiopian Railway Corporation",
      sourceUrl: "https://erc.gov.et/project/addis-ababa-light-rail-transport/",
    },
    sourceOrganization: "Ethiopian Railway Corporation; Ethiopian News Agency",
    sources: [
      { title: "Addis Ababa Light Rail Transport (Ethiopian Railway Corporation)", url: "https://erc.gov.et/project/addis-ababa-light-rail-transport/" },
      ena("eng_5404896", "Review of the light rail's operation, 2024"),
    ],
  },
  "simien-mountains-national-park": {
    shortDescription:
      "Highland park of cliffs and deep valleys, home to the Walia ibex, gelada and Ethiopian wolf.",
    description:
      "Simien Mountains National Park, in Amhara Region, was established in 1969 and covers 412 square kilometres according to the Ethiopian Wildlife Conservation Authority. It is home to the gelada, the Ethiopian wolf and the Walia ibex, a wild goat found only in these mountains. UNESCO listed it as a World Heritage Site in 1978, placed it on the danger list in 1996 and removed it from that list in 2017.",
    photo: {
      file: "simien-mountains",
      alt: "Rock pinnacles and green valleys in the Simien Mountains",
      credit: "Hulivili, CC BY 2.0 (resized)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Semien_Mountains_13.jpg",
    },
    sourceOrganization: "Ethiopian Wildlife Conservation Authority; UNESCO",
    sources: [
      { title: "Simien Mountains National Park (Ethiopian Wildlife Conservation Authority)", url: "https://ewca.gov.et/simien-mountains-national-park/" },
      { title: "Simien National Park (UNESCO)", url: "https://whc.unesco.org/en/list/9/" },
      { title: "Simien no longer in danger, 2017 (UNESCO)", url: "https://whc.unesco.org/en/news/1683" },
    ],
  },
  "national-museum-of-ethiopia": {
    completionYear: null,
    shortDescription:
      "Home of Lucy (Dinkinesh), the 3.2-million-year-old fossil, with art and royal treasures.",
    description:
      "The National Museum of Ethiopia in Addis Ababa is the home of Lucy, known in Ethiopia as Dinkinesh, a 3.2-million-year-old fossil of an early human relative. Its displays also cover other fossil finds and archaeology. The museum is one of the sites in a heritage renovation programme supported by France.",
    photo: {
      file: "national-museum",
      alt: "Front entrance of the National Museum of Ethiopia in Addis Ababa",
      credit: "Sailko, CC BY 3.0 (resized)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Museo_Nazionale_d%27Etiopia,_esterno_02.jpg",
    },
    sourceOrganization: "Ethiopian News Agency",
    sources: [
      ena("en_42944", "National Museum of Ethiopia, 2023"),
      ena("en_15697", "Lucy at the National Museum, 2020"),
      ena("eng_5548345", "France and Ethiopia renovate heritage sites, 2024"),
    ],
  },
};

/**
 * Projects spanning more than one region. The table holds one region per
 * project, so `label` is shown while the row still points at `listedAs`.
 */
const MULTI_REGION: Record<string, { listedAs: string; label: string }> = {
  "prime-1-phase-1-lot-3": { listedAs: "SNNPR", label: "South Ethiopia, Central Ethiopia and Gambella" },
  "adele-off-grid-solar-lot-2": { listedAs: "Oromia", label: "Somali and Oromia" },
};

type Row = { slug: string; updatedAt?: Date | string | null };

function recordFor(row: Row): ProjectRecord | undefined {
  return row.updatedAt ? undefined : RECORDS[row.slug];
}

/** Database column values for a record, in the shape the projects table uses. */
function columnValues(record: ProjectRecord) {
  const { photo, sources, attractions: _attractions, regionName: _regionName, ...fields } = record;
  return {
    ...fields,
    imageUrl: `/images/projects/${photo.file}.webp`,
    imageAltText: photo.alt,
    imageCredit: photo.credit,
    imageSourceUrl: photo.sourceUrl,
    sourceLinks: JSON.stringify(sources),
  };
}

/** Layer the researched values over a row, limited to the columns that row selected. */
export function withRecord<T extends Row>(row: T): T {
  const record = recordFor(row);
  const regionName = RECORDS[row.slug]?.regionName ?? MULTI_REGION[row.slug]?.label;
  const listedAs = MULTI_REGION[row.slug]?.listedAs ?? "SNNPR";
  const values = {
    ...(record ? { ...columnValues(record), updatedAt: RESEARCHED_AT } : {}),
    ...(regionName && "regionName" in row && row.regionName === listedAs ? { regionName } : {}),
  };
  return {
    ...row,
    ...Object.fromEntries(Object.entries(values).filter(([key]) => key in row)),
  };
}

export function withAttractionRecord<T extends { name: string; description: string | null }>(
  project: Row,
  attraction: T,
): T {
  const description = RECORDS[project.slug]?.attractions?.[attraction.name];
  return description ? { ...attraction, description } : attraction;
}

/**
 * Values to write alongside an editor's first save, so that saving one field
 * does not bring back the old photo or an uncorrected figure in another.
 */
export function seedValues(row: Row) {
  const record = recordFor(row);
  return record ? columnValues(record) : {};
}
