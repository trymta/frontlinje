// Order of battle and commanders for Invasjonen, 24 February 2022, transcribed from
// docs/data.md (Slagorden ved start: Februar 2022, Kommandører ved start: Februar 2022).
// build-scenarios turns these rows into `units` and `commanders` in invasjonen-2022.json.
//
// Provinces are OCHA P-codes (hromadas) in Ukraine, raion ids in the Russian border
// oblasts and oblast ids elsewhere. Where the table only names an oblast, the hromada is
// an estimate (source: 'estimate', like every row here).

export type Side = 'UA' | 'RU';

export interface OobRow {
  id: string;
  side: Side;
  /** Name list in unit-names.json and the number in it. */
  list: string;
  n: number;
  /** Battalion group number within the owning formation (Russian BTGs and split DLNR brigades). */
  sub?: number;
  template: string;
  province: string;
  sector: string;
  manning: number;
  equipmentFill: number;
  experience: number;
  prefer?: { tank?: string[] };
  note?: string;
}

const rows: OobRow[] = [];
const add = (r: OobRow) => rows.push(r);

// ---------------------------------------------------------------------------
// Ukraine

interface UaRow {
  list: string;
  n: number;
  idType: string;
  template: string;
  province: string;
  sector: string;
  manning: number;
  fill: number;
  tanks?: string[];
  exp?: number;
  note?: string;
}

const ua = (r: UaRow) =>
  add({
    id: `ua_${r.n}_${r.idType}`,
    side: 'UA',
    list: r.list,
    n: r.n,
    template: r.template,
    province: r.province,
    sector: r.sector,
    manning: r.manning,
    equipmentFill: r.fill,
    experience: r.exp ?? 2,
    ...(r.tanks ? { prefer: { tank: r.tanks } } : {}),
    ...(r.note ? { note: r.note } : {}),
  });

// Sectors follow the front segments in the scenario (scenario-sources.ts) and the
// headquarters below. 'kyiv_defence' and 'west' are formations away from the border.
const NORTH = 'kyiv_zhytomyr_chernihiv';
const NE = 'chernihiv_sumy';
const EAST = 'sumy_kharkiv';
const JFO = 'joint_forces_luhansk_donetsk';
const SOUTH = 'kherson_zaporizhzhia';
const KYIV = 'kyiv_defence';
const WEST = 'west';

