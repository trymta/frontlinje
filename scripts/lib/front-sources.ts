// Hand-drawn front lines (lon, lat) for the five scenario dates.
//
// docs/data.md (Kontroll og frontlinje ved start): the line is drawn from an open control map
// for the date, or by hand from the listed points when such data cannot be used. These are
// drawn by hand from the points in that section and tuned so the Russian-held share per
// oblast matches the table within ±2 percentage points (checked by K05).
// They are approximations ("source: estimate") and should be checked against ISW/DeepState
// before release.
//
// Each line runs from north to south. `line` starts outside Ukraine (in Russia) and ends in
// the sea. `closure` continues from the end of the line around the Russian-held side back
// to the start, through Russia and the sea; everything is clipped to Ukraine afterwards.
// `pockets` are separate Russian-held areas along the state border (closed rings).
// Crimea and Sevastopol are always added (they are Russian-held in every scenario).

export type LL = [number, number];

export interface FrontSource {
  date: '2022-02' | '2022-09' | '2023-06' | '2024-01' | '2026-11';
  /** Points along the line, north to south. Named points in comments are from docs/data.md. */
  line: LL[];
  closure: LL[];
  pockets?: LL[][];
}

/** Shared section along the Dnipro from Vasylivka to the Kinburn spit (2023 onwards). */
const DNIPRO_TO_KINBURN: LL[] = [
  [35.14, 47.66], // Kakhovka reservoir near Vasylivka
  [34.85, 47.56],
  [34.55, 47.53], // between Nikopol and Enerhodar
  [34.3, 47.47],
  [34.08, 47.3],
  [33.88, 47.12],
  [33.62, 46.92],
  [33.4, 46.79], // Nova Kakhovka
  [33.15, 46.75],
  [32.9, 46.68],
  [32.66, 46.61], // Kherson (UA) / Oleshky (RU)
  [32.4, 46.56],
  [32.1, 46.57],
  [31.8, 46.585],
  [31.5, 46.585],
  [31.38, 46.5], // west of the Kinburn spit
];

const SOUTH_CLOSURE: LL[] = [
  [31.2, 44.0],
  [37.5, 44.0],
  [41.0, 46.5],
];

