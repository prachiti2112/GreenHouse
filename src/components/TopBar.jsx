function TopBar({ activePage, setActivePage }) {
  return (
    <header className="topbar">
      <div>
        <p className="kicker">YHODA Hackathon 2026</p>
        <h1>Sheffield Greener Houses</h1>
      </div>
      <nav className="tabs">
        <button className={activePage === 'q1' ? 'tab on' : 'tab'} onClick={() => setActivePage('q1')}>
          Q1 Archetypes
        </button>
        <button className={activePage === 'q2' ? 'tab on' : 'tab'} onClick={() => setActivePage('q2')}>
          Q2 Energy Need
        </button>
        <button className={activePage === 'q3' ? 'tab on' : 'tab'} onClick={() => setActivePage('q3')}>
          Q3 Priority
        </button>
        <button className={activePage === 'q4' ? 'tab on' : 'tab'} onClick={() => setActivePage('q4')}>
          Q4 Strategy
        </button>
      </nav>
    </header>
  )
}

export default TopBar