// Tank brigades
ua({ list: 'tank_brigade', n: 1, idType: 'tank', template: 'SV22', province: 'UA7410003', sector: NE, manning: 85, fill: 100, tanks: ['t64bm', 't64bv'], note: 'Defends Chernihiv (Honcharivske)' });
ua({ list: 'tank_brigade', n: 4, idType: 'tank', template: 'SV22', province: 'UA3206005', sector: KYIV, manning: 60, fill: 60, tanks: ['t64bm', 't64bv'], note: 'Reserve, partly filled' });
ua({ list: 'tank_brigade', n: 17, idType: 'tank', template: 'SV22', province: 'UA1206017', sector: SOUTH, manning: 85, fill: 100, tanks: ['t64bv'], note: 'Kryvyi Rih' });
// Mechanised brigades
ua({ list: 'mech_brigade', n: 14, idType: 'mech', template: 'MEK22', province: 'UA0702001', sector: WEST, manning: 80, fill: 100, tanks: ['t72av', 't72b1'], note: 'Volodymyr, sent east' });
ua({ list: 'mech_brigade', n: 24, idType: 'mech', template: 'MEK22', province: 'UA4412001', sector: JFO, manning: 85, fill: 100, tanks: ['t64bv'], note: 'Zolote (Hirska hromada)' });
ua({ list: 'mech_brigade', n: 28, idType: 'mech', template: 'MEK22', province: 'UA6510017', sector: SOUTH, manning: 80, fill: 100, tanks: ['t64bv'], note: 'Home base Chornomorsk' });
ua({ list: 'mech_brigade', n: 30, idType: 'mech', template: 'MEK22', province: 'UA1808015', sector: NORTH, manning: 80, fill: 100, tanks: ['t64bv'], note: 'Zviahel, sent east' });
ua({ list: 'mech_brigade', n: 53, idType: 'mech', template: 'MEK22', province: 'UA1404005', sector: JFO, manning: 85, fill: 100, tanks: ['t64bv'], note: 'Vuhledar' });
ua({ list: 'mech_brigade', n: 54, idType: 'mech', template: 'MEK22', province: 'UA1402005', sector: JFO, manning: 85, fill: 100, tanks: ['t64bv'], note: 'Svitlodarsk' });
ua({ list: 'mech_brigade', n: 72, idType: 'mech', template: 'MEK22', province: 'UA3202001', sector: KYIV, manning: 85, fill: 100, tanks: ['t64bv'], note: 'Bila Tserkva, defends Kyiv' });
ua({ list: 'mech_brigade', n: 92, idType: 'mech', template: 'MEK22', province: 'UA6314017', sector: EAST, manning: 90, fill: 100, tanks: ['t64bv'], note: 'Defends Kharkiv (Chuhuiv)' });
ua({ list: 'mech_brigade', n: 93, idType: 'mech', template: 'MEK22', province: 'UA5904011', sector: EAST, manning: 85, fill: 100, tanks: ['t64bv'], note: 'Okhtyrka' });
// Motorised brigades
ua({ list: 'motorized_brigade', n: 56, idType: 'mot', template: 'MOT22', province: 'UA1414005', sector: JFO, manning: 80, fill: 100, tanks: ['t64bv'], note: 'Mariupol' });
ua({ list: 'motorized_brigade', n: 57, idType: 'mot', template: 'MOT22', province: 'UA4416003', sector: JFO, manning: 80, fill: 100, tanks: ['t64bv'] });
ua({ list: 'motorized_brigade', n: 58, idType: 'mot', template: 'MOT22', province: 'UA5902007', sector: NE, manning: 80, fill: 100, tanks: ['t64bv'], note: 'Konotop' });
ua({ list: 'motorized_brigade', n: 59, idType: 'mot', template: 'MOT22', province: 'UA6506017', sector: SOUTH, manning: 80, fill: 100, tanks: ['t64bv'] });
// Mountain assault
ua({ list: 'mountain_brigade', n: 10, idType: 'mtn', template: 'FJELL', province: 'UA4412005', sector: JFO, manning: 85, fill: 100, tanks: ['t72av', 't72b1'] });
ua({ list: 'mountain_brigade', n: 128, idType: 'mtn', template: 'FJELL', province: 'UA2310007', sector: SOUTH, manning: 85, fill: 100, tanks: ['t64bv'], note: 'Has the 16th Tank Battalion' });
// Separate tank battalions have no list in Navnelister; unit-names.json adds one for them.
ua({ list: 'tank_battalion', n: 16, idType: 'tank_bn', template: 'SVBN', province: 'UA2310007', sector: SOUTH, manning: 85, fill: 100, tanks: ['t64bv'], note: 'Under the 128th' });
ua({ list: 'tank_battalion', n: 12, idType: 'tank_bn', template: 'SVBN', province: 'UA1402001', sector: JFO, manning: 85, fill: 100, tanks: ['t72amt'] });
// Air assault
ua({ list: 'air_assault_brigade', n: 25, idType: 'aa', template: 'LA22', province: 'UA1416001', sector: JFO, manning: 90, fill: 100, tanks: ['t64bv'], note: '25th Airborne, Avdiivka' });
ua({ list: 'air_assault_brigade', n: 79, idType: 'aa', template: 'LA22', province: 'UA1416013', sector: JFO, manning: 90, fill: 100, tanks: ['t64bv'], note: 'Marinka' });
ua({ list: 'air_assault_brigade', n: 80, idType: 'aa', template: 'LA22', province: 'UA4416009', sector: JFO, manning: 90, fill: 100, tanks: ['t64bv'], note: 'Shchastia' });
ua({ list: 'air_assault_brigade', n: 81, idType: 'aa', template: 'LA22', province: 'UA1412007', sector: JFO, manning: 90, fill: 100, tanks: ['t64bv'], note: '81st Airmobile, Kostiantynivka' });
ua({ list: 'air_assault_brigade', n: 95, idType: 'aa', template: 'LA22', province: 'UA1804019', sector: NORTH, manning: 90, fill: 100, tanks: ['t64bv'], note: 'Zhytomyr, sent to Kyiv' });
// Marines
ua({ list: 'marine_brigade', n: 35, idType: 'mar', template: 'MAR', province: 'UA6508003', sector: SOUTH, manning: 85, fill: 90, tanks: ['t80bv'], note: 'Base Odesa' });
ua({ list: 'marine_brigade', n: 36, idType: 'mar', template: 'MAR', province: 'UA1414005', sector: JFO, manning: 85, fill: 70, tanks: ['t64bv'], note: 'Mariupol, base Mykolaiv' });
// Artillery
for (const [n, province, sector] of [
  [26, 'UA1802003', WEST],
  [40, 'UA4808013', SOUTH],
  [43, 'UA3204011', KYIV],
  [44, 'UA6104007', WEST],
  [55, 'UA2306007', SOUTH],
] as const)
  ua({ list: 'artillery_brigade', n, idType: 'art', template: 'ART', province, sector, manning: 85, fill: 100 });
