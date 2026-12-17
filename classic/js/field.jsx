// field.jsx = the rice field (Palayan.exe). plow plots with a timing game to earn coins,
// then plant seedlings that grow in real time (3 hours, faster when it rains).

const HITS_PER_PLOT = 6
const PLOW_SECONDS = 20

function plotPicture(plot) {
  if (plot.state !== "planted") return null
  if (plot.growth >= 1) return "images/game/rice-ready.png"
  if (plot.growth >= 0.34) return "images/game/rice-growing.png"
  return "images/game/rice-seedling.png"
}

function timeLeft(plot, raining) {
  const hours = ((1 - plot.growth) * 3) / (raining ? 2 : 1)
  const h = Math.floor(hours)
  const m = Math.ceil((hours - h) * 60)
  if (h === 0) return `${m} min`
  return `${h}h ${m}m`
}

// [AI ASSISTED BELOW] the plowing timing game. requestAnimationFrame moves the needle,
// and a keydown listener lets you press space instead of clicking.
function PlowGame({ level, rawPlots, onDone }) {
  const zoneSize = Math.min(32, 16 + level * 2)
  const [needle, setNeedle] = React.useState(0)
  const [zone, setZone] = React.useState(40)
  const [hits, setHits] = React.useState(0)
  const [plotsDone, setPlotsDone] = React.useState(0)
  const [coins, setCoins] = React.useState(0)
  const [secondsLeft, setSecondsLeft] = React.useState(PLOW_SECONDS)
  const [feedback, setFeedback] = React.useState("Push when the needle is in the green!")
  const [stumble, setStumble] = React.useState(false)
  const needleRef = React.useRef({ value: 0, direction: 1 })
  const finished = secondsLeft <= 0 || plotsDone >= rawPlots

  // move the needle back and forth
  React.useEffect(() => {
    if (finished) return
    let frame
    let last = performance.now()
    function step(now) {
      const seconds = (now - last) / 1000
      last = now
      const speed = 80 + plotsDone * 15
      const n = needleRef.current
      n.value += n.direction * speed * seconds
      if (n.value >= 100) { n.value = 100; n.direction = -1 }
      if (n.value <= 0) { n.value = 0; n.direction = 1 }
      setNeedle(n.value)
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [finished, plotsDone])

  // countdown
  React.useEffect(() => {
    if (finished) return
    const timer = setInterval(() => setSecondsLeft(s => s - 1), 1000)
    return () => clearInterval(timer)
  }, [finished])

  function push() {
    if (finished) return
    const n = needleRef.current.value
    const middle = zone + zoneSize / 2
    if (n >= zone && n <= zone + zoneSize) {
      const perfect = Math.abs(n - middle) <= zoneSize * 0.2
      const earned = (perfect ? 2 : 1) * (1 + Math.floor(level / 3))
      setCoins(c => c + earned)
      setFeedback(perfect ? `Perfect! +${earned}` : `Nice! +${earned}`)
      const newHits = hits + 1
      if (newHits >= HITS_PER_PLOT) {
        setHits(0)
        setPlotsDone(p => p + 1)
        setCoins(c => c + 3)
        setFeedback("Plot plowed! +3 bonus")
      } else {
        setHits(newHits)
      }
      setZone(8 + Math.random() * (84 - zoneSize))
    } else {
      setFeedback("Oops, he tripped on a rock!")
      setStumble(true)
      setTimeout(() => setStumble(false), 400)
    }
  }

  React.useEffect(() => {
    function handleKey(event) {
      if (event.code === "Space") {
        event.preventDefault()
        push()
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  })

  if (finished) {
    return (
      <div className="plow-game plow-done">
        <p className="plow-big">{plotsDone >= rawPlots ? "Whole field plowed!" : "Time's up!"}</p>
        <p>You plowed <strong>{plotsDone}</strong> {plotsDone === 1 ? "plot" : "plots"} and earned <strong>{coins} coins</strong>.</p>
        <button className="btn btn-yellow" onClick={() => onDone({ coins, plotsDone, hits: plotsDone * HITS_PER_PLOT + hits })} autoFocus>Collect</button>
      </div>
    )
  }

  // how far along the current plot the carabao is
  const progress = (hits / HITS_PER_PLOT) * 100

  return (
    <div className="plow-game">
      <div className="plow-top">
        <span>Time: <strong>{secondsLeft}s</strong></span>
        <span>Plots: <strong>{plotsDone}</strong></span>
        <span><img src="images/icons/coin.png" alt="" className="pixel" /><strong>{coins}</strong></span>
      </div>

      <div className="furrow">
        <span className="furrow-done" style={{ width: `${progress}%` }}></span>
        <img src="images/game/carabao-graze.png" alt="" className={`pixel furrow-carabao ${stumble ? "is-stumbling" : ""}`} style={{ left: `${6 + progress * 0.88}%` }} />
      </div>

      <div className="gauge" aria-hidden="true">
        <span className="gauge-zone" style={{ left: `${zone}%`, width: `${zoneSize}%` }}></span>
        <span className="gauge-needle" style={{ left: `${needle}%` }}></span>
      </div>

      <p className="plow-feedback" aria-live="polite">{feedback}</p>
      <button className="btn btn-yellow btn-push" onClick={push}>Push! <span>(or press space)</span></button>
    </div>
  )
}
// [END AI ASSISTED]

function RiceField({ game, weather, onUpdate, onCount, onClose }) {
  const [playing, setPlaying] = React.useState(false)
  const night = weather && !weather.isDaytime
  const raining = isRaining(weather)
  const level = getPlowLevel(game.plowXp)
  const xpInLevel = game.plowXp % 40
  const rawPlots = game.plots.filter(p => p.state === "raw").length
  const name = game.name || "your kalabaw"

  let blocked = ""
  if (night) blocked = `It's night. Let ${name} sleep.`
  else if (game.stats.energy < 20) blocked = `${name} is too tired. Let him rest or come back later.`
  else if (rawPlots === 0) blocked = "Every plot is plowed. Plant or harvest first."

  function finishPlowing(result) {
    setPlaying(false)
    let left = result.plotsDone
    onUpdate(g => ({
      coins: g.coins + result.coins,
      plowXp: g.plowXp + result.hits * 2,
      stats: {
        ...g.stats,
        energy: clamp(g.stats.energy - 20),
        hunger: clamp(g.stats.hunger - 6),
        clean: clamp(g.stats.clean - 12)
      },
      // turn the first raw plots into plowed ones
      plots: g.plots.map(plot => {
        if (plot.state === "raw" && left > 0) {
          left--
          return { state: "plowed", growth: 0 }
        }
        return plot
      })
    }))
    if (result.plotsDone > 0) onCount("plow", result.plotsDone)
  }

  function plant(index) {
    if (game.inventory.seeds <= 0) return
    onUpdate(g => ({
      inventory: { ...g.inventory, seeds: g.inventory.seeds - 1 },
      plots: g.plots.map((plot, i) => (i === index ? { state: "planted", growth: 0 } : plot))
    }))
    onCount("plant", 1)
  }

  function harvest(index) {
    onUpdate(g => ({
      coins: g.coins + 15,
      inventory: { ...g.inventory, straw: g.inventory.straw + 2 },
      plots: g.plots.map((plot, i) => (i === index ? { state: "raw", growth: 0 } : plot)),
      diary: [{ date: new Date().toLocaleDateString([], { month: "short", day: "numeric" }), text: "we harvested rice today!! i got to eat the straw." }, ...g.diary].slice(0, 30)
    }))
  }

  return (
    <FloatWindow id="field" title="Palayan.exe - Rice Field" icon="images/game/rice-ready.png" onClose={onClose}>
      <div className="field-top">
        <div>
          <strong>Plow level {level}</strong>
          <span className="xp-bar"><span style={{ width: `${(xpInLevel / 40) * 100}%` }}></span></span>
          <span className="field-note">{40 - xpInLevel} xp to level {level + 1}. Higher levels = bigger green zone + more coins.</span>
        </div>
        <div className="field-stock">
          <span><img src="images/game/shop-seeds.png" alt="" className="pixel" />{game.inventory.seeds} seedlings</span>
          <span><img src="images/icons/sun.png" alt="" className="pixel" />Energy {Math.round(game.stats.energy)}</span>
        </div>
      </div>

      {playing ? (
        <PlowGame level={level} rawPlots={rawPlots} onDone={finishPlowing} />
      ) : (
        <div className="plow-start">
          <button className="btn btn-yellow" disabled={blocked !== ""} onClick={() => setPlaying(true)}>Start plowing (-20 energy)</button>
          <p className="field-note">{blocked || `Push in time to plow. ${HITS_PER_PLOT} good pushes = 1 plot. You have ${PLOW_SECONDS} seconds.`}</p>
        </div>
      )}

      <ul className="plots">
        {game.plots.map((plot, index) => (
          <li key={index} className={`plot plot-${plot.state} ${plot.growth >= 1 ? "is-ready" : ""}`}>
            <div className="plot-ground">
              {plotPicture(plot) && <img src={plotPicture(plot)} alt="" className="pixel plot-rice" />}
            </div>
            <div className="plot-info">
              {plot.state === "raw" && <span>Needs plowing</span>}
              {plot.state === "plowed" && (
                <button className="btn btn-small" disabled={game.inventory.seeds <= 0} onClick={() => plant(index)}>
                  {game.inventory.seeds > 0 ? "Plant" : "No seedlings"}
                </button>
              )}
              {plot.state === "planted" && plot.growth < 1 && <span>Ready in {timeLeft(plot, raining)}</span>}
              {plot.state === "planted" && plot.growth >= 1 && (
                <button className="btn btn-small btn-yellow" onClick={() => harvest(index)}>Harvest +15</button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {raining && <p className="field-note rain-note">It's raining, so the rice is growing twice as fast.</p>}
    </FloatWindow>
  )
}
