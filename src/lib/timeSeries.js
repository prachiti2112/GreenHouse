/**
 * EPC lodgement → yearly aggregates + Holt-style SAP forecast.
 * Supports both ISO YYYY-MM-DD and UK DD-MM-YYYY date formats.
 */

function toNum(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

/**
 * Parses lodgement date strings in multiple formats:
 *  - YYYY-MM-DD (ISO)
 *  - DD-MM-YYYY (UK EPC export format)
 */
export function parseLodgementYear(raw) {
  if (raw == null || raw === '') return null
  const s = String(raw).trim()

  // UK format: DD-MM-YYYY or DD/MM/YYYY
  const ukMatch = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/)
  if (ukMatch) {
    const y = Number(ukMatch[3])
    return Number.isFinite(y) ? y : null
  }

  // ISO: YYYY-MM-DD
  if (/^\d{4}/.test(s)) {
    const y = Number(s.slice(0, 4))
    return Number.isFinite(y) ? y : null
  }

  const d = new Date(s)
  if (!Number.isNaN(d.getTime())) return d.getFullYear()
  return null
}

function holtForecast(series, steps = 4, alpha = 0.35, beta = 0.12) {
  if (!series.length) return []
  let level = series[0]
  let trend = series.length > 1 ? series[1] - series[0] : 0
  for (let i = 1; i < series.length; i += 1) {
    const value = series[i]
    const prevLevel = level
    level = alpha * value + (1 - alpha) * (level + trend)
    trend = beta * (level - prevLevel) + (1 - beta) * trend
  }
  return Array.from({ length: steps }, (_, j) =>
    Math.max(0, Number((level + (j + 1) * trend).toFixed(2)))
  )
}

export function buildTimeSeries(rows) {
  const byYear = new Map()
  const order = ['A', 'B', 'C', 'D', 'E', 'F', 'G']

  for (const row of rows) {
    const year = parseLodgementYear(row.LODGEMENT_DATE)
    if (year == null || year < 2008 || year > 2030) continue

    const item = byYear.get(year) || {
      year,
      count: 0,
      sapTotal: 0,
      bands: order.reduce((acc, b) => ({ ...acc, [b]: 0 }), {}),
    }

    item.count += 1
    item.sapTotal += toNum(row.CURRENT_ENERGY_EFFICIENCY || row.EPC_NUMERIC)

    const band = (row.CURRENT_ENERGY_RATING || '').trim().toUpperCase()
    if (item.bands[band] !== undefined) item.bands[band] += 1

    byYear.set(year, item)
  }

  const years = Array.from(byYear.keys()).sort((a, b) => a - b)
  const observed = years.map((year) => {
    const item = byYear.get(year)
    const avgSAP = item.count ? item.sapTotal / item.count : 0
    const pct = (b) => (item.count ? (item.bands[b] / item.count) * 100 : 0)
    return {
      year,
      records: item.count,
      avgSAP: Number(avgSAP.toFixed(2)),
      A: Number(pct('A').toFixed(2)),
      B: Number(pct('B').toFixed(2)),
      C: Number(pct('C').toFixed(2)),
      D: Number(pct('D').toFixed(2)),
      'E-G': Number((pct('E') + pct('F') + pct('G')).toFixed(2)),
      lowRated: Number((pct('D') + pct('E') + pct('F') + pct('G')).toFixed(2)),
    }
  })

  const sapObserved = observed.map((x) => x.avgSAP)
  const lastObsYear = observed.length ? observed[observed.length - 1].year : 2025
  const fcYears = [1, 2, 3, 4].map((i) => lastObsYear + i).filter((y) => y <= 2030)
  const sapFc = holtForecast(sapObserved, fcYears.length)
  const forecast = fcYears.map((year, idx) => ({
    year,
    avgSAP: sapFc[idx] ?? null,
  }))

  return { observed, forecast }
}

export function buildTimeSeriesBundle(epcRows, districtFilterSet) {
  const all = buildTimeSeries(epcRows)
  const names = [
    ...new Set(epcRows.map((r) => (r.POSTCODE_DISTRICT || '').trim()).filter(Boolean)),
  ]
    .filter((d) => districtFilterSet[d])
    .sort()

  const byDistrict = {}
  for (const d of names) {
    byDistrict[d] = buildTimeSeries(
      epcRows.filter((r) => (r.POSTCODE_DISTRICT || '').trim() === d)
    )
  }

  return { all, byDistrict, districtNames: names }
}