ua({ list: 'artillery_brigade', n: 406, idType: 'art', template: 'ART', province: 'UA4806015', sector: SOUTH, manning: 85, fill: 90, note: 'Navy' });
ua({ list: 'rocket_brigade', n: 27, idType: 'rkt', template: 'RAK', province: 'UA5908027', sector: EAST, manning: 85, fill: 100 });
ua({ list: 'rocket_brigade', n: 107, idType: 'rkt', template: 'RAK', province: 'UA5302011', sector: WEST, manning: 85, fill: 100 });
// National Guard
ua({ list: 'ng_regiment', n: 12, idType: 'ng', template: 'NG', province: 'UA1414005', sector: JFO, manning: 85, fill: 100, tanks: ['t64bv'], note: 'Azov Regiment, Mariupol' });
ua({ list: 'ng_brigade', n: 4, idType: 'ng', template: 'NG', province: 'UA3208011', sector: KYIV, manning: 85, fill: 100, tanks: ['t64bv'], note: '4th Rapid Reaction Brigade' });
// Missile brigade (Tochka-U, does not count as artillery)
ua({ list: 'missile_brigade', n: 19, idType: 'msl', template: 'MSL', province: 'UA6804047', sector: WEST, manning: 85, fill: 100 });
// Cadres that can be activated (chapter 6)
ua({ list: 'tank_brigade', n: 3, idType: 'tank', template: 'SV22', province: 'UA6312027', sector: EAST, manning: 15, fill: 0, exp: 1, note: 'Cadre, Kharkiv' });
ua({ list: 'tank_brigade', n: 5, idType: 'tank', template: 'SV22', province: 'UA5110027', sector: SOUTH, manning: 15, fill: 0, exp: 1, note: 'Cadre, Odesa' });
for (const [n, province, sector] of [
  [60, 'UA1206017', SOUTH],
  [61, 'UA7404025', NE],
  [62, 'UA1802003', WEST],
  [63, 'UA4806015', SOUTH],
] as const)
  ua({ list: 'mech_brigade', n, idType: 'mech', template: 'MEK22', province, sector, manning: 15, fill: 0, exp: 1, note: 'Cadre, home base' });

// Territorial defence: one brigade per oblast and Kyiv, at the oblast centre.
// Donetsk and Luhansk use Kramatorsk and Sievierodonetsk, the centres held by Ukraine.
const TER_SEATS: Record<string, [string, string]> = {
  volyn: ['UA0708017', WEST],
  zakarpattia: ['UA2110023', WEST],
  ivano_frankivsk: ['UA2604019', WEST],
  lviv: ['UA4606025', WEST],
  rivne: ['UA5606047', WEST],
  ternopil: ['UA6104007', WEST],
  khmelnytskyi: ['UA6804047', WEST],
  chernivtsi: ['UA7306061', WEST],
  dnipropetrovsk: ['UA1202001', SOUTH],
  donetsk: ['UA1412009', JFO],
  zaporizhzhia: ['UA2306007', SOUTH],
  luhansk: ['UA4412011', JFO],
  kyiv_city: ['UA8000000', KYIV],
  kharkiv: ['UA6312027', EAST],
  kyiv_oblast: ['UA3206005', KYIV],
  zhytomyr: ['UA1804019', NORTH],
  poltava: ['UA5308037', EAST],
  sumy: ['UA5908027', EAST],
  cherkasy: ['UA7108049', WEST],
  chernihiv: ['UA7410039', NE],
  vinnytsia: ['UA0502003', WEST],
  kirovohrad: ['UA3504021', SOUTH],
  odesa: ['UA5110027', SOUTH],
  mykolaiv: ['UA4806015', SOUTH],
  kherson: ['UA6510015', SOUTH],
};

