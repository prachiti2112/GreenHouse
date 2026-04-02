import { useEffect, useMemo, useState } from 'react'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import { buildTimeSeriesBundle } from './lib/timeSeries'
import TopBar from './components/TopBar'
import ControlCenter from './components/ControlCenter'
import Q1Page from './components/pages/Q1Page'
import Q2Page from './components/pages/Q2Page'
import Q3Page from './components/pages/Q3Page'
import Q4Page from './components/pages/Q4Page'
import './App.css'

const EPC_FILE = '/data/sheffield_epc_2019_2025.csv'
const IMD_FILE = '/data/imd_2019.csv'

const toNum = (value) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
const districtCoords = {
  S1: { lat: 53.383, lng: -1.466 },
  S2: { lat: 53.362, lng: -1.451 },
  S3: { lat: 53.395, lng: -1.478 },
  S4: { lat: 53.401, lng: -1.436 },
  S5: { lat: 53.424, lng: -1.468 },
  S6: { lat: 53.406, lng: -1.505 },
  S7: { lat: 53.355, lng: -1.49 },
  S8: { lat: 53.337, lng: -1.466 },
  S9: { lat: 53.403, lng: -1.424 },
  S10: { lat: 53.383, lng: -1.524 },
  S11: { lat: 53.363, lng: -1.51 },
  S12: { lat: 53.343, lng: -1.425 },
  S13: { lat: 53.371, lng: -1.39 },
  S14: { lat: 53.336, lng: -1.431 },
  S17: { lat: 53.326, lng: -1.536 },
  S20: { lat: 53.343, lng: -1.342 },
  S35: { lat: 53.468, lng: -1.471 },
  S36: { lat: 53.504, lng: -1.578 },
}

function usePersistedState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Ignore storage errors on restricted environments.
    }
  }, [key, value])

  return [value, setValue]
}

function topNWithOther(rows, valueKey = 'value', topN = 5) {
  const top = rows.slice(0, topN)
  const rest = rows.slice(topN)
  if (!rest.length) return top
  const otherTotal = rest.reduce((sum, row) => sum + toNum(row[valueKey]), 0)
  return [...top, { name: 'Other', [valueKey]: otherTotal }]
}

function kMeans(points, k, maxIterations = 20) {
  if (!points.length) return { clusters: [], centroids: [] }
  const stride = Math.max(1, Math.floor(points.length / k))
  let centroids = Array.from({ length: k }, (_, i) => points[Math.min(i * stride, points.length - 1)])
  let assignments = new Array(points.length).fill(0)

  for (let iteration = 0; iteration < maxIterations; iteration += 1) {
    let changed = false
    assignments = points.map((point, index) => {
      let bestCluster = 0
      let bestDist = Number.POSITIVE_INFINITY
      centroids.forEach((centroid, cIdx) => {
        const dist = point.reduce((acc, value, dIdx) => acc + (value - centroid[dIdx]) ** 2, 0)
        if (dist < bestDist) {
          bestDist = dist
          bestCluster = cIdx
        }
      })
      if (assignments[index] !== bestCluster) changed = true
      return bestCluster
    })

    const nextCentroids = Array.from({ length: k }, () => Array(points[0].length).fill(0))
    const counts = new Array(k).fill(0)
    points.forEach((point, idx) => {
      const cid = assignments[idx]
      counts[cid] += 1
      point.forEach((value, dim) => {
        nextCentroids[cid][dim] += value
      })
    })
    centroids = nextCentroids.map((sumVec, cid) =>
      counts[cid] ? sumVec.map((value) => value / counts[cid]) : centroids[cid],
    )
    if (!changed) break
  }

  const clusters = Array.from({ length: k }, () => [])
  assignments.forEach((cid, idx) => clusters[cid].push(idx))
  return { clusters, centroids }
}

async function loadTable(path) {
  const response = await fetch(path)
  if (!response.ok) throw new Error(`Failed to load ${path}`)

  if (path.endsWith('.xlsx') || path.endsWith('.xls')) {
    const buffer = await response.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: 'array' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    return XLSX.utils.sheet_to_json(sheet, { defval: '' })
  }

  const parsed = Papa.parse(await response.text(), { header: true, skipEmptyLines: true })
  if (parsed.errors.length) throw new Error(parsed.errors[0].message)
  return parsed.data
}

