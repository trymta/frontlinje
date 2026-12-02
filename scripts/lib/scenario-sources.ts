// Scenario data transcribed from docs/data.md for phase 1:
// - Kontroll og frontlinje ved start (front dates, grey zone, segments and sectors)
// - Befolkning og strømnett ved start (attitude per region, occupation values)
// - Holdning per oblast ved start (Opptakt and Invasjonen use the February 2022 values)
// build-scenarios merges this with the control computed from the front lines.

import type { FrontDate, Scenario, ScenarioId } from '../../src/sim/scenario';

type Segment = Scenario['segments'][number];
const seg = (id: string, from: string, to: string, ua: string[], ru: string[]): Segment => ({
  id,
  from,
  to,
  sectors: { UA: ua, RU: ru },
});

export const SEGMENTS: Record<FrontDate, Segment[]> = {
  '2022-02': [
    seg('belarus_border', 'Volyn', 'Chernihiv Oblast', ['kyiv_zhytomyr_chernihiv'], ['kyiv_from_north']),
    seg('northeast_border', 'Chernihiv Oblast', 'Sumy Oblast', ['chernihiv_sumy'], ['kyiv_from_northeast']),
    seg('kharkiv_border', 'Sumy Oblast', 'Luhansk Oblast', ['sumy_kharkiv'], ['kharkiv_sumy']),
    seg('donbas', 'Stanytsia Luhanska', 'Sea of Azov', ['joint_forces_luhansk_donetsk'], ['donbas']),
    seg('crimea', 'Perekop', 'Chonhar', ['kherson_zaporizhzhia'], ['south_from_crimea']),
  ],
  '2022-09': [
    seg('north', 'Belarus border', 'Sumy Oblast', ['north_kyiv_chernihiv_sumy'], ['border_bryansk_kursk_belgorod']),
    seg('kharkiv_north', 'Kozacha Lopan', 'Staryi Saltiv', ['kharkiv_balakliia_izium'], ['kharkiv_north_kupiansk']),
    seg('balakliia_izium', 'Staryi Saltiv', 'Dovhenke', ['kharkiv_balakliia_izium'], ['kharkiv_north_kupiansk', 'izium']),
    seg('donbas', 'Dovhenke', 'Vuhledar', ['donbas_siversk_bakhmut_avdiivka'], ['donbas']),
    seg('zaporizhzhia', 'Vuhledar', 'Vasylivka', ['zaporizhzhia_vuhledar'], ['zaporizhzhia']),
    seg('kherson', 'Kakhovka', 'Kinburn Spit', ['kherson_mykolaiv'], ['kherson_right_bank']),
  ],
  '2023-06': [
    seg('north', 'Belarus border', 'Kharkiv Oblast', ['north_border'], ['border']),
    seg('kupiansk_kreminna', 'Dvorichna', 'Bilohorivka', ['kupiansk_kreminna_lyman'], ['kupiansk_kreminna']),
    seg('bakhmut', 'Bilohorivka', 'Horlivka', ['bakhmut'], ['bakhmut']),
    seg('donetsk', 'Horlivka', 'Vuhledar', ['donetsk_avdiivka_marinka', 'velyka_novosilka', 'vuhledar'], ['donetsk', 'vuhledar']),
    seg('zaporizhzhia', 'Velyka Novosilka', 'Vasylivka', ['zaporizhzhia_offensive'], ['zaporizhzhia']),
    seg('dnipro', 'Vasylivka', 'Kinburn Spit', ['kherson'], ['kherson_left_bank']),
  ],
  '2024-01': [
    seg('north', 'Belarus border', 'Kharkiv Oblast', ['north_border'], ['border']),
    seg('kupiansk_lyman', 'Synkivka', 'Bilohorivka', ['kupiansk_lyman'], ['zapad_kupiansk']),
    seg('bakhmut', 'Bilohorivka', 'Horlivka', ['bakhmut_chasiv_yar'], ['yug_bakhmut_chasiv_yar']),
    seg('avdiivka', 'Horlivka', 'Marinka', ['avdiivka_marinka'], ['tsentr_avdiivka']),
    seg('vuhledar', 'Marinka', 'Staromaiorske', ['vuhledar_velyka_novosilka'], ['vostok_vuhledar']),
    seg('zaporizhzhia', 'Staromaiorske', 'Vasylivka', ['zaporizhzhia'], ['dnepr_zaporizhzhia_kherson']),
    seg('dnipro', 'Vasylivka', 'Kinburn Spit', ['kherson_krynky'], ['dnepr_zaporizhzhia_kherson']),
  ],
  '2026-11': [
    seg('north', 'Sumy border', 'Vovchansk', ['north_kharkiv_sumy'], ['sever_kharkiv_sumy']),
    seg('kupiansk_lyman', 'Vovchansk', 'Siversk', ['east_kupiansk_lyman_sloviansk'], ['zapad_kupiansk_lyman']),
    seg('kostiantynivka', 'Siversk', 'Kostiantynivka', ['east_kupiansk_lyman_sloviansk', 'donetsk_kostiantynivka_dobropillia'], ['yug_siversk_bakhmut']),
    seg('dobropillia', 'Kostiantynivka', 'Oleksandrivka direction', ['donetsk_kostiantynivka_dobropillia'], ['tsentr_pokrovsk_kostiantynivka']),
    seg('huliaipole', 'Oleksandrivka direction', 'Huliaipole', ['south_huliaipole_orikhiv_kherson'], ['vostok_huliaipole_velyka_novosilka']),
    seg('zaporizhzhia_dnipro', 'Huliaipole', 'Kinburn Spit', ['south_huliaipole_orikhiv_kherson'], ['dnepr_zaporizhzhia_kherson']),
  ],
};