/** Territorial brigade number per oblast (unit-names.json, territorial_brigade.oblasts). */
export function addTerritorial(oblastOf: Record<string, string>): void {
  for (const [n, oblast] of Object.entries(oblastOf)) {
    const seat = TER_SEATS[oblast];
    if (!seat) throw new Error(`no seat for territorial brigade ${n} (${oblast})`);
    ua({ list: 'territorial_brigade', n: Number(n), idType: 'ter', template: 'TER', province: seat[0], sector: seat[1], manning: 30, fill: 0, exp: 1 });
  }
}

// ---------------------------------------------------------------------------
// Russia: battalion groups by axis, named after the owning formation.

const RU_NORTH = 'kyiv_from_north';
const RU_NE = 'kyiv_from_northeast';
const RU_KHARKIV = 'kharkiv_sumy';
const RU_DONBAS = 'donbas';
const RU_SOUTH = 'south_from_crimea';
const RU_RESERVE = 'reserve';

const ID_TYPE: Record<string, string> = {
  mr_brigade: 'mrb',
  tank_brigade: 'tb',
  mr_division: 'mrd',
  tank_division: 'td',
  vdv_division: 'vdd',
  air_assault_brigade: 'aab',
  naval_infantry_brigade: 'nib',
  coastal_brigade: 'cdb',
  army: 'army',
  army_corps: 'ak',
};

const btgCount = new Map<string, number>();

/**
 * `count` battalion groups of one template owned by one formation, spread over the given
 * provinces in turn.
 */
function btg(list: string, n: number, template: 'BTGM' | 'BTGS' | 'BTGL', count: number, provinces: string[], sector: string, tanks: string[], manning = 80, exp = 2) {
  const key = `${list}:${n}`;
  for (let i = 0; i < count; i++) {
    const sub = (btgCount.get(key) ?? 0) + 1;
    btgCount.set(key, sub);
    add({
      id: `ru_${n}_${ID_TYPE[list] ?? list}_btg${sub}`,
      side: 'RU',
      list,
      n,
      sub,
      template,
      province: provinces[i % provinces.length]!,
      sector,
      manning,
      equipmentFill: 100,
      experience: exp,
      prefer: { tank: tanks },
    });
  }
}

