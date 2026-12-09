// Unit plates with simplified APP-6 symbols (chapter 49.6 in docs/spilldesign2.md).
// Own units are rectangles, enemies rhombi. The plate is 30 × 22 px, the symbol 18 × 12 px,
// with the echelon mark above and strength and organisation bars below.

import { COLORS } from './palette';

export interface PlateSpec {
  side: 'UA' | 'RU';
  own: boolean;
  symbol: string;
  echelon: string;
  /** Number of formations in the stack (shown when more than one). */
  count: number;
  /** 0–100 */
  strength: number;
  /** 0–100 */
  org: number;
  selected: number;
  moving: boolean;
  /** Every formation in the stack is dug in: a trench line under the plate. */
  dug?: boolean;
  /** Small status icons (section 14): in reserve, exhausted, low supply, encircled. */
  status?: PlateStatus;
}

export interface PlateStatus {
  reserve?: boolean;
  exhausted?: boolean;
  /** Needs the supply system (phase 5); shown when the worker sends it. */
  lowSupply?: boolean;
  encircled?: boolean;
}

/** Status icons in a column left of the plate, 7 px each. */
function statusIcons(st: PlateStatus | undefined, x: number, y: number): string {
  if (!st) return '';
  const out: string[] = [];
  let cy = y;
  const next = () => {
    const v = cy;
    cy += 8;
    return v;
  };
  if (st.encircled) {
    const yy = next();
    out.push(`<circle cx="${x}" cy="${yy}" r="3.2" fill="none" stroke="#B23A2E" stroke-width="1.6"/>`);
  }
  if (st.lowSupply) {
    const yy = next();
    out.push(`<path d="M${x} ${yy - 3.5}L${x + 3.5} ${yy + 3}H${x - 3.5}Z" fill="#C9A227" stroke="${COLORS.ink}" stroke-width="0.7"/>`);
  }
  if (st.exhausted) {
    const yy = next();
    out.push(`<text x="${x}" y="${yy + 3}" font-size="7.5" font-weight="700" text-anchor="middle" fill="${COLORS.ink}">z</text>`);
  }
  if (st.reserve) {
    const yy = next();
    out.push(`<text x="${x}" y="${yy + 3}" font-size="7" font-weight="700" text-anchor="middle" fill="${COLORS.ink}">R</text>`);
  }
  return out.join('');
}

const ECHELON_MARK: Record<string, string> = {
  battalion: 'II',
  btg: 'II',
  regiment: 'III',
  brigade: 'X',
  division: 'XX',
  corps: 'XXX',
};

/** Symbol drawn in an 18 × 12 box with its top-left corner at (x, y). */
function symbolPath(symbol: string, x: number, y: number): string {
  const w = 18;
  const h = 12;
  const cross = `M${x} ${y}L${x + w} ${y + h}M${x + w} ${y}L${x} ${y + h}`;
  const oval = `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2 - 3}" ry="${h / 2 - 2}" fill="none"/>`;
  const dot = `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="2.6" fill="currentColor" stroke="none"/>`;
  switch (symbol) {
    case 'infantry':
      return `<path d="${cross}"/>`;
    case 'mech':
      return `<path d="${cross}"/>${oval}`;
    case 'motorized':
      return `<path d="${cross}M${x + w / 2} ${y}L${x + w / 2} ${y + h}"/>`;
    case 'tank':
      return oval;
    case 'artillery':
      return dot;
    case 'rocket':
      return `${dot}<path d="M${x + w / 2} ${y + h / 2 - 3}L${x + w / 2} ${y + 1}M${x + w / 2 - 2.5} ${y + 3.5}L${x + w / 2} ${y + 1}L${x + w / 2 + 2.5} ${y + 3.5}"/>`;
    case 'air_assault':
      return `<path d="${cross}M${x + 4} ${y + 2.5}Q${x + 6.5} ${y - 1} ${x + 9} ${y + 2.5}Q${x + 11.5} ${y - 1} ${x + 14} ${y + 2.5}"/>`;
    case 'marines':
      return `<path d="${cross}M${x + w / 2} ${y + h - 5}L${x + w / 2} ${y + h}M${x + w / 2 - 3} ${y + h - 1.5}Q${x + w / 2} ${y + h + 1.5} ${x + w / 2 + 3} ${y + h - 1.5}"/>`;
    case 'engineer':
      return `<path d="M${x + 3} ${y + h - 3}L${x + 3} ${y + 4}L${x + w - 3} ${y + 4}L${x + w - 3} ${y + h - 3}M${x + w / 2} ${y + 4}L${x + w / 2} ${y + h - 3}"/>`;
    case 'unknown':
      return `<text x="${x + w / 2}" y="${y + h - 1}" font-size="11" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none">?</text>`;
    case 'special':
      return `<text x="${x + w / 2}" y="${y + h - 2}" font-size="8" text-anchor="middle" fill="currentColor" stroke="none">SOF</text>`;
    default:
      return `<path d="${cross}"/>`;
  }
}

