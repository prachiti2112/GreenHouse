import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip as MapTooltip } from 'react-leaflet'

function getColor(value) {
  if (value >= 60) return '#b04030'
  if (value >= 45) return '#c08040'
  if (value >= 30) return '#b89030'
  return '#4a7a5e'
}

function getMetricValue(row, metric) {
  if (metric === 'inefficient') return row.inefficientRate
  if (metric === 'critical') return row.criticalRate
  if (metric === 'insulation') return row.poorInsulationRate
  return row.needScore
}

function getTileUrl(basemap) {
  if (basemap === 'dark') return 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
  if (basemap === 'light') return 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
  return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
}

function NeedMap({ rows, metric = 'need', basemap = 'osm' }) {
  return (
    <div className="map-wrap">
      <MapContainer center={[53.38, -1.47]} zoom={10} scrollWheelZoom className="leaflet-map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={getTileUrl(basemap)}
        />
        {rows.map((row) => (
          <CircleMarker
            key={row.name}
            center={[row.lat, row.lng]}
            radius={Math.max(6, Math.min(16, getMetricValue(row, metric) / 4))}
            pathOptions={{
              color: '#ffffff',
              weight: 1.5,
              fillColor: getColor(getMetricValue(row, metric)),
              fillOpacity: 0.75,
            }}
          >
            <MapTooltip direction="top" offset={[0, -6]} opacity={0.9} sticky>
              {row.name}: {getMetricValue(row, metric).toFixed(1)}
            </MapTooltip>
            <Popup>
              <strong>{row.name}</strong>
              <br />
              Need score: {row.needScore}
              <br />
              Avg EPC: {row.avgEpc}
              <br />
              Inefficient: {row.inefficientRate}%
              <br />
              Critical: {row.criticalRate}%
              <br />
              Insulation: {row.poorInsulationRate}%
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}

export default NeedMap