const GOMEL = ['by_gomel'];
// Kyiv from the north (Gomel oblast, Belarus)
btg('mr_brigade', 38, 'BTGM', 2, GOMEL, RU_NORTH, ['t72b3', 't72b']);
btg('mr_brigade', 64, 'BTGM', 2, GOMEL, RU_NORTH, ['t72b3', 't72b']);
btg('cover_brigade', 69, 'BTGM', 1, GOMEL, RU_NORTH, ['t72b3', 't72b']);
btg('mr_brigade', 37, 'BTGM', 2, GOMEL, RU_NORTH, ['t72b3']);
btg('tank_brigade', 5, 'BTGM', 1, GOMEL, RU_NORTH, ['t72b3']);
btg('tank_brigade', 5, 'BTGS', 1, GOMEL, RU_NORTH, ['t72b3']);
btg('mr_brigade', 57, 'BTGM', 2, GOMEL, RU_NORTH, ['t72b']);
btg('mr_division', 127, 'BTGM', 2, GOMEL, RU_NORTH, ['t72b']);
btg('mr_brigade', 36, 'BTGM', 2, GOMEL, RU_NORTH, ['t72b3']);
btg('naval_infantry_brigade', 155, 'BTGM', 2, GOMEL, RU_NORTH, ['t80bv']);
btg('vdv_division', 76, 'BTGL', 3, GOMEL, RU_NORTH, ['t72b3'], 85, 3);
btg('vdv_division', 98, 'BTGL', 2, GOMEL, RU_NORTH, ['t72b3'], 85, 3);
btg('vdv_division', 106, 'BTGL', 3, GOMEL, RU_NORTH, ['t72b3'], 85, 3);
btg('air_assault_brigade', 11, 'BTGL', 2, GOMEL, RU_NORTH, ['t72b3'], 85, 3);
btg('air_assault_brigade', 31, 'BTGL', 2, GOMEL, RU_NORTH, ['t72b3'], 85, 3);
// Kyiv from the northeast (Bryansk and Kursk)
btg('mr_brigade', 35, 'BTGM', 2, ['ru_bryansk_klimovsky'], RU_NE, ['t72b3', 't72b']);
btg('mr_brigade', 55, 'BTGM', 2, ['ru_bryansk_starodubsky'], RU_NE, ['t72b3', 't72b']);
btg('mr_brigade', 74, 'BTGM', 2, ['ru_bryansk_pogarsky'], RU_NE, ['t72b3', 't72b']);
btg('tank_division', 90, 'BTGS', 3, ['ru_bryansk_trubchevsky', 'ru_bryansk_suzemsky'], RU_NE, ['t80bv', 't72b3']);
btg('tank_division', 90, 'BTGM', 1, ['ru_bryansk_suzemsky'], RU_NE, ['t72b3']);
btg('mr_brigade', 15, 'BTGM', 2, ['ru_kursk_glushkovsky'], RU_NE, ['t72b3', 't72b']);
btg('mr_brigade', 21, 'BTGM', 2, ['ru_kursk_rylsky'], RU_NE, ['t72b3', 't72b']);
btg('mr_brigade', 30, 'BTGM', 2, ['ru_kursk_sudzhansky'], RU_NE, ['t72b3', 't72b']);
// Kharkiv and Sumy (Belgorod and Voronezh)
btg('tank_division', 4, 'BTGS', 2, ['ru_belgorod_grayvoronsky'], RU_KHARKIV, ['t80u', 't80bvm']);
btg('tank_division', 4, 'BTGM', 2, ['ru_belgorod_krasnoyaruzhsky'], RU_KHARKIV, ['t80u']);
btg('mr_division', 2, 'BTGM', 4, ['ru_belgorod_belgorodsky'], RU_KHARKIV, ['t72b3', 't90a']);
btg('mr_brigade', 27, 'BTGM', 2, ['ru_belgorod_yakovlevsky'], RU_KHARKIV, ['t72b3', 't90a']);
btg('tank_brigade', 6, 'BTGS', 2, ['ru_belgorod_shebekinsky'], RU_KHARKIV, ['t72b3']);
btg('mr_brigade', 25, 'BTGM', 2, ['ru_belgorod_borisovsky'], RU_KHARKIV, ['t72b3']);
btg('mr_brigade', 138, 'BTGM', 2, ['ru_belgorod_volokonovsky'], RU_KHARKIV, ['t72b3']);
btg('mr_division', 3, 'BTGM', 5, ['ru_voronezh_olkhovatsky'], RU_KHARKIV, ['t72b3', 't90a']);
btg('mr_division', 144, 'BTGM', 4, ['ru_voronezh_kantemirovsky'], RU_KHARKIV, ['t72b3', 't90a']);
btg('mr_brigade', 200, 'BTGM', 2, ['ru_belgorod_belgorod'], RU_KHARKIV, ['t80bvm']);
btg('army_corps', 11, 'BTGM', 2, ['ru_belgorod_valuysky'], RU_KHARKIV, ['t72b3']);
// Donbas (Rostov)
btg('mr_division', 150, 'BTGS', 2, ['ru_rostov_kuybyshevsky'], RU_DONBAS, ['t72b3', 't90a']);
btg('mr_division', 150, 'BTGM', 4, ['ru_rostov_matveyevo_kurgansky'], RU_DONBAS, ['t72b3']);
btg('mr_division', 20, 'BTGM', 3, ['ru_rostov_kamensky'], RU_DONBAS, ['t72b3']);
// South from Crimea
btg('mr_division', 19, 'BTGM', 3, ['UA0114'], RU_SOUTH, ['t72b3', 't90a']);
btg('mr_division', 42, 'BTGM', 4, ['UA0106'], RU_SOUTH, ['t72b3', 't90a']);
btg('mr_brigade', 136, 'BTGM', 2, ['UA0112'], RU_SOUTH, ['t72b3', 't90a']);
btg('mr_brigade', 34, 'BTGM', 2, ['UA0106'], RU_SOUTH, ['t72b3']);
btg('mr_brigade', 205, 'BTGM', 2, ['UA0114'], RU_SOUTH, ['t72b3']);
btg('coastal_brigade', 126, 'BTGM', 2, ['UA0116'], RU_SOUTH, ['t72b']);
btg('naval_infantry_brigade', 810, 'BTGM', 2, ['UA8500000'], RU_SOUTH, ['t80bv']);
btg('naval_infantry_brigade', 336, 'BTGM', 2, ['UA0118'], RU_SOUTH, ['t80bv']);
btg('vdv_division', 7, 'BTGL', 4, ['UA0104'], RU_SOUTH, ['t72b3'], 85, 3);
btg('air_assault_brigade', 56, 'BTGL', 2, ['UA0112'], RU_SOUTH, ['t72b3'], 85, 3);
// Second echelon
btg('army', 20, 'BTGM', 4, ['ru_smolensk'], RU_RESERVE, ['t72b'], 75);
btg('army', 41, 'BTGM', 3, ['ru_smolensk'], RU_RESERVE, ['t72b'], 75);
btg('army', 49, 'BTGM', 7, ['ru_krasnodar'], RU_RESERVE, ['t72b'], 75);

