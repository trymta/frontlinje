// Map colours from chapter 49.4 in docs/spilldesign2.md and docs/ui.md.

export const COLORS = {
  ukraine: '#3E5F8A',
  russia: '#8A4A3C',
  belarus: '#6E7A4A',
  neighbour: '#C9C3B3',
  paper: '#E9E2D0',
  waterPaper: '#A9BABB',
  water: '#6F8C93',
  forest: '#6F7D52',
  field: '#CDBF8E',
  urban: '#A39B8C',
  grease: '#1F2421',
  frontLight: '#F4EFE3',
  ink: '#1F2421',
  inkMuted: '#4E534D',
  brass: '#A8894A',
  road: '#6B5A43',
} as const;

/** Terrain base colours in the order plains, forest, marsh, urban, mountain. */
export const TERRAIN_COLORS = [COLORS.field, COLORS.forest, '#7D8466', COLORS.urban, '#B3A58A'];
