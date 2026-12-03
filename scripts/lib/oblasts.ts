// Ukrainian oblasts keyed by the two-digit code used in OCHA P-codes (UAxx, KOATUU numbering).
// `iso` is the ISO 3166-2:UA number, which differs for five units and is used by Natural Earth.
// `region` is the Democratic Initiatives Foundation grouping used in docs/data.md
// (Holdning per oblast ved start).

export type RegionId = 'west' | 'center' | 'south' | 'east' | 'donbas' | 'crimea' | 'sevastopol';

export interface OblastInfo {
  code: string;
  iso: string;
  id: string;
  nameEn: string;
  nameNo: string;
  region: RegionId;
}

export const UA_OBLASTS: OblastInfo[] = [
  { code: '01', iso: '43', id: 'crimea', nameEn: 'Crimea', nameNo: 'Krim', region: 'crimea' },
  { code: '05', iso: '05', id: 'vinnytsia', nameEn: 'Vinnytsia', nameNo: 'Vinnytsia', region: 'center' },
  { code: '07', iso: '07', id: 'volyn', nameEn: 'Volyn', nameNo: 'Volyn', region: 'west' },
  { code: '12', iso: '12', id: 'dnipropetrovsk', nameEn: 'Dnipropetrovsk', nameNo: 'Dnipropetrovsk', region: 'east' },
  { code: '14', iso: '14', id: 'donetsk', nameEn: 'Donetsk', nameNo: 'Donetsk', region: 'donbas' },
  { code: '18', iso: '18', id: 'zhytomyr', nameEn: 'Zhytomyr', nameNo: 'Zjytomyr', region: 'center' },
  { code: '21', iso: '21', id: 'zakarpattia', nameEn: 'Zakarpattia', nameNo: 'Zakarpattia', region: 'west' },
  { code: '23', iso: '23', id: 'zaporizhzhia', nameEn: 'Zaporizhzhia', nameNo: 'Zaporizjzja', region: 'south' },
  { code: '26', iso: '26', id: 'ivano_frankivsk', nameEn: 'Ivano-Frankivsk', nameNo: 'Ivano-Frankivsk', region: 'west' },
  { code: '32', iso: '32', id: 'kyiv_oblast', nameEn: 'Kyiv Oblast', nameNo: 'Kyiv oblast', region: 'center' },
  { code: '35', iso: '35', id: 'kirovohrad', nameEn: 'Kirovohrad', nameNo: 'Kirovohrad', region: 'center' },
  { code: '44', iso: '09', id: 'luhansk', nameEn: 'Luhansk', nameNo: 'Luhansk', region: 'donbas' },
  { code: '46', iso: '46', id: 'lviv', nameEn: 'Lviv', nameNo: 'Lviv', region: 'west' },
  { code: '48', iso: '48', id: 'mykolaiv', nameEn: 'Mykolaiv', nameNo: 'Mykolajiv', region: 'south' },
  { code: '51', iso: '51', id: 'odesa', nameEn: 'Odesa', nameNo: 'Odesa', region: 'south' },
  { code: '53', iso: '53', id: 'poltava', nameEn: 'Poltava', nameNo: 'Poltava', region: 'center' },
  { code: '56', iso: '56', id: 'rivne', nameEn: 'Rivne', nameNo: 'Rivne', region: 'west' },
  { code: '59', iso: '59', id: 'sumy', nameEn: 'Sumy', nameNo: 'Sumy', region: 'center' },
  { code: '61', iso: '61', id: 'ternopil', nameEn: 'Ternopil', nameNo: 'Ternopil', region: 'west' },
  { code: '63', iso: '63', id: 'kharkiv', nameEn: 'Kharkiv', nameNo: 'Kharkiv', region: 'east' },
  { code: '65', iso: '65', id: 'kherson', nameEn: 'Kherson', nameNo: 'Kherson', region: 'south' },
  { code: '68', iso: '68', id: 'khmelnytskyi', nameEn: 'Khmelnytskyi', nameNo: 'Khmelnytskyj', region: 'center' },
  { code: '71', iso: '71', id: 'cherkasy', nameEn: 'Cherkasy', nameNo: 'Tsjerkasy', region: 'center' },
  { code: '73', iso: '77', id: 'chernivtsi', nameEn: 'Chernivtsi', nameNo: 'Tsjernivtsi', region: 'west' },
  { code: '74', iso: '74', id: 'chernihiv', nameEn: 'Chernihiv', nameNo: 'Tsjernihiv', region: 'center' },
  { code: '80', iso: '30', id: 'kyiv_city', nameEn: 'Kyiv', nameNo: 'Kyiv', region: 'center' },
  { code: '85', iso: '40', id: 'sevastopol', nameEn: 'Sevastopol', nameNo: 'Sevastopol', region: 'sevastopol' },
];

export const OBLAST_BY_CODE = new Map(UA_OBLASTS.map((o) => [o.code, o]));
export const OBLAST_BY_ISO = new Map(UA_OBLASTS.map((o) => [o.iso, o]));

/** Russian border oblasts that get raion-level provinces (docs/design.md, Kart og data). */
export const RU_BORDER_OBLASTS: Record<string, { id: string; nameEn: string; nameNo: string; neIso: string }> = {
  belgorod: { id: 'belgorod', nameEn: 'Belgorod', nameNo: 'Belgorod', neIso: 'RU-BEL' },
  kursk: { id: 'kursk', nameEn: 'Kursk', nameNo: 'Kursk', neIso: 'RU-KRS' },
  bryansk: { id: 'bryansk', nameEn: 'Bryansk', nameNo: 'Brjansk', neIso: 'RU-BRY' },
  rostov: { id: 'rostov', nameEn: 'Rostov', nameNo: 'Rostov', neIso: 'RU-ROS' },
  voronezh: { id: 'voronezh', nameEn: 'Voronezh', nameNo: 'Voronezj', neIso: 'RU-VOR' },
};