// 1st and 2nd Army Corps (Donetsk and Luhansk), 60 % manning, own stock.
const dlnr = (list: string, n: number, count: number, provinces: string[], tag: string) => {
  for (let i = 0; i < count; i++)
    add({
      id: count > 1 ? `ru_${tag}_${n}_${i + 1}` : `ru_${tag}_${n}`,
      side: 'RU',
      list,
      n,
      ...(count > 1 ? { sub: i + 1 } : {}),
      template: 'DLNR',
      province: provinces[i % provinces.length]!,
      sector: RU_DONBAS,
      manning: 60,
      equipmentFill: 100,
      experience: 1,
      prefer: { tank: ['t64bv', 't72b'] },
    });
};
// Donetsk: 8 formations from 4 brigades and 2 regiments (the 1st and 3rd field two groups each).
dlnr('dnr_brigade', 1, 2, ['UA1406003', 'UA1408011'], 'dnr');
dlnr('dnr_brigade', 3, 2, ['UA1406005', 'UA1406007'], 'dnr');
dlnr('dnr_brigade', 5, 1, ['UA1408003'], 'dnr');
dlnr('dnr_brigade', 100, 1, ['UA1410003'], 'dnr');
dlnr('dnr_regiment', 9, 1, ['UA1410007'], 'dnr');
dlnr('dnr_regiment', 11, 1, ['UA1408007'], 'dnr');
// Luhansk: 6 formations from 3 brigades and 1 regiment.
dlnr('lnr_brigade', 2, 2, ['UA4406001', 'UA4402005'], 'lnr');
dlnr('lnr_brigade', 4, 2, ['UA4402001', 'UA4402003'], 'lnr');
dlnr('lnr_brigade', 7, 1, ['UA4406003'], 'lnr');
dlnr('lnr_regiment', 6, 1, ['UA4404001'], 'lnr');

// 10 artillery and 6 rocket artillery brigades, shared out by the number of battalion
// groups on each axis (Kyiv north 29, northeast 16, Kharkiv 29, Donbas 23, Crimea 25).
// 288, 291 and 79 are real; the rest are fictional numbers in the 200 series (Navnelister).
const arty = (list: 'artillery_brigade' | 'rocket_brigade', n: number, province: string, sector: string) =>
  add({
    id: `ru_${n}_${list === 'artillery_brigade' ? 'artb' : 'rakb'}`,
    side: 'RU',
    list,
    n,
    template: list === 'artillery_brigade' ? 'ARTB' : 'RAKB',
    province,
    sector,
    manning: 80,
    equipmentFill: 100,
    experience: 2,
  });
