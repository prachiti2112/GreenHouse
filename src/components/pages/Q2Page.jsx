import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useMemo, useState } from 'react'
import CustomTooltip from '../CustomTooltip'
import NeedMap from '../maps/NeedMap'

const PALETTE = ['#1a6b47','#2563eb','#b45309','#9f1239','#4338ca','#0e7490','#7c3aed']
const LIGHT   = ['#4ade80','#60a5fa','#fbbf24','#fb7185','#a78bfa','#2dd4bf','#c4b5fd']

function Q2Page({
  weights,
  priorityAreas,
  topAreasForChart,
  colors,
  districtCostModel,
  mappedPriorityAreas,
}) {
  const [mapMetric, setMapMetric] = useState('need')
  const [basemap, setBasemap] = useState('osm')

  const topHotspots = useMemo(() => {
    const accessor = (row) => {
      if (mapMetric === 'inefficient') return row.inefficientRate
      if (mapMetric === 'critical') return row.criticalRate
      if (mapMetric === 'insulation') return row.poorInsulationRate
      return row.needScore
    }
    return [...mappedPriorityAreas]
      .sort((a, b) => accessor(b) - accessor(a))
      .slice(0, 6)
      .map((row) => ({ name: row.name, value: accessor(row) }))
  }, [mappedPriorityAreas, mapMetric])

  return (
    <section className="page">
      <div className="intro panel soft">
        <h2>Which areas show the greatest need for upgrades?</h2>
        <p>
          Postcode-district ranking based on inefficient homes, critical homes, and poor insulation
          indicators. Weights adjust in the Control Center.
        </p>
      </div>

      <section className="panel" style={{ background: 'linear-gradient(135deg,#fffdf8,#f0f9ff)' }}>
        <p style={{ margin: 0, color: '#6d5949' }}>
          Current weights: inefficient <strong>{weights.inefficient.toFixed(0)}%</strong>, critical{' '}
          <strong>{weights.critical.toFixed(0)}%</strong>, insulation{' '}
          <strong>{weights.insulation.toFixed(0)}%</strong>
        </p>
      </section>

      {/* Priority table */}
      <section className="panel">
        <h3>Priority district ranking</h3>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Area</th>
              <th>Homes</th>
              <th>Avg EPC</th>
              <th>Inefficient %</th>
              <th>Need Score</th>
            </tr>
          </thead>
          <tbody>
            {priorityAreas.slice(0, 12).map((row, i) => (
              <tr key={row.name}>
                <td style={{ color: i < 3 ? '#e85c3a' : '#8a6f58', fontWeight: i < 3 ? 700 : 400 }}>{i + 1}</td>
                <td style={{ fontWeight: 600 }}>{row.name}</td>
                <td>{row.homes.toLocaleString()}</td>
                <td>{row.avgEpc}</td>
                <td>{row.inefficientRate}%</td>
                <td>
                  <span className="pill" style={{
                    background: row.needScore >= 60 ? '#fee2e2' : row.needScore >= 45 ? '#fef3c7' : '#f0fdf4',
                    borderColor: row.needScore >= 60 ? '#fca5a5' : row.needScore >= 45 ? '#fde68a' : '#86efac',
                    color: row.needScore >= 60 ? '#991b1b' : row.needScore >= 45 ? '#92400e' : '#166534',
                  }}>
                    {row.needScore}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Need score bar chart */}
      <section className="panel chart-card">
        <h3>Top area need scores</h3>
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={topAreasForChart} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="needGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fb7185" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#881337" stopOpacity={0.5} />
              </linearGradient>
              <linearGradient id="ineffGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4ade80" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#14532d" stopOpacity={0.5} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
            <XAxis dataKey="name" tick={{ fill: '#8a6f58', fontSize: 12 }} />
            <YAxis tick={{ fill: '#8a6f58', fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
            <Bar dataKey="need" name="Need score" fill="url(#needGrad)" radius={[6, 6, 0, 0]} />
            <Bar dataKey="inefficient" name="Inefficient %" fill="url(#ineffGrad)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>

      {/* Two charts */}
      <section className="grid2">
        <article className="panel chart-card">
          <h3>Need vs Avg EPC trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={topAreasForChart} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
              <XAxis dataKey="name" tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <YAxis yAxisId="left" tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
              <Line yAxisId="left" type="monotone" dataKey="need" name="Need score" stroke="#fb7185" strokeWidth={3} dot={{ r: 4, fill: '#fb7185', strokeWidth: 0 }} />
              <Line yAxisId="right" type="monotone" dataKey="avgEpc" name="Avg EPC" stroke="#60a5fa" strokeWidth={3} dot={{ r: 4, fill: '#60a5fa', strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </article>

        <article className="panel chart-card">
          <h3>Risk components by area</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={topAreasForChart} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="critGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f87171" stopOpacity={0.85} />
                  <stop offset="100%" stopColor="#7f1d1d" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="insuGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4ade80" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#14532d" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
              <XAxis dataKey="name" hide />
              <YAxis tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
              <Area type="monotone" dataKey="critical" name="Critical %" stroke="#f87171" fill="url(#critGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="insulation" name="Insulation %" stroke="#4ade80" fill="url(#insuGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </article>
      </section>

      {/* Cost proxy charts */}
      <section className="grid2">
        <article className="panel chart-card">
          <h3>Heating cost vs efficiency gap proxy</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={districtCostModel} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="heatGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#713f12" stopOpacity={0.5} />
                </linearGradient>
                <linearGradient id="effGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fb7185" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#881337" stopOpacity={0.4} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
              <XAxis dataKey="name" hide />
              <YAxis yAxisId="left" tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
              <Bar yAxisId="left" dataKey="heatCostProxy" name="Heat cost proxy" fill="url(#heatGrad)" radius={[6, 6, 0, 0]} />
              <Bar yAxisId="right" dataKey="efficiencyGapProxy" name="Efficiency gap" fill="url(#effGrad)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="panel chart-card">
          <h3>Low-rated homes proxy by district</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={districtCostModel} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="lowRateGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#3b0764" stopOpacity={0.5} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
              <XAxis dataKey="name" tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <YAxis tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="lowRatedProxy" name="Low-rated %" fill="url(#lowRateGrad)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>
      </section>

      {/* Map */}
      <section className="panel chart-card">
        <h3>Spatial explorer (Sheffield districts)</h3>
        <div className="map-toolbar">
          <div>
            <label>Map metric</label>
            <select value={mapMetric} onChange={(e) => setMapMetric(e.target.value)}>
              <option value="need">Need score</option>
              <option value="inefficient">Inefficient homes %</option>
              <option value="critical">Critical homes %</option>
              <option value="insulation">Insulation risk %</option>
            </select>
          </div>
          <div>
            <label>Basemap style</label>
            <select value={basemap} onChange={(e) => setBasemap(e.target.value)}>
              <option value="osm">Street</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
          <div className="map-legend">
            <span className="lg low">Low</span>
            <span className="lg mid">Mid</span>
            <span className="lg high">High</span>
            <span className="lg crit">Critical</span>
          </div>
        </div>
        <div className="grid2">
          <NeedMap rows={mappedPriorityAreas} metric={mapMetric} basemap={basemap} />
          <div className="panel hotspot-panel">
            <h4>Top hotspots</h4>
            <div className="stack">
              {topHotspots.map((row, i) => (
                <div className="row" key={row.name} style={{ borderLeft: `3px solid ${PALETTE[i % PALETTE.length]}` }}>
                  <span style={{ fontWeight: 600 }}>{row.name}</span>
                  <span className="pill">{row.value.toFixed(1)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </section>
  )
}

export default Q2Page
