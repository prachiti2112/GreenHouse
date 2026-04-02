function ControlCenter({
  clusterCount,
  setClusterCount,
  wInefficient,
  setWInefficient,
  wCritical,
  setWCritical,
  wInsulation,
  setWInsulation,
  budget,
  setBudget,
  scenario,
  setScenario,
  toNum,
}) {
  const reset = () => {
    setClusterCount(6)
    setWInefficient(45)
    setWCritical(35)
    setWInsulation(20)
    setBudget(2.5)
    setScenario('balanced')
  }

  const totalW = wInefficient + wCritical + wInsulation || 1
  const pctIneff = ((wInefficient / totalW) * 100).toFixed(1)
  const pctCrit = ((wCritical / totalW) * 100).toFixed(1)
  const pctInsul = ((wInsulation / totalW) * 100).toFixed(1)

  return (
    <section className="control-center">
      <div className="cc-head">
        <div>
          <p className="cc-kicker">Control Center</p>
          <h2 className="cc-title">Model + Scenario Controls</h2>
        </div>
        <button className="cc-reset" onClick={reset} type="button">
          Reset
        </button>
      </div>

      <div className="cc-grid">
        <div className="cc-card">
          <h3>Archetype clustering</h3>
          <label>Clusters (k): {clusterCount}</label>
          <input
            type="range"
            min="5"
            max="10"
            step="1"
            value={clusterCount}
            onChange={(e) => setClusterCount(toNum(e.target.value))}
          />
        </div>

        <div className="cc-card">
          <h3>Need score weights</h3>
          <p className="cc-weight-summary">
            Sliders (0–100): <strong>{wInefficient}</strong> / <strong>{wCritical}</strong> /{' '}
            <strong>{wInsulation}</strong>
            <span className="cc-weight-sep">→</span>
            Model share: <strong>{pctIneff}%</strong> · <strong>{pctCrit}%</strong> ·{' '}
            <strong>{pctInsul}%</strong>
          </p>
          <div className="cc-weight-row">
            <div className="cc-weight-label">
              <span>Inefficient homes</span>
              <span className="cc-weight-nums">
                <span className="cc-raw">{wInefficient}</span>
                <span className="cc-norm">{pctIneff}%</span>
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={wInefficient}
              onChange={(e) => setWInefficient(toNum(e.target.value))}
            />
          </div>
          <div className="cc-weight-row">
            <div className="cc-weight-label">
              <span>Critical homes</span>
              <span className="cc-weight-nums">
                <span className="cc-raw">{wCritical}</span>
                <span className="cc-norm">{pctCrit}%</span>
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={wCritical}
              onChange={(e) => setWCritical(toNum(e.target.value))}
            />
          </div>
          <div className="cc-weight-row">
            <div className="cc-weight-label">
              <span>Insulation risk</span>
              <span className="cc-weight-nums">
                <span className="cc-raw">{wInsulation}</span>
                <span className="cc-norm">{pctInsul}%</span>
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={wInsulation}
              onChange={(e) => setWInsulation(toNum(e.target.value))}
            />
          </div>
        </div>

        <div className="cc-card">
          <h3>2030 forecast settings</h3>
          <label>Budget: GBP {budget.toFixed(1)}m</label>
          <input
            type="range"
            min="0.5"
            max="10"
            step="0.1"
            value={budget}
            onChange={(e) => setBudget(toNum(e.target.value))}
          />
          <label>Scenario</label>
          <select value={scenario} onChange={(e) => setScenario(e.target.value)}>
            <option value="conservative">Conservative</option>
            <option value="balanced">Balanced</option>
            <option value="accelerated">Accelerated</option>
          </select>
        </div>
      </div>
    </section>
  )
}

export default ControlCenter