/** Grey zone width by front date (docs/data.md): 2 km in 2022, 3 km in 2023–2024, 5–10 km in 2026. */
export const GREY_ZONE_KM: Record<FrontDate, number> = {
  '2022-02': 2,
  '2022-09': 2,
  '2023-06': 3,
  '2024-01': 3,
  '2026-11': 7.5,
};

type Population = Scenario['population'];

/** Befolkning og strømnett ved start: holdning per landsdel and integrering / motstand. */
export const POPULATION: Record<FrontDate, Population> = {
  '2022-02': {
    attitudeByRegion: { west: 71, center: 42, south: 8, east: -6, donbas: -15, crimea: -40, sevastopol: -50, dlnr: -30 },
    occupied: { crimea: { integration: 70, resistance: 10 }, dlnr: { integration: 50, resistance: 15 }, security: 'medium' },
    source: 'estimate',
  },
  '2022-09': {
    attitudeByRegion: { west: 85, center: 65, south: 45, east: 40, donbas: 20, crimea: -40, sevastopol: -50, dlnr: -30, occupied2022: 20 },
    occupied: {
      crimea: { integration: 70, resistance: 15 },
      dlnr: { integration: 55, resistance: 15 },
      occupied2022: { integration: 10, resistance: 40 },
      security: 'high',
    },
    source: 'estimate',
  },
  '2023-06': {
    attitudeByRegion: {
      west: 85, center: 65, south: 45, east: 40, donbas: 20, liberated: 30, crimea: -40, sevastopol: -50, dlnr: -30, occupied2022: 10,
    },
    occupied: {
      crimea: { integration: 72, resistance: 15 },
      dlnr: { integration: 60, resistance: 15 },
      occupied2022: { integration: 25, resistance: 35 },
      security: 'high',
    },
    source: 'estimate',
  },
  '2024-01': {
    attitudeByRegion: {
      west: 80, center: 60, south: 40, east: 35, donbas: 15, liberated: 30, crimea: -45, sevastopol: -50, dlnr: -35, occupied2022: 5,
    },
    occupied: {
      crimea: { integration: 75, resistance: 15 },
      dlnr: { integration: 65, resistance: 10 },
      occupied2022: { integration: 35, resistance: 30 },
      security: 'high',
    },
    source: 'estimate',
  },
  '2026-11': {
    attitudeByRegion: {
      west: 75, center: 55, south: 35, east: 30, donbas: 10, liberated: 30, crimea: -45, sevastopol: -55, dlnr: -35, occupied2022: -5,
    },
    occupied: {
      crimea: { integration: 80, resistance: 10 },
      dlnr: { integration: 70, resistance: 10 },
      occupied2022: { integration: 50, resistance: 20 },
      security: 'high',
    },
    source: 'estimate',
  },
};

export interface ScenarioMeta {
  id: ScenarioId;
  startDate: string;
  front: FrontDate;
}

export const SCENARIOS: ScenarioMeta[] = [
  // Opptakt uses the February 2022 line (docs/data.md).
  { id: 'opptakt-2021', startDate: '2021-11-01T00:00', front: '2022-02' },
  { id: 'invasjonen-2022', startDate: '2022-02-24T04:00', front: '2022-02' },
  { id: 'motoffensivene-2022', startDate: '2022-09-01T00:00', front: '2022-09' },
  { id: 'sommeroffensiven-2023', startDate: '2023-06-01T00:00', front: '2023-06' },
  { id: 'utmattelse-2024', startDate: '2024-01-01T00:00', front: '2024-01' },
  { id: 'forhandlinger-2026', startDate: '2026-11-01T00:00', front: '2026-11' },
  // Sandkasse: the player picks the start year; the default is February 2022 and the line
  // follows the scenario nearest in time (docs/data.md).
  { id: 'sandkasse', startDate: '2022-02-24T04:00', front: '2022-02' },
];