function App() {
  const [activePage, setActivePage] = usePersistedState('gh_active_page', 'q1')
  const [epcRows, setEpcRows] = useState([])
  const [imdRows, setImdRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [budget, setBudget] = usePersistedState('gh_budget', 2.5)
  const [wInefficient, setWInefficient] = usePersistedState('gh_w_inefficient', 45)
  const [wCritical, setWCritical] = usePersistedState('gh_w_critical', 35)
  const [wInsulation, setWInsulation] = usePersistedState('gh_w_insulation', 20)
  const [clusterCount, setClusterCount] = usePersistedState('gh_cluster_count', 6)
  const [scenario, setScenario] = usePersistedState('gh_scenario', 'balanced')
  const COLORS = ['#9b5d2f', '#4a7a5e', '#3d5c78', '#b04030', '#b89030', '#6d5ba6', '#2c7a7b']

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [epcData, imdData] = await Promise.all([loadTable(EPC_FILE), loadTable(IMD_FILE)])
        if (!alive) return
        setEpcRows(epcData)
        setImdRows(imdData)
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : 'Unable to load data files')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const districtStats = useMemo(() => {
    const map = new Map()
    for (const row of epcRows) {
      const district = (row.POSTCODE_DISTRICT || 'Unknown').trim()
      const item = map.get(district) || {
        name: district,
        homes: 0,
        epcTotal: 0,
        inefficient: 0,
        critical: 0,
        poorInsulation: 0,
      }
      item.homes += 1
      item.epcTotal += toNum(row.EPC_NUMERIC)
      item.inefficient += toNum(row.IS_INEFFICIENT)
      item.critical += toNum(row.IS_CRITICAL)
      item.poorInsulation += toNum(row.POOR_INSULATION)
      map.set(district, item)
    }
    return Array.from(map.values())
      .map((item) => ({
        ...item,
        avgEpc: Number((item.epcTotal / (item.homes || 1)).toFixed(1)),
        inefficientRate: Number(((item.inefficient / (item.homes || 1)) * 100).toFixed(1)),
        criticalRate: Number(((item.critical / (item.homes || 1)) * 100).toFixed(1)),
        poorInsulationRate: Number(((item.poorInsulation / (item.homes || 1)) * 100).toFixed(1)),
      }))
      .sort((a, b) => b.homes - a.homes)
  }, [epcRows])

  const archetypes = useMemo(() => {
    const sampled = epcRows.slice(0, 30000)
    const points = sampled.map((row) => [
      clamp(toNum(row.EPC_NUMERIC) / 100, 0, 1),
      clamp(toNum(row.IMPROVEMENT_GAP) / 30, 0, 1),
      clamp(toNum(row.POOR_INSULATION), 0, 1),
      clamp(toNum(row.NON_GAS_HEATING), 0, 1),
      clamp(toNum(row.IS_OLD_HOME), 0, 1),
    ])
    const { clusters } = kMeans(points, clusterCount)
    const total = sampled.length || 1
    const summary = clusters
      .map((clusterIndexes, idx) => {
        const rows = clusterIndexes.map((i) => sampled[i])
        const homes = rows.length
        const avgEpc =
          rows.reduce((sum, row) => sum + toNum(row.EPC_NUMERIC), 0) / (homes || 1)
        const insulationGap =
          (rows.reduce((sum, row) => sum + toNum(row.POOR_INSULATION), 0) / (homes || 1)) * 100
        const heatingGap =
          (rows.reduce((sum, row) => sum + toNum(row.NON_GAS_HEATING), 0) / (homes || 1)) * 100
        const oldHomes =
          (rows.reduce((sum, row) => sum + toNum(row.IS_OLD_HOME), 0) / (homes || 1)) * 100
        return {
          name: `Cluster ${idx + 1}`,
          homes,
          share: Number(((homes / total) * 100).toFixed(1)),
          avgEpc: Number(avgEpc.toFixed(1)),
          insulationGap: Number(insulationGap.toFixed(1)),
          heatingGap: Number(heatingGap.toFixed(1)),
          oldHomes: Number(oldHomes.toFixed(1)),
        }
      })
      .filter((item) => item.homes > 0)
      .sort((a, b) => b.share - a.share)
    return summary
  }, [epcRows, clusterCount])

  const sheffieldImd = useMemo(
    () =>
      imdRows.filter(
        (row) =>
          (row['Local Authority District name (2019)'] || '').toLowerCase().trim() === 'sheffield',
      ),
    [imdRows],
  )

  const topImdLsoas = useMemo(
    () =>
      sheffieldImd
        .map((row) => ({
          name: row['LSOA name (2011)'],
          score: toNum(row['Index of Multiple Deprivation (IMD) Score']),
          rank: toNum(
            row['Index of Multiple Deprivation (IMD) Rank (where 1 is most deprived)'],
          ),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 10),
    [sheffieldImd],
  )

  const weights = useMemo(() => {
    const total = wInefficient + wCritical + wInsulation || 1
    return {
      inefficient: (wInefficient / total) * 100,
      critical: (wCritical / total) * 100,
      insulation: (wInsulation / total) * 100,
    }
  }, [wInefficient, wCritical, wInsulation])

  const priorityAreas = useMemo(
    () =>
      districtStats
        .map((area) => ({
          ...area,
          needScore: Number(
            (
              area.inefficientRate * (weights.inefficient / 100) +
              area.criticalRate * (weights.critical / 100) +
              area.poorInsulationRate * (weights.insulation / 100)
            ).toFixed(1),
          ),
        }))
        .sort((a, b) => b.needScore - a.needScore),
    [districtStats, weights],
  )

  const top3 = priorityAreas.slice(0, 3)
  const homesUpgraded = Math.round((budget * 1_000_000) / 14_000)
  const averageNeed = Number(
    (priorityAreas.reduce((acc, row) => acc + row.needScore, 0) / (priorityAreas.length || 1)).toFixed(1),
  )
  const scenarioFactor = scenario === 'accelerated' ? 1.3 : scenario === 'conservative' ? 0.75 : 1
  const forecast = useMemo(() => {
    const years = [2026, 2027, 2028, 2029, 2030]
    let currentNeed = averageNeed
    let cumulativeHomes = 0
    return years.map((year, idx) => {
      const annualUpgrades = Math.round((homesUpgraded * scenarioFactor * (1 + idx * 0.05)) / 5)
      cumulativeHomes += annualUpgrades
      const reduction = (annualUpgrades / Math.max(epcRows.length, 1)) * 100 * 2.2
      currentNeed = Math.max(0, Number((currentNeed - reduction).toFixed(1)))
      return {
        year,
        annualUpgrades,
        cumulativeHomes,
        predictedNeed: currentNeed,
      }
    })
  }, [averageNeed, epcRows.length, homesUpgraded, scenarioFactor])

  const topAreasForChart = priorityAreas.slice(0, 10).map((x) => ({
    name: x.name,
    need: x.needScore,
    inefficient: x.inefficientRate,
    avgEpc: x.avgEpc,
    critical: x.criticalRate,
    insulation: x.poorInsulationRate,
  }))

  const radarData = [
    { metric: 'Inefficient', value: weights.inefficient },
    { metric: 'Critical', value: weights.critical },
    { metric: 'Insulation', value: weights.insulation },
  ]

  const pieArchetypes = archetypes.slice(0, 6).map((a) => ({ name: a.name, value: a.share }))

  const epcBandData = useMemo(() => {
    const order = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
    const counts = order.reduce((acc, band) => ({ ...acc, [band]: 0 }), {})
    epcRows.forEach((row) => {
      const band = (row.CURRENT_ENERGY_RATING || '').trim().toUpperCase()
      if (counts[band] !== undefined) counts[band] += 1
    })
    const total = epcRows.length || 1
    return order.map((band) => ({
      band,
      share: Number(((counts[band] / total) * 100).toFixed(1)),
    }))
  }, [epcRows])

  const propertyTypeData = useMemo(() => {
    const map = new Map()
    epcRows.forEach((row) => {
      const key = row.PROPERTY_TYPE || 'Unknown'
      map.set(key, (map.get(key) || 0) + 1)
    })
    return Array.from(map.entries())
      .map(([name, homes]) => ({ name, homes }))
      .sort((a, b) => b.homes - a.homes)
      .slice(0, 8)
  }, [epcRows])

  const builtFormData = useMemo(() => {
    const map = new Map()
    epcRows.forEach((row) => {
      const key = row.BUILT_FORM || 'Unknown'
      map.set(key, (map.get(key) || 0) + 1)
    })
    return Array.from(map.entries())
      .map(([name, homes]) => ({ name, homes }))
      .sort((a, b) => b.homes - a.homes)
      .slice(0, 8)
  }, [epcRows])

  const tenureData = useMemo(() => {
    const map = new Map()
    epcRows.forEach((row) => {
      const key = row.TENURE || 'Unknown'
      map.set(key, (map.get(key) || 0) + 1)
    })
    const cleaned = Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .map((row) => ({
        ...row,
        name: row.name.toLowerCase().includes('not defined')
          ? 'Unknown / New dwelling'
          : row.name
              .replace('Owner-occupied', 'Owner occupied')
              .replace('Rented (private)', 'Private rented')
              .replace('Rented (social)', 'Social rented')
              .trim(),
      }))
      .filter((row) => row.name !== 'Unknown / New dwelling')
    return topNWithOther(cleaned, 'value', 4)
  }, [epcRows])

  const ageBandData = useMemo(() => {
    const map = new Map()
    epcRows.forEach((row) => {
      const key = row.AGE_BAND || row.CONSTRUCTION_AGE_BAND || 'Unknown'
      map.set(key, (map.get(key) || 0) + 1)
    })
    return Array.from(map.entries())
      .map(([name, homes]) => ({ name, homes }))
      .sort((a, b) => b.homes - a.homes)
      .slice(0, 6)
  }, [epcRows])

  const fuelMixData = useMemo(() => {
    const map = new Map()
    epcRows.forEach((row) => {
      const key = row.MAIN_FUEL || 'Unknown'
      map.set(key, (map.get(key) || 0) + 1)
    })
    const cleaned = Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .map((row) => ({
        ...row,
        name: row.name
          .replace('mains gas (not community)', 'Mains gas')
          .replace('electricity (not community)', 'Electricity')
          .replace('mains gas (community)', 'Community gas')
          .replace('electricity, unknown tariff', 'Elec unknown tariff')
          .replace('To be used only when there is no heating/hot-water system or data is from a community network', 'No system / network'),
      }))
    return topNWithOther(cleaned, 'value', 5)
  }, [epcRows])

  const improvementGapBins = useMemo(() => {
    const bins = [
      { label: '0-3', min: 0, max: 3, count: 0 },
      { label: '4-7', min: 4, max: 7, count: 0 },
      { label: '8-11', min: 8, max: 11, count: 0 },
      { label: '12-15', min: 12, max: 15, count: 0 },
      { label: '16+', min: 16, max: 999, count: 0 },
    ]
    epcRows.forEach((row) => {
      const gap = toNum(row.IMPROVEMENT_GAP)
      const bin = bins.find((x) => gap >= x.min && gap <= x.max)
      if (bin) bin.count += 1
    })
    return bins.map((x) => ({ gap: x.label, homes: x.count }))
  }, [epcRows])

  const districtCostModel = useMemo(
    () =>
      priorityAreas.slice(0, 12).map((row) => ({
        name: row.name,
        heatCostProxy: Number((700 + row.needScore * 7 + row.criticalRate * 3).toFixed(0)),
        efficiencyGapProxy: Number((row.poorInsulationRate * 0.18 + row.criticalRate * 0.08).toFixed(1)),
        lowRatedProxy: Number((row.inefficientRate * 0.9).toFixed(1)),
      })),
    [priorityAreas],
  )

  const imdRankScore = topImdLsoas
    .slice(0, 8)
    .map((x) => ({ name: x.name, score: x.score, rank: x.rank || 1 }))

  const tierCounts = useMemo(() => {
    const counts = { critical: 0, high: 0, medium: 0, lower: 0 }
    priorityAreas.forEach((row) => {
      if (row.needScore >= 60) counts.critical += 1
      else if (row.needScore >= 45) counts.high += 1
      else if (row.needScore >= 30) counts.medium += 1
      else counts.lower += 1
    })
    return [
      { tier: 'Critical', areas: counts.critical },
      { tier: 'High', areas: counts.high },
      { tier: 'Medium', areas: counts.medium },
      { tier: 'Lower', areas: counts.lower },
    ]
  }, [priorityAreas])

  const imdDomainData = useMemo(() => {
    const avg = (key) =>
      Number(
        (
          sheffieldImd.reduce((sum, row) => sum + toNum(row[key]), 0) /
          Math.max(1, sheffieldImd.length)
        ).toFixed(2),
      )
    return [
      { domain: 'Income', score: avg('Income Score (rate)') * 100 },
      { domain: 'Employment', score: avg('Employment Score (rate)') * 100 },
      { domain: 'Education', score: avg('Education, Skills and Training Score') },
      { domain: 'Health', score: avg('Health Deprivation and Disability Score') },
      { domain: 'Crime', score: avg('Crime Score') },
      { domain: 'Living Env', score: avg('Living Environment Score') },
    ]
  }, [sheffieldImd])

  const scenarioProjection = useMemo(() => {
    const factors = [
      { name: 'Baseline', factor: 0.7 },
      { name: 'Insulation Only', factor: 0.95 },
      { name: 'Boiler / Heat Pump', factor: 1.08 },
      { name: 'Full Retrofit', factor: 1.28 },
    ]
    return factors.map((item) => ({
      scenario: item.name,
      predictedNeed2030: Number(
        Math.max(0, averageNeed - (homesUpgraded * item.factor * 5) / Math.max(epcRows.length, 1)).toFixed(1),
      ),
      upgradedHomes2030: Math.round(homesUpgraded * item.factor),
    }))
  }, [averageNeed, epcRows.length, homesUpgraded])

  const mappedPriorityAreas = useMemo(
    () =>
      priorityAreas
        .filter((row) => districtCoords[row.name])
        .map((row) => ({
          ...row,
          ...districtCoords[row.name],
        })),
    [priorityAreas],
  )

  const timeSeriesBundle = useMemo(() => buildTimeSeriesBundle(epcRows, districtCoords), [epcRows])

  if (loading)
    return (
      <main className="app-shell">
        <section className="panel loading-state">Loading dashboard datasets...</section>
      </main>
    )
  if (error)
    return (
      <main className="app-shell">
        <section className="panel error-state">Error: {error}</section>
      </main>
    )

  return (
    <main className="app-shell">
      <TopBar activePage={activePage} setActivePage={setActivePage} />
      <ControlCenter
        clusterCount={clusterCount}
        setClusterCount={setClusterCount}
        wInefficient={wInefficient}
        setWInefficient={setWInefficient}
        wCritical={wCritical}
        setWCritical={setWCritical}
        wInsulation={wInsulation}
        setWInsulation={setWInsulation}
        budget={budget}
        setBudget={setBudget}
        scenario={scenario}
        setScenario={setScenario}
        toNum={toNum}
      />

      {activePage === 'q1' && (
        <Q1Page
          epcRows={epcRows}
          archetypes={archetypes}
          pieArchetypes={pieArchetypes}
          colors={COLORS}
          epcBandData={epcBandData}
          tenureData={tenureData}
          ageBandData={ageBandData}
          propertyTypeData={propertyTypeData}
          builtFormData={builtFormData}
          fuelMixData={fuelMixData}
          improvementGapBins={improvementGapBins}
        />
      )}

      {activePage === 'q2' && (
        <Q2Page
          weights={weights}
          priorityAreas={priorityAreas}
          topAreasForChart={topAreasForChart}
          colors={COLORS}
          districtCostModel={districtCostModel}
          mappedPriorityAreas={mappedPriorityAreas}
        />
      )}

      {activePage === 'q3' && (
        <Q3Page
          sheffieldImd={sheffieldImd}
          top3={top3}
          averageNeed={averageNeed}
          topImdLsoas={topImdLsoas}
          radarData={radarData}
          imdRankScore={imdRankScore}
          tierCounts={tierCounts}
          imdDomainData={imdDomainData}
        />
      )}

      {activePage === 'q4' && (
        <Q4Page
          homesUpgraded={homesUpgraded}
          top3={top3}
          forecast={forecast}
          scenarioProjection={scenarioProjection}
          timeSeriesAll={timeSeriesBundle.all}
          timeSeriesByDistrict={timeSeriesBundle.byDistrict}
          districts={timeSeriesBundle.districtNames}
        />
      )}
    </main>
  )
}

export default App
