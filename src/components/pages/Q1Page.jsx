import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import CustomTooltip from '../CustomTooltip'

const shortLegend = (value) => (value.length > 18 ? `${value.slice(0, 18)}…` : value)

/* Vivid gradient palette for bands */
const BAND_COLORS = {
  A: ['#064e3b', '#34d399'],
  B: ['#14532d', '#86efac'],
  C: ['#713f12', '#fde68a'],
  D: ['#7c2d12', '#fdba74'],
  E: ['#7f1d1d', '#fca5a5'],
  F: ['#581c87', '#d8b4fe'],
  G: ['#1e1b4b', '#a5b4fc'],
}

const PALETTE = ['#1a6b47','#2563eb','#b45309','#9f1239','#4338ca','#0e7490','#7c3aed']
const LIGHT    = ['#4ade80','#60a5fa','#fbbf24','#fb7185','#a78bfa','#2dd4bf','#c4b5fd']

function GradDefs() {
  return (
    <defs>
      {Object.entries(BAND_COLORS).map(([band, [dark, light]]) => (
        <linearGradient key={band} id={`band${band}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={light} stopOpacity={0.9} />
          <stop offset="100%" stopColor={dark} stopOpacity={0.25} />
        </linearGradient>
      ))}
      {PALETTE.map((dark, i) => (
        <linearGradient key={i} id={`p${i}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={LIGHT[i]} stopOpacity={0.9} />
          <stop offset="100%" stopColor={dark} stopOpacity={0.4} />
        </linearGradient>
      ))}
    </defs>
  )
}

function Q1Page({
  epcRows,
  archetypes,
  pieArchetypes,
  colors,
  epcBandData,
  tenureData,
  ageBandData,
  propertyTypeData,
  builtFormData,
  fuelMixData,
  improvementGapBins,
}) {
  return (
    <section className="page">
      <div className="intro panel soft">
        <h2>How can EPC data identify housing archetypes in Sheffield?</h2>
        <p>
          K-means clustering (k=5–10) on EPC features reveals statistically distinct house
          archetypes and retrofit signatures. Dataset: {epcRows.length.toLocaleString()} Sheffield EPC records (2019–2025).
        </p>
      </div>

      <section className="kpis">
        <article className="panel kpi-card" style={{ borderTop: '3px solid #4ade80' }}>
          <p>Total EPC records</p>
          <strong>{epcRows.length.toLocaleString()}</strong>
        </article>
        <article className="panel kpi-card" style={{ borderTop: '3px solid #60a5fa' }}>
          <p>Detected archetypes</p>
          <strong>{archetypes.length}</strong>
        </article>
        <article className="panel kpi-card" style={{ borderTop: '3px solid #fbbf24' }}>
          <p>Largest archetype share</p>
          <strong>{archetypes[0]?.share || 0}%</strong>
        </article>
        <article className="panel kpi-card" style={{ borderTop: '3px solid #fb7185' }}>
          <p>Inefficient homes (E–G)</p>
          <strong>{epcBandData.filter(b => ['E','F','G'].includes(b.band)).reduce((s,b) => s + b.share, 0).toFixed(1)}%</strong>
        </article>
      </section>

      {/* Archetype cluster cards */}
      <section className="grid2">
        {archetypes.map((item, i) => (
          <article className="panel archetype" key={item.name} style={{ borderLeft: `4px solid ${PALETTE[i % PALETTE.length]}` }}>
            <h3 style={{ color: PALETTE[i % PALETTE.length] }}>{item.name}</h3>
            <p>{item.share}% of stock · {item.homes.toLocaleString()} homes</p>
            <div className="meter">
              <span style={{ width: `${item.share}%`, background: `linear-gradient(90deg, ${PALETTE[i % PALETTE.length]}, ${LIGHT[i % LIGHT.length]})` }} />
            </div>
            <p>Avg EPC {item.avgEpc} · Insulation gap {item.insulationGap}% · Non-gas {item.heatingGap}% · Old homes {item.oldHomes}%</p>
          </article>
        ))}
      </section>

      {/* EPC Band donut + archetype donut */}
      <section className="grid2">
        <article className="panel chart-card">
          <h3>EPC band distribution</h3>
          <p style={{ margin: '0 0 0.4rem', fontSize: '0.78rem', color: '#9a7f63' }}>
            Share of each energy rating across Sheffield stock
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <defs>
                {Object.entries(BAND_COLORS).map(([band, [dark, light]]) => (
                  <linearGradient key={band} id={`pie${band}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={light} />
                    <stop offset="100%" stopColor={dark} />
                  </linearGradient>
                ))}
              </defs>
              <Pie
                data={epcBandData}
                dataKey="share"
                nameKey="band"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={110}
                paddingAngle={2}
                label={({ band, share }) => `${band} ${share}%`}
              >
                {epcBandData.map((entry) => (
                  <Cell key={entry.band} fill={`url(#pie${entry.band})`} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
        </article>

        <article className="panel chart-card">
          <h3>Archetype share (donut)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <defs>
                {pieArchetypes.map((_, i) => (
                  <linearGradient key={i} id={`arch${i}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={LIGHT[i % LIGHT.length]} />
                    <stop offset="100%" stopColor={PALETTE[i % PALETTE.length]} />
                  </linearGradient>
                ))}
              </defs>
              <Pie
                data={pieArchetypes}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={110}
                paddingAngle={2}
                label={({ name, value }) => `${name} ${value}%`}
              >
                {pieArchetypes.map((_, i) => (
                  <Cell key={i} fill={`url(#arch${i})`} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
        </article>
      </section>

      {/* Improvement gap + Tenure */}
      <section className="grid2">
        <article className="panel chart-card">
          <h3>Improvement gap distribution</h3>
          <p style={{ margin: '0 0 0.4rem', fontSize: '0.78rem', color: '#9a7f63' }}>
            SAP points between current and potential rating
          </p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={improvementGapBins}>
              <defs>
                <linearGradient id="gapGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#3b0764" stopOpacity={0.5} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
              <XAxis dataKey="gap" tick={{ fill: '#8a6f58', fontSize: 12 }} />
              <YAxis tick={{ fill: '#8a6f58', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="homes" name="Homes" fill="url(#gapGrad)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="panel chart-card">
          <h3>Tenure breakdown</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <defs>
                {tenureData.map((_, i) => (
                  <linearGradient key={i} id={`ten${i}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={LIGHT[i % LIGHT.length]} />
                    <stop offset="100%" stopColor={PALETTE[i % PALETTE.length]} />
                  </linearGradient>
                ))}
              </defs>
              <Pie
                data={tenureData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={110}
                paddingAngle={2}
                label={({ name, value }) => `${shortLegend(name)}`}
              >
                {tenureData.map((_, i) => (
                  <Cell key={i} fill={`url(#ten${i})`} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => v.toLocaleString()} />
            </PieChart>
          </ResponsiveContainer>
        </article>
      </section>

      {/* Property type + Built form */}
      <section className="grid2">
        <article className="panel chart-card">
          <h3>Property type</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={propertyTypeData} layout="vertical">
              <defs>
                <linearGradient id="propGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#134e4a" stopOpacity={0.7} />
                  <stop offset="100%" stopColor="#2dd4bf" stopOpacity={0.95} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
              <XAxis type="number" tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <YAxis dataKey="name" type="category" width={120} tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="homes" name="Homes" fill="url(#propGrad)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="panel chart-card">
          <h3>Built form</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={builtFormData} layout="vertical">
              <defs>
                <linearGradient id="builtGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#1e3a5f" stopOpacity={0.7} />
                  <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.95} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
              <XAxis type="number" tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <YAxis dataKey="name" type="category" width={120} tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="homes" name="Homes" fill="url(#builtGrad)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>
      </section>

      {/* Age band + Fuel mix */}
      <section className="grid2">
        <article className="panel chart-card">
          <h3>Construction age band</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={ageBandData}>
              <defs>
                <linearGradient id="ageGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#92400e" stopOpacity={0.5} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d6" strokeOpacity={0.6} />
              <XAxis dataKey="name" tick={{ fill: '#8a6f58', fontSize: 10 }} />
              <YAxis tick={{ fill: '#8a6f58', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="homes" name="Homes" fill="url(#ageGrad)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="panel chart-card">
          <h3>Main fuel mix</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <defs>
                {fuelMixData.map((_, i) => (
                  <linearGradient key={i} id={`fuel${i}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={LIGHT[i % LIGHT.length]} />
                    <stop offset="100%" stopColor={PALETTE[i % PALETTE.length]} />
                  </linearGradient>
                ))}
              </defs>
              <Pie
                data={fuelMixData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={110}
                paddingAngle={2}
                label={({ name }) => shortLegend(name)}
              >
                {fuelMixData.map((_, i) => (
                  <Cell key={i} fill={`url(#fuel${i})`} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => v.toLocaleString()} />
            </PieChart>
          </ResponsiveContainer>
        </article>
      </section>
    </section>
  )
}

export default Q1Page