arty('artillery_brigade', 210, 'by_gomel', RU_NORTH);
arty('artillery_brigade', 212, 'by_gomel', RU_NORTH);
arty('artillery_brigade', 214, 'by_gomel', RU_NORTH);
arty('artillery_brigade', 216, 'ru_bryansk_trubchevsky', RU_NE);
arty('artillery_brigade', 288, 'ru_belgorod_belgorodsky', RU_KHARKIV);
arty('artillery_brigade', 218, 'ru_voronezh_olkhovatsky', RU_KHARKIV);
arty('artillery_brigade', 291, 'ru_rostov_matveyevo_kurgansky', RU_DONBAS);
arty('artillery_brigade', 220, 'ru_rostov_kamensky', RU_DONBAS);
arty('artillery_brigade', 222, 'UA0106', RU_SOUTH);
arty('artillery_brigade', 224, 'UA0114', RU_SOUTH);
arty('rocket_brigade', 230, 'by_gomel', RU_NORTH);
arty('rocket_brigade', 232, 'by_gomel', RU_NORTH);
arty('rocket_brigade', 234, 'ru_kursk_rylsky', RU_NE);
arty('rocket_brigade', 236, 'ru_belgorod_belgorodsky', RU_KHARKIV);
arty('rocket_brigade', 238, 'ru_rostov_kuybyshevsky', RU_DONBAS);
arty('rocket_brigade', 79, 'UA0106', RU_SOUTH);

export function oobRows(): OobRow[] {
  return rows;
}

// ---------------------------------------------------------------------------
// Commanders, February 2022 (also Opptakt). Fictional commanders are generated later
// (phase 6); here they are marked with generate: true and no person.

export interface CommanderRow {
  hq: string;
  side: Side;
  person: string | null;
  generate?: boolean;
  role: 'staff' | 'field';
  sectors: string[];
  note?: string;
}

export const COMMANDERS_2022_02: CommanderRow[] = [
  { hq: 'ua_supreme_command', side: 'UA', person: 'ua_zaluzhnyi', role: 'field', sectors: ['all'] },
  { hq: 'ua_general_staff', side: 'UA', person: 'ua_shaptala', role: 'staff', sectors: [] },
  { hq: 'ua_land_forces_kyiv', side: 'UA', person: 'ua_syrskyi', role: 'field', sectors: [KYIV] },
  { hq: 'ua_joint_forces', side: 'UA', person: 'ua_pavliuk', role: 'field', sectors: [JFO] },
  { hq: 'ua_oc_south', side: 'UA', person: 'ua_kovalchuk', role: 'field', sectors: [SOUTH] },
  { hq: 'ua_oc_north', side: 'UA', person: null, generate: true, role: 'field', sectors: [NORTH, NE] },
  { hq: 'ua_oc_east', side: 'UA', person: null, generate: true, role: 'field', sectors: [EAST] },
  { hq: 'ua_oc_west', side: 'UA', person: null, generate: true, role: 'field', sectors: [WEST] },
  { hq: 'ru_general_staff', side: 'RU', person: 'ru_gerasimov', role: 'staff', sectors: ['all'], note: 'No joint commander of the operation until April 2022 (-10 % coordination between axes)' },
  { hq: 'ru_eastern_md', side: 'RU', person: 'ru_chaiko', role: 'field', sectors: [RU_NORTH] },
  { hq: 'ru_central_md', side: 'RU', person: 'ru_lapin', role: 'field', sectors: [RU_NE] },
  { hq: 'ru_western_md', side: 'RU', person: 'ru_zhuravlyov', role: 'field', sectors: [RU_KHARKIV] },
  { hq: 'ru_southern_md', side: 'RU', person: 'ru_dvornikov', role: 'field', sectors: [RU_DONBAS, RU_SOUTH] },
  { hq: 'ru_8_gda', side: 'RU', person: 'ru_mordvichev', role: 'field', sectors: [RU_DONBAS] },
  { hq: 'ru_1_gta', side: 'RU', person: 'ru_kisel', role: 'field', sectors: [RU_KHARKIV], note: 'Reported' },
  { hq: 'ru_vdv', side: 'RU', person: 'ru_serdyukov', role: 'field', sectors: [RU_NORTH, RU_SOUTH], note: 'Leads the VDV formations on both axes' },
  { hq: 'ru_wagner', side: 'RU', person: 'ru_prigozhin', role: 'field', sectors: [], note: 'No formations of its own before September 2022' },
];