const sideColor = (side: 'UA' | 'RU') => (side === 'UA' ? COLORS.ukraine : COLORS.russia);
const sideFill = (side: 'UA' | 'RU') => (side === 'UA' ? '#C9D3E0' : '#E2CCC6');

/** Left edge of the 30 px plate inside the SVG: the margin holds the status icons. */
export const PLATE_LEFT = 12;
/** Width of the plate SVG. */
export const PLATE_SVG_W = 46;

/** SVG markup for a plate. 46 × 40 px including the echelon mark, count badge and bars. */
export function plateSvg(p: PlateSpec): string {
  const W = 46;
  const H = 40;
  const ox = PLATE_LEFT; // plate left (status icons go in the margin)
  const oy = 9; // plate top
  const stroke = sideColor(p.side);
  const fill = sideFill(p.side);
  const ring = p.selected ? COLORS.brass : 'none';
  // A small metal plate with an embossed symbol (section 14, staff room style in chapter 36).
  const gid = `m${p.side}`;
  const defs =
    `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0.35" y2="1">` +
    `<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.55"/><stop offset="0.45" stop-color="${fill}" stop-opacity="0"/>` +
    `<stop offset="1" stop-color="#000000" stop-opacity="0.18"/></linearGradient></defs>`;
  let frame: string;
  if (p.own) {
    frame =
      `<rect x="${ox}" y="${oy}" width="30" height="22" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="2"/>` +
      `<rect x="${ox + 1}" y="${oy + 1}" width="28" height="20" rx="1" fill="url(#${gid})"/>`;
    if (p.selected) frame = `<rect x="${ox - 3}" y="${oy - 3}" width="36" height="28" rx="3" fill="none" stroke="${ring}" stroke-width="2.5"/>` + frame;
  } else {
    const cx = ox + 15;
    const cy = oy + 11;
    const pts = `${cx},${cy - 13} ${cx + 15},${cy} ${cx},${cy + 13} ${cx - 15},${cy}`;
    frame = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="2"/><polygon points="${pts}" fill="url(#${gid})"/>`;
    if (p.selected)
      frame = `<polygon points="${cx},${cy - 17} ${cx + 19},${cy} ${cx},${cy + 17} ${cx - 19},${cy}" fill="none" stroke="${ring}" stroke-width="2.5"/>` + frame;
  }
  const symW = p.own ? 18 : 14;
  const symbol = p.own ? symbolPath(p.symbol, ox + 6, oy + 5) : `<g transform="translate(${ox + 15 - symW / 2} ${oy + 6}) scale(${symW / 18})">${symbolPath(p.symbol, 0, 0)}</g>`;
  const mark = ECHELON_MARK[p.echelon] ?? '';
  const bars =
    `<rect x="${ox}" y="${oy + 25}" width="30" height="3" fill="#00000033"/>` +
    `<rect x="${ox}" y="${oy + 25}" width="${(30 * Math.max(0, Math.min(100, p.strength))) / 100}" height="3" fill="#5E7D3A"/>` +
    `<rect x="${ox}" y="${oy + 29}" width="30" height="3" fill="#00000033"/>` +
    `<rect x="${ox}" y="${oy + 29}" width="${(30 * Math.max(0, Math.min(100, p.org))) / 100}" height="3" fill="#B8912F"/>`;
  const badge =
    p.count > 1
      ? `<circle cx="${W - 5}" cy="8" r="6.5" fill="${COLORS.ink}"/><text x="${W - 5}" y="10.8" font-size="8.5" font-weight="700" text-anchor="middle" fill="${COLORS.frontLight}">${p.count > 99 ? '99' : p.count}</text>`
      : '';
  const moving = p.moving ? `<path d="M${ox - 3} ${oy + 11}l-3 -3v6z" fill="${COLORS.ink}"/>` : '';
  // Trench symbol: a line with teeth towards the enemy, under the bars.
  const dug = p.dug ? `<path d="M${ox} ${oy + 35}H${ox + 30}M${ox + 4} ${oy + 35}v-2M${ox + 11} ${oy + 35}v-2M${ox + 18} ${oy + 35}v-2M${ox + 25} ${oy + 35}v-2" stroke="${COLORS.road}" stroke-width="1.6" fill="none"/>` : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    defs +
    frame +
    // Embossed: a light copy of the symbol half a pixel down and right.
    `<g transform="translate(0.6 0.6)" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="1.3" fill="none" color="#FFFFFF" stroke-linecap="round">${symbol}</g>` +
    `<g stroke="${COLORS.ink}" stroke-width="1.3" fill="none" color="${COLORS.ink}" stroke-linecap="round">${symbol}</g>` +
    statusIcons(p.status, 5, oy + 3) +
    `<text x="${ox + 15}" y="${oy - 2}" font-size="7.5" font-weight="700" text-anchor="middle" fill="${COLORS.ink}" letter-spacing="0.5">${mark}</text>` +
    bars +
    badge +
    moving +
    dug +
    `</svg>`
  );
}