export const FRONT_SOURCES: FrontSource[] = [
  {
    date: '2022-02',
    // The 2015 contact line. The rest of the front is the border with Russia and Belarus,
    // and Crimea at Perekop and Chonhar.
    line: [
      [40.6, 48.78],
      [39.9, 48.64],
      [39.62, 48.6],
      [39.47, 48.61], // south of Stanytsia Luhanska (UA)
      [39.24, 48.69], // Shchastia (UA)
      [39.0, 48.68],
      [38.78, 48.62],
      [38.56, 48.65], // Zolote (UA)
      [38.44, 48.58], // Popasna (UA)
      [38.3, 48.45], // Svitlodarsk (UA)
      [38.22, 48.38], // Debaltseve (RU)
      [38.02, 48.38], // north of Horlivka (RU)
      [37.88, 48.26],
      [37.8, 48.17], // Avdiivka (UA)
      [37.74, 48.09], // Donetsk airport (RU)
      [37.6, 47.99],
      [37.55, 47.93], // Marinka (UA)
      [37.6, 47.8], // Olenivka (RU)
      [37.68, 47.55],
      [37.7, 47.3],
      [37.77, 47.12], // Shyrokyne (UA)
      [37.85, 46.95], // Sea of Azov east of Mariupol
    ],
    closure: [
      [38.5, 46.7],
      [40.6, 47.0],
    ],
  },
  {
    date: '2022-09',
    line: [
      [35.9, 50.6],
      [36.12, 50.3], // Kozacha Lopan (RU)
      [36.28, 50.2], // Ruska Lozova (UA)
      [36.55, 50.16],
      [36.78, 50.11], // Staryi Saltiv (UA)
      [36.82, 49.9],
      [36.6, 49.65],
      [36.5, 49.5], // Balakliia (RU)
      [36.55, 49.3],
      [36.95, 49.12],
      [37.28, 49.06], // Izium (RU)
      [37.38, 49.0], // Dovhenke
      [37.6, 48.94],
      [37.85, 48.92], // Lyman (RU)
      [38.12, 48.93],
      [38.28, 48.91], // Bilohorivka (UA)
      [38.22, 48.76],
      [38.14, 48.68], // Soledar (UA)
      [38.08, 48.59], // Bakhmut (UA)
      [38.04, 48.46],
      [38.02, 48.38], // Horlivka (RU)
      [37.88, 48.26],
      [37.8, 48.17], // Avdiivka (UA)
      [37.74, 48.09],
      [37.6, 47.99],
      [37.55, 47.93], // Marinka (UA)
      [37.42, 47.82],
      [37.26, 47.75], // Vuhledar (UA)
      [37.05, 47.73],
      [36.85, 47.77], // Velyka Novosilka (UA)
      [36.55, 47.58],
      [36.28, 47.55], // Huliaipole (UA)
      [36.02, 47.47],
      [35.8, 47.45], // Orikhiv (UA)
      [35.55, 47.44],
      [35.35, 47.5], // Vasylivka (RU)
      [35.14, 47.66], // Kakhovka reservoir
      [34.85, 47.56],
      [34.55, 47.53],
      [34.3, 47.5],
      [33.95, 47.38],
      [33.6, 47.38], // Vysokopillia (RU)
      [33.35, 47.3],
      [33.2, 47.12], // Davydiv Brid, Inhulets
      [33.0, 47.12],
      [32.8, 47.1], // Snihurivka (RU)
      [32.62, 46.98],
      [32.36, 46.95], // Posad-Pokrovske (UA)
      [32.3, 46.78],
      [32.2, 46.66], // Kherson (RU)
      [31.95, 46.6],
      [31.6, 46.6],
      [31.38, 46.5], // Kinburn spit (RU)
    ],
    closure: [...SOUTH_CLOSURE, [41.0, 49.6], [38.6, 50.6], [36.5, 51.0]],
  },
  {
    date: '2023-06',
    line: [
      [37.8, 50.4],
      [37.72, 50.1],
      [37.73, 49.88], // Dvorichna
      [37.78, 49.72], // Synkivka (UA)
      [37.86, 49.5],
      [37.98, 49.32], // Svatove (RU)
      [38.05, 49.12],
      [38.13, 49.0], // Kreminna (RU)
      [38.29, 48.93], // Bilohorivka (UA)
      [38.18, 48.79], // Spirne
      [38.03, 48.68],
      [37.95, 48.6], // Bakhmut (RU)
      [37.92, 48.52], // Klishchiivka (RU)
      [37.98, 48.4], // Horlivka (RU)
      [37.88, 48.26],
      [37.8, 48.17], // Avdiivka (UA)
      [37.74, 48.09],
      [37.6, 47.99],
      [37.5, 47.93], // Marinka (contested)
      [37.42, 47.82],
      [37.26, 47.75], // Vuhledar (UA)
      [37.05, 47.73],
      [36.85, 47.77], // Velyka Novosilka (UA)
      [36.55, 47.58],
      [36.28, 47.55],
      [36.02, 47.47],
      [35.85, 47.47], // Robotyne (RU)
      [35.8, 47.45], // Orikhiv (UA)
      [35.55, 47.44],
      [35.35, 47.5], // Vasylivka (RU)
      ...DNIPRO_TO_KINBURN,
    ],
    closure: [...SOUTH_CLOSURE, [41.0, 49.6], [39.5, 50.6]],
  },
  {
    date: '2024-01',
    line: [
      [37.8, 50.4],
      [37.72, 50.1],
      [37.73, 49.88],
      [37.78, 49.72], // Synkivka (UA)
      [37.86, 49.5],
      [37.98, 49.32],
      [38.05, 49.12],
      [38.13, 49.0], // Kreminna (RU)
      [38.29, 48.93], // Bilohorivka (UA)
      [38.18, 48.79],
      [38.03, 48.68],
      [37.95, 48.6], // Bakhmut (RU), Ivanivske (UA)
      [37.96, 48.52], // Klishchiivka (UA)
      [37.98, 48.4], // Horlivka (RU)
      [37.88, 48.26],
      [37.78, 48.2], // Avdiivka (UA, almost encircled)
      [37.7, 48.16],
      [37.74, 48.09],
      [37.6, 47.99],
      [37.38, 47.93], // Marinka (RU), Novomykhailivka (UA)
      [37.38, 47.82],
      [37.26, 47.75], // Vuhledar (UA)
      [37.05, 47.73],
      [36.88, 47.73], // Staromaiorske (UA)
      [36.55, 47.58],
      [36.28, 47.55],
      [36.02, 47.47],
      [35.9, 47.43], // Robotyne (UA), Verbove
      [35.8, 47.48], // Orikhiv (UA)
      [35.55, 47.44],
      [35.35, 47.5],
      ...DNIPRO_TO_KINBURN.slice(0, 10),
      [32.75, 46.6], // Krynky bridgehead (UA)
      [32.66, 46.61],
      ...DNIPRO_TO_KINBURN.slice(11),
    ],
    closure: [...SOUTH_CLOSURE, [41.0, 49.6], [39.5, 50.6]],
  },
  {
    date: '2026-11',
    line: [
      [36.6, 50.6],
      [36.45, 50.38], // border zone north-east of Kharkiv (RU)
      [36.75, 50.32],
      [36.95, 50.28], // Vovchansk (contested)
      [37.3, 50.27],
      [37.85, 50.1],
      [37.85, 49.8],
      [37.7, 49.7], // Kupiansk (UA)
      [37.9, 49.5],
      [37.75, 49.36], // Borova (UA)
      [37.8, 49.12],
      [37.92, 49.02], // east of Sviatohirsk and Lyman (UA)
      [38.1, 48.87], // Siversk (contested)
      [37.95, 48.73],
      [37.8, 48.6], // Chasiv Yar (RU)
      [37.72, 48.53], // Kostiantynivka (UA, contested)
      [37.45, 48.43],
      [37.05, 48.45], // south of Dobropillia
      [36.92, 48.3], // Pokrovsk and Myrnohrad (RU)
      [36.9, 48.1],
      [36.82, 47.95], // Oleksandrivka direction (UA)
      [36.55, 47.82],
      [36.15, 47.66], // Huliaipole (RU)
      [35.92, 47.5],
      [35.8, 47.46], // Orikhiv (UA)
      [35.55, 47.42],
      [35.35, 47.5],
      ...DNIPRO_TO_KINBURN, // Oleshky (RU), Kinburn spit (RU)
    ],
    closure: [...SOUTH_CLOSURE, [41.0, 49.6], [38.6, 50.6], [37.0, 51.0]],
    pockets: [
      // Russian buffer zone in northern Sumy oblast (from 2025).
      [
        [34.75, 51.3],
        [35.1, 51.1],
        [35.4, 51.0],
        [35.7, 51.2],
        [35.2, 51.6],
      ],
    ],
  },
];
