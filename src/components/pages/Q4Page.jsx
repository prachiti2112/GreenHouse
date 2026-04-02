import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useMemo, useState } from 'react'
import CustomTooltip from '../CustomTooltip'

/* ─── Gradient palette ─────────────────────────────────────────────────── */
const G = {
  emerald:  ['#1a6b47', '#4ade80'],
  amber:    ['#92400e', '#fbbf24'],
  crimson:  ['#7f1d1d', '#f87171'],
  sapphire: ['#1e3a5f', '#60a5fa'],
  violet:   ['#3b0764', '#a78bfa'],
  teal:     ['#134e4a', '#2dd4bf'],
  rose:     ['#881337', '#fb7185'],
}

function GradDefs() {
  return (
    <defs>
      {Object.entries(G).map(([id, [dark, light]]) => (
        <linearGradient key={id} id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={light} stopOpacity={0.85} />
          <stop offset="100%" stopColor={dark} stopOpacity={0.15} />
        </linearGradient>
      ))}
      {/* line gradients (x direction) */}
      {Object.entries(G).map(([id, [dark, light]]) => (
        <linearGradient key={`ln-${id}`} id={`ln-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={dark} />
          <stop offset="100%" stopColor={light} />
        </linearGradient>
      ))}
    </defs>
  )
}

/* Animated KPI card */
function KpiCard({ label, value, sub, accent = '#c08040' }) {
  return (
    <article className="panel kpi-card" style={{ borderTop: `3px solid ${accent}` }}>
      <p style={{ margin: 0, color: '#8a6f58', fontSize: '0.82rem' }}>{label}</p>
      <strong style={{ fontSize: '1.45rem', color: '#1f160f' }}>{value}</strong>
      {sub && <p style={{ margin: '0.2rem 0 0', fontSize: '0.74rem', color: '#a08570' }}>{sub}</p>}
    </article>
  )
}

/* Year‑slider + district selector toolbar */
function TimeSeriesToolbar({ firstYear, lastYear, endYear, setEndYear, district, districts, onDistrictChange }) {
  return (
    <section className="panel ts-bar" style={{ background: 'linear-gradient(135deg,#fffdf8,#f5efe5)', gap: '1.2rem' }}>
      <div className="ts-left">
        <label>Year (end)</label>
        <div className="ts-yr" style={{ fontSize: '1.4rem', fontWeight: 900, color: '#c08040' }}>
          {firstYear != null ? Math.max(firstYear, Math.min(lastYear, endYear)) : '—'}
        </div>
      </div>
      <div className="ts-range-wrap" style={{ flex: 1 }}>
        <input
          type="range"
          min={firstYear ?? 2019}
          max={lastYear ?? 2025}
          step={1}
          value={Math.max(firstYear ?? 2019, Math.min(lastYear ?? 2025, endYear))}
          onInput={(e) => setEndYear(Number(e.currentTarget.value))}
          onChange={(e) => setEndYear(Number(e.currentTarget.value))}
          disabled={firstYear == null || lastYear == null}
          style={{ accentColor: '#c08040' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#a08060', marginTop: '0.15rem' }}>
          <span>{firstYear ?? 2019}</span>
          <span>{lastYear ?? 2025}</span>
        </div>
      </div>
      <div className="ts-right">
        <label>District</label>
        <select value={district} onChange={(e) => onDistrictChange(e.target.value)}>
          <option value="all">All Sheffield</option>
          {districts.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
    </section>
  )
}

/* EPC band stacked area chart */
function BandAreaChart({ data }) {
  return (
    <article className="panel chart-card">
      <h3>EPC rating mix over time</h3>
      <p style={{ margin: '0 0 0.5rem', fontSize: '0.78rem', color: '#9a7f63' }}>
        Stacked % share of each band — drag the year slider above to reveal
      </p>
      <ResponsiveContainer width="100%" height={340}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="bandA" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1a6b47" stopOpacity={0.9} />
              <stop offset="95%" stopColor="#1a6b47" stopOpacity={0.2} />
            </linearGradient>
            <linearGradient id="bandB" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4ade80" stopOpacity={0.85} />
              <stop offset="95%" stopColor="#4ade80" stopOpacity={0.15} />
            </linearGradient>
            <linearGradient id="bandC" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.85} />
              <stop offset="95%" stopColor="#fbbf24" stopOpacity={0.15} />
            </linearGradient>
            <linearGradient id="bandD" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#fb923c" stopOpacity={0.85} />
              <stop offset="95%" stopColor="#fb923c" stopOpacity={0.15} />
            </linearGradient>
            <linearGradient id="bandEG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f87171" stopOpacity={0.9} />
              <stop offset="95%" stopColor="#f87171" stopOpacity={0.2} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
          <XAxis dataKey="year" tick={{ fill: '#8a6f58', fontSize: 12 }} />
          <YAxis domain={[0, 100]} tick={{ fill: '#8a6f58', fontSize: 12 }} unit="%" />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
          <Area type="monotone" dataKey="A" stackId="1" stroke="#1a6b47" fill="url(#bandA)" name="A (best)" />
          <Area type="monotone" dataKey="B" stackId="1" stroke="#4ade80" fill="url(#bandB)" />
          <Area type="monotone" dataKey="C" stackId="1" stroke="#fbbf24" fill="url(#bandC)" />
          <Area type="monotone" dataKey="D" stackId="1" stroke="#fb923c" fill="url(#bandD)" />
          <Area type="monotone" dataKey="E-G" stackId="1" stroke="#f87171" fill="url(#bandEG)" name="E–G (worst)" />
        </AreaChart>
      </ResponsiveContainer>
    </article>
  )
}

/* SAP trend + forecast */
function SapLineChart({ data }) {
  return (
    <article className="panel chart-card">
      <h3>Average SAP score + Holt forecast</h3>
      <p style={{ margin: '0 0 0.5rem', fontSize: '0.78rem', color: '#9a7f63' }}>
        Observed SAP (solid) + Holt double-exponential forecast (dashed). Target: SAP 70
      </p>
      <ResponsiveContainer width="100%" height={340}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
          <XAxis dataKey="year" tick={{ fill: '#8a6f58', fontSize: 12 }} />
          <YAxis domain={[40, 90]} tick={{ fill: '#8a6f58', fontSize: 12 }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
          <ReferenceLine y={70} stroke="#b04030" strokeDasharray="6 3" label={{ value: 'SAP 70 target', fill: '#b04030', fontSize: 11, position: 'insideTopRight' }} />
          <Line
            type="monotone"
            dataKey="observed"
            name="Observed SAP"
            stroke="#1a6b47"
            strokeWidth={3}
            dot={{ r: 4, fill: '#1a6b47', strokeWidth: 0 }}
            activeDot={{ r: 6, fill: '#4ade80' }}
          />
          <Line
            type="monotone"
            dataKey="forecast"
            name="Forecast SAP"
            stroke="#fbbf24"
            strokeWidth={3}
            strokeDasharray="8 4"
            dot={{ r: 4, fill: '#fbbf24', strokeWidth: 0 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </article>
  )
}

/* Records lodged per year bar chart */
function RecordsBarChart({ data }) {
  return (
    <article className="panel chart-card">
      <h3>EPC lodgements per year</h3>
      <p style={{ margin: '0 0 0.5rem', fontSize: '0.78rem', color: '#9a7f63' }}>
        Volume of EPC assessments lodged — showing data density across the period
      </p>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="recGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#1e3a5f" stopOpacity={0.7} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
          <XAxis dataKey="year" tick={{ fill: '#8a6f58', fontSize: 12 }} />
          <YAxis tick={{ fill: '#8a6f58', fontSize: 12 }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="records" name="Lodgements" fill="url(#recGrad)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </article>
  )
}

/* Low-rated homes % trend */
function LowRatedChart({ data }) {
  return (
    <article className="panel chart-card">
      <h3>Low-rated homes (D–G) %</h3>
      <p style={{ margin: '0 0 0.5rem', fontSize: '0.78rem', color: '#9a7f63' }}>
        % of lodged homes rated D or below — declining trend shows improvement
      </p>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="lowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f87171" stopOpacity={0.85} />
              <stop offset="100%" stopColor="#7f1d1d" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
          <XAxis dataKey="year" tick={{ fill: '#8a6f58', fontSize: 12 }} />
          <YAxis domain={[0, 100]} tick={{ fill: '#8a6f58', fontSize: 12 }} unit="%" />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="lowRated"
            name="D–G share %"
            stroke="#f87171"
            strokeWidth={2.5}
            fill="url(#lowGrad)"
            dot={{ r: 3, fill: '#f87171', strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </article>
  )
}

/* Forecast need score + cumulative upgrades */
function ForecastLineChart({ data }) {
  return (
    <article className="panel chart-card">
      <h3>Need score reduction forecast (2026–2030)</h3>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
          <XAxis dataKey="year" tick={{ fill: '#8a6f58', fontSize: 12 }} />
          <YAxis yAxisId="left" tick={{ fill: '#8a6f58', fontSize: 12 }} />
          <YAxis yAxisId="right" orientation="right" tick={{ fill: '#8a6f58', fontSize: 12 }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
          <Line yAxisId="left" type="monotone" dataKey="predictedNeed" name="Need score" stroke="#f87171" strokeWidth={3} dot={{ r: 5, fill: '#f87171', strokeWidth: 0 }} activeDot={{ r: 7 }} />
          <Line yAxisId="right" type="monotone" dataKey="cumulativeHomes" name="Cumulative upgrades" stroke="#4ade80" strokeWidth={3} dot={{ r: 5, fill: '#4ade80', strokeWidth: 0 }} activeDot={{ r: 7 }} />
        </LineChart>
      </ResponsiveContainer>
    </article>
  )
}

/* Annual upgrades bar chart */
function AnnualUpgradesChart({ data }) {
  return (
    <article className="panel chart-card">
      <h3>Annual upgrades (2026–2030)</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="upgradeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#3b0764" stopOpacity={0.6} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
          <XAxis dataKey="year" tick={{ fill: '#8a6f58', fontSize: 12 }} />
          <YAxis tick={{ fill: '#8a6f58', fontSize: 12 }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="annualUpgrades" name="Annual upgrades" fill="url(#upgradeGrad)" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </article>
  )
}

/* Scenario comparison */
function ScenarioChart({ data }) {
  return (
    <article className="panel chart-card">
      <h3>2030 scenario comparison</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="scenNeed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fb7185" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#881337" stopOpacity={0.6} />
            </linearGradient>
            <linearGradient id="scenHomes" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#134e4a" stopOpacity={0.6} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
          <XAxis dataKey="scenario" tick={{ fill: '#8a6f58', fontSize: 11 }} />
          <YAxis tick={{ fill: '#8a6f58', fontSize: 12 }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
          <Bar dataKey="predictedNeed2030" name="Need score 2030" fill="url(#scenNeed)" radius={[8, 8, 0, 0]} />
          <Bar dataKey="upgradedHomes2030" name="Upgraded homes" fill="url(#scenHomes)" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </article>
  )
}

/* ─── Main Q4 component ────────────────────────────────────────────────── */
function Q4Page({
  homesUpgraded,
  top3,
  forecast,
  scenarioProjection,
  timeSeriesAll,
  timeSeriesByDistrict,
  districts,
}) {
  const [selectedDistrict, setSelectedDistrict] = useState('all')
  const series = selectedDistrict === 'all'
    ? timeSeriesAll
    : timeSeriesByDistrict[selectedDistrict] ?? timeSeriesAll

  const observed = series?.observed ?? []
  const forecastSAP = series?.forecast ?? []
  const firstYear = observed[0]?.year ?? null
  const lastYear = observed.length ? observed[observed.length - 1].year : null

  const [endYear, setEndYear] = useState(() => lastYear ?? 2025)

  const endYearClamped = firstYear != null && lastYear != null
    ? Math.max(firstYear, Math.min(lastYear, endYear))
    : endYear

  const observedCut = useMemo(
    () => observed.filter((r) => r.year <= endYearClamped),
    [observed, endYearClamped]
  )

  const sapCombined = useMemo(() => {
    const obs = observed
      .filter((x) => x.year <= endYearClamped)
      .map((x) => ({ year: x.year, observed: x.avgSAP }))
    const fc = forecastSAP.map((x) => ({ year: x.year, forecast: x.avgSAP }))
    return [...obs, ...fc]
  }, [observed, forecastSAP, endYearClamped])

  const latestObs = observedCut.length ? observedCut[observedCut.length - 1] : null
  const earliestObs = observedCut.length ? observedCut[0] : null
  const sapChange = latestObs && earliestObs
    ? (latestObs.avgSAP - earliestObs.avgSAP).toFixed(1)
    : null

  return (
    <section className="page">
      <div className="intro panel soft">
        <h2>Time series: EPC trends 2019–2025 + forecast to 2030</h2>
        <p>
          Built from {observed.reduce((s, r) => s + r.records, 0).toLocaleString()} Sheffield EPC
          lodgements (2019–2025). Drag the year slider to reveal observed years step by step —
          the dashed line shows a Holt double-exponential SAP forecast to 2030.
        </p>
      </div>

      {/* Dynamic KPIs update with slider */}
      <section className="kpis">
        <KpiCard
          label="Lodgements shown"
          value={observedCut.reduce((s, r) => s + r.records, 0).toLocaleString()}
          sub={`up to ${endYearClamped}`}
          accent="#60a5fa"
        />
        <KpiCard
          label="Latest avg SAP"
          value={latestObs ? latestObs.avgSAP.toFixed(1) : '—'}
          sub={latestObs ? `in ${latestObs.year}` : ''}
          accent="#4ade80"
        />
        <KpiCard
          label="SAP change"
          value={sapChange !== null ? (sapChange >= 0 ? `+${sapChange}` : sapChange) : '—'}
          sub={`${earliestObs?.year ?? ''} → ${latestObs?.year ?? ''}`}
          accent={sapChange >= 0 ? '#4ade80' : '#f87171'}
        />
        <KpiCard
          label="Estimated upgraded homes"
          value={homesUpgraded.toLocaleString()}
          sub="from budget + scenario"
          accent="#a78bfa"
        />
        <KpiCard
          label="2030 predicted need"
          value={forecast[forecast.length - 1]?.predictedNeed ?? '—'}
          sub="based on current scenario"
          accent="#fb7185"
        />
      </section>

      {/* Slider toolbar */}
      <TimeSeriesToolbar
        firstYear={firstYear}
        lastYear={lastYear}
        endYear={endYearClamped}
        setEndYear={setEndYear}
        district={selectedDistrict}
        districts={districts}
        onDistrictChange={(d) => {
          setSelectedDistrict(d)
          const newSeries = d === 'all' ? timeSeriesAll : (timeSeriesByDistrict[d] ?? timeSeriesAll)
          const last = newSeries?.observed?.length
            ? newSeries.observed[newSeries.observed.length - 1].year
            : 2025
          setEndYear(last)
        }}
      />

      {/* Main time-series charts */}
      <section className="grid2">
        <BandAreaChart data={observedCut} />
        <SapLineChart data={sapCombined} />
      </section>

      <section className="grid2">
        <RecordsBarChart data={observedCut} />
        <LowRatedChart data={observedCut} />
      </section>

      {/* Forecast section */}
      <div className="intro panel soft" style={{ marginTop: '0.5rem' }}>
        <h2>Policy forecast: 2026–2030</h2>
        <p>
          Budget + scenario controls are in the <strong>Control Center</strong> above. Adjust
          sliders to see how different investment levels and strategies affect the 2030 outcome.
        </p>
      </div>

      <ForecastLineChart data={forecast} />

      <section className="grid2">
        <AnnualUpgradesChart data={forecast} />
        <ScenarioChart data={scenarioProjection} />
      </section>

      {/* Forecast table */}
      <section className="panel">
        <h3>Forecast detail table (2026–2030)</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Year</th>
              <th>Annual Upgrades</th>
              <th>Cumulative Upgrades</th>
              <th>Predicted Need Score</th>
            </tr>
          </thead>
          <tbody>
            {forecast.map((row) => (
              <tr key={row.year}>
                <td>{row.year}</td>
                <td>{row.annualUpgrades.toLocaleString()}</td>
                <td>{row.cumulativeHomes.toLocaleString()}</td>
                <td><span className="pill">{row.predictedNeed}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Methodology */}
      <section className="panel">
        <h3>Methodology</h3>
        <ul className="notes">
          <li><strong>Dataset:</strong> 101,060 Sheffield EPC lodgements from the national 2019–2025 register.</li>
          <li><strong>Time series:</strong> Yearly aggregates of avg SAP score and EPC band distribution from lodgement dates.</li>
          <li><strong>Forecast:</strong> Holt double-exponential smoothing (α=0.35, β=0.12) on observed SAP to extrapolate to 2030.</li>
          <li><strong>Need score:</strong> Weighted sum → inefficient rate × w₁ + critical rate × w₂ + poor insulation × w₃ (adjust in Control Center).</li>
          <li><strong>Budget model:</strong> Annual upgrades = £budget ÷ £14,000 per home × scenario factor × ramp-up.</li>
        </ul>
      </section>
    </section>
  )
}

export default Q4Page
