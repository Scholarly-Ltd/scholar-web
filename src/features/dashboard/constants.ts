/**
 * The dashboard arrives in three beats: the heading, all stat cards together, then the chart. Few
 * beats keep the entrance smooth on slow machines.
 */
export const ENTRANCE_BEATS = { heading: 0, stats: 1, chart: 2 } as const

/**
 * When a beat's content starts arriving, in ms after the page opens. Mirrors the delay in
 * `.enter-content` (index.css): 40ms, plus 120ms per beat.
 */
export const beatStart = (beat: number) => 40 + beat * 120

// Numbers start counting and chart marks start growing just after their content begins to rise.
export const STATS_COUNT_DELAY = beatStart(ENTRANCE_BEATS.stats) + 60
export const CHART_GROW_DELAY = beatStart(ENTRANCE_BEATS.chart) + 60
