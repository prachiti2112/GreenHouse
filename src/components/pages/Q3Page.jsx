import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import CustomTooltip from '../CustomTooltip'

const PALETTE = ['#1a6b47','#2563eb','#b45309','#9f1239','#4338ca','#0e7490','#7c3aed']
const LIGHT   = ['#4ade80','#60a5fa','#fbbf24','#fb7185','#a78bfa','#2dd4bf','#c4b5fd']

const TIER_COLORS = {
  Critical: { bar: '#f87171', bg: '#fee2e2', border: '#fca5a5', text: '#991b1b' },
  High:     { bar: '#fb923c', bg: '#fff7ed', border: '#fed7aa', text: '#9a3412' },
  Medium:   { bar: '#fbbf24', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  Lower:    { bar: '#4ade80', bg: '#f0fdf4', border: '#86efac', text: '#166534' },
}

function Q3Page({
  sheffieldImd,
  top3,
  averageNeed,
  topImdLsoas,
  radarData,
  imdRankScore,
  tierCounts,
  imdDomainData,
}) {
  return (
    <section className="page">
      <div className="intro panel soft">
        <h2>How can socio-economic data improve prioritisation?</h2>
        <p>
          IMD 2019 deprivation hotspots in Sheffield show where retrofit support can be targeted
          with an equity-first lens — combining EPC need scores with income and employment data.
        </p>
      </div>

      <section className="kpis">
        <article className="panel kpi-card" style={{ borderTop: '3px solid #60a5fa' }}>
          <p>Sheffield LSOAs in IMD</p>
          <strong>{sheffieldImd.length}</strong>
        </article>
        <article className="panel kpi-card" style={{ borderTop: '3px solid #f87171' }}>
          <p>Top priority areas</p>
          <strong>{top3.map((x) => x.name).join(', ')}</strong>
        </article>
        <article className="panel kpi-card" style={{ borderTop: '3px solid #fbbf24' }}>
          <p>Average need score</p>
          <strong>{averageNeed}</strong>
        </article>
      </section>

      <section className="grid2">
        <article className="panel">
          <h3>Top IMD deprivation hotspots</h3>
          <div className="stack">
            {topImdLsoas.map((row, i) => (
              <div className="row" key={row.name} style={{ borderLeft: `3px solid ${PALETTE[i % PALETTE.length]}` }}>
                <span style={{ fontSize: '0.85rem' }}>{row.name}</span>
                <span className="pill" style={{ background: '#fee2e2', borderColor: '#fca5a5', color: '#991b1b' }}>
                  {row.score.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </article>
        <article className="panel">
          <h3>Combined targeting logic</h3>
          <ul className="notes">
            <li><strong>Wave 1:</strong> High need score + high IMD score → immediate intervention with grant-first support.</li>
            <li><strong>Wave 2:</strong> High need, moderate deprivation → archetype-led retrofit packages for procurement scale.</li>
            <li><strong>Wave 3:</strong> Lower need areas → voluntary scheme + green finance mechanisms.</li>
            <li><strong>Data:</strong> IMD 2019 income, employment, education, health, and crime domain scores.</li>
          </ul>
        </article>
      </section>

      <section className="grid2">
        <article className="panel chart-card">
          <h3>IMD deprivation scores (top LSOAs)</h3>
          <ResponsiveContainer width="100%" height={330}>
            <BarChart data={topImdLsoas.slice(0, 8)} layout="vertical" margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="imdGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#881337" stopOpacity={0.7} />
                  <stop offset="100%" stopColor="#fb7185" stopOpacity={0.95} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
              <XAxis type="number" tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <YAxis dataKey="name" type="category" width={130} tick={{ fill: '#8a6f58', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="score" name="IMD Score" fill="url(#imdGrad)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="panel chart-card">
          <h3>Policy weighting radar</h3>
          <p style={{ margin: '0 0 0.4rem', fontSize: '0.78rem', color: '#9a7f63' }}>
            Normalised weights from Control Center — adjust sliders to reshape targeting
          </p>
          <ResponsiveContainer width="100%" height={330}>
            <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
              <PolarGrid stroke="#e8dfd4" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#6d5949', fontSize: 12, fontWeight: 600 }} />
              <PolarRadiusAxis tick={{ fill: '#a08060', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Radar dataKey="value" name="Weight %" stroke="#3d5c78" fill="#3d5c78" fillOpacity={0.4} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </article>
      </section>

      <section className="grid2">
        <article className="panel chart-card">
          <h3>IMD rank vs score scatter</h3>
          <p style={{ margin: '0 0 0.4rem', fontSize: '0.78rem', color: '#9a7f63' }}>
            Each dot = one LSOA in Sheffield (top 8 most deprived)
          </p>
          <ResponsiveContainer width="100%" height={310}>
            <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
              <XAxis dataKey="rank" name="IMD Rank" tick={{ fill: '#8a6f58', fontSize: 11 }} label={{ value: 'Rank', position: 'insideBottom', offset: -5, fill: '#8a6f58', fontSize: 11 }} />
              <YAxis dataKey="score" name="IMD Score" tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
              <Scatter data={imdRankScore} name="LSOAs">
                {imdRankScore.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </article>

        <article className="panel chart-card">
          <h3>Priority tier distribution</h3>
          <p style={{ margin: '0 0 0.4rem', fontSize: '0.78rem', color: '#9a7f63' }}>
            Districts by need score tier — Critical ≥60, High ≥45, Medium ≥30
          </p>
          <ResponsiveContainer width="100%" height={310}>
            <BarChart data={tierCounts} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                {tierCounts.map((t) => {
                  const c = TIER_COLORS[t.tier] || { bar: '#60a5fa' }
                  return (
                    <linearGradient key={t.tier} id={`tier${t.tier}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={c.bar} stopOpacity={0.95} />
                      <stop offset="100%" stopColor={c.bar} stopOpacity={0.35} />
                    </linearGradient>
                  )
                })}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
              <XAxis dataKey="tier" tick={{ fill: '#8a6f58', fontSize: 12 }} />
              <YAxis tick={{ fill: '#8a6f58', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="areas" name="Districts" radius={[8, 8, 0, 0]}>
                {tierCounts.map((t) => (
                  <Cell key={t.tier} fill={`url(#tier${t.tier})`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </article>
      </section>

      <section className="panel chart-card">
        <h3>IMD domain structure (Sheffield average)</h3>
        <p style={{ margin: '0 0 0.6rem', fontSize: '0.78rem', color: '#9a7f63' }}>
          Average domain score across all Sheffield LSOAs — higher = more deprived
        </p>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={imdDomainData || []} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <defs>
              {(imdDomainData || []).map((d, i) => (
                <linearGradient key={d.domain} id={`dom${i}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={LIGHT[i % LIGHT.length]} stopOpacity={0.95} />
                  <stop offset="100%" stopColor={PALETTE[i % PALETTE.length]} stopOpacity={0.5} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
            <XAxis dataKey="domain" tick={{ fill: '#8a6f58', fontSize: 12 }} />
            <YAxis tick={{ fill: '#8a6f58', fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="score" name="Avg domain score" radius={[6, 6, 0, 0]}>
              {(imdDomainData || []).map((_, i) => (
                <Cell key={i} fill={`url(#dom${i})`} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </section>
    </section>
  )
}

export default Q3Page
