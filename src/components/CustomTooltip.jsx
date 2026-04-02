const formatValue = (value) => (typeof value === 'number' ? value.toLocaleString() : value)

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-title">{label || 'Details'}</p>
      {payload.map((entry) => (
        <div className="chart-tooltip-row" key={`${entry.name}-${entry.dataKey}`}>
          <span className="dot" style={{ background: entry.color }} />
          <span>{entry.name}</span>
          <strong>{formatValue(entry.value)}</strong>
        </div>
      ))}
    </div>
  )
}

export default CustomTooltip
