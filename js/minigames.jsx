// minigames.jsx = Pump.exe (the rinse timing game), Mango catch, and the tricks list.
// loads after windows.jsx (uses Modal) and buddy.jsx (friendship, tricks data).

// ---------- tricks ----------

// unlocked by friendship hearts. practice once a day, 3 days to learn one
const TRICKS = [
  { id: "kneel", name: "Kneel", hearts: 2, line: "*kneels politely* (like at the pulilan carabao festival!)", note: "Carabaos kneel at the Pulilan Carabao Festival every May." },
  { id: "spin", name: "Spin", hearts: 4, line: "*spins around* wheee!!", note: "A happy little twirl." },
  { id: "hop", name: "Hop", hearts: 6, line: "*boing boing boing*", note: "Three big hops." },
  { id: "sing", name: "Sing", hearts: 8, line: "la la moooooo~ (was that good??)", note: "A very loud song." }
]
const PRACTICE_DAYS = 3

function trickState(game, id) {
  return (game.tricks || {})[id] || { practice: 0, lastDay: "" }
}

function isTrickLearned(game, id) {
  return trickState(game, id).practice >= PRACTICE_DAYS
}

// the tricks part of the buddy page
// dev menu: see DEV_ACTIONS entries in dev.jsx
function TricksList({ game, asleep, onTrick }) {
  const hearts = getHearts(game)
  const today = dayKey(getNow())
  return (
    <ul className="trick-list">
      {TRICKS.map(t => {
        const st = trickState(game, t.id)
        const locked = hearts < t.hearts
        const learned = st.practice >= PRACTICE_DAYS
        const practicedToday = st.lastDay === today
        return (
          <li key={t.id} className={locked ? "is-locked" : (learned ? "is-learned" : "")}>
            <span className="trick-name">
              <strong>{locked ? `${t.name} (${t.hearts} hearts)` : t.name}</strong>
              <small>{locked ? "Make more friendship hearts to unlock." : (learned ? t.note : `Practice ${st.practice}/${PRACTICE_DAYS} days`)}</small>
            </span>
            {!locked && (
              <button
                className={`btn btn-small ${learned ? "" : "btn-yellow"}`}
                disabled={asleep || (!learned && practicedToday)}
                onClick={() => onTrick(t.id)}
              >
                {learned ? "Show off" : (practicedToday ? "Done today" : "Practice")}
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}


// ---------- Pump.exe: rinse timing game ----------

// wash station upgrades make the green zone wider and need fewer pumps
const PUMP_RULES = {
  1: { zone: 22, strokes: 5 },
  2: { zone: 28, strokes: 4 },
  3: { zone: 34, strokes: 4 },
  4: { zone: 40, strokes: 3 }
}

// [AI ASSISTED BELOW] requestAnimationFrame loop moves the pressure needle up and down
function PumpGame({ game, onFinish, onQuick, onCancel }) {
  const name = game.name || "your kalabaw"
  const rules = PUMP_RULES[game.upgrades?.pump || 1] || PUMP_RULES[1]
  const [pos, setPos] = React.useState(0)
  const [zoneAt, setZoneAt] = React.useState(40)
  const [results, setResults] = React.useState([])   // "perfect", "good" or "miss" for each pump
  const [line, setLine] = React.useState(`Press Pump when the needle hits green! Dark green pays 2x coins (${rules.strokes} pumps).`)
  const posRef = React.useRef(0)
  const dirRef = React.useRef(1)
  const zoneRef = React.useRef(40)
  const resultsRef = React.useRef([])
  const lastTapRef = React.useRef(0)
  const pumpRef = React.useRef(null)
  const splashRef = React.useRef(null)
  const done = results.length >= rules.strokes

  React.useEffect(() => {
    if (done) {
      if (splashRef.current) splashRef.current.focus()
      return
    }
    const reduced = (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || !!document.querySelector(".shell.reduce-motion")
    if (reduced) {
      // 6% steps so even the narrowest dark-green target band gets visited clearly
      const steps = [6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 72, 78, 84, 90, 96, 90, 84, 78, 72, 66, 60, 54, 48, 42, 36, 30, 24, 18, 12]
      let i = 0
      const timer = setInterval(() => {
        i = (i + 1) % steps.length
        posRef.current = steps[i]
        setPos(steps[i])
      }, 280)
      return () => clearInterval(timer)
    }
    let rafId = 0
    let last = performance.now()
    const speed = 0.07 + results.length * 0.012
    function frame(now) {
      const dt = Math.min(50, now - last)
      last = now
      let next = posRef.current + dirRef.current * speed * dt
      if (next >= 100) { next = 100; dirRef.current = -1 }
      if (next <= 0) { next = 0; dirRef.current = 1 }
      posRef.current = next
      setPos(next)
      rafId = requestAnimationFrame(frame)
    }
    rafId = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(rafId)
  }, [results.length, done])

  function pump() {
    if (resultsRef.current.length >= rules.strokes) return
    const now = performance.now()
    if (now - lastTapRef.current < 140) return
    lastTapRef.current = now

    const cur = posRef.current
    const targetStart = zoneRef.current
    const middle = targetStart + rules.zone / 2
    // needle bar is 4px + border tall (~1.2% half-height on the gauge), so count visual overlap
    const tol = 1.2
    let kind = "miss"
    if (Math.abs(cur - middle) <= rules.zone / 6 + tol) kind = "perfect"
    else if (cur >= targetStart - tol && cur <= targetStart + rules.zone + tol) kind = "good"

    const next = [...resultsRef.current, kind]
    resultsRef.current = next
    setResults(next)
    if (kind === "perfect") { playSfx("sparkle"); setLine("PERFECT pump!! big splash!") }
    else if (kind === "good") { playSfx("splash"); setLine("nice pump! splash!") }
    else { playSfx("oops"); setLine("whoops, just a trickle...") }

    // move the green zone somewhere new for the next pump
    const nextZone = 10 + Math.random() * (80 - rules.zone)
    zoneRef.current = nextZone
    setZoneAt(nextZone)
    if (next.length >= rules.strokes) {
      const perfects = next.filter(r => r === "perfect").length
      const hits = next.filter(r => r !== "miss").length
      if (perfects === rules.strokes) setLine(`ALL PERFECT!! ${name} is sparkling!!`)
      else if (hits === rules.strokes) setLine(`great job! ${name} is all fresh.`)
      else if (hits === 0) setLine(`zero water caught... try timing the green bar!`)
      else setLine(`done! ${name} got rinsed.`)
    }
  }
  pumpRef.current = pump

  React.useEffect(() => {
    function onKey(event) {
      if (event.key === " " || event.key === "Enter") {
        if (event.target && event.target.closest && event.target.closest("button")) return
        event.preventDefault()
        if (resultsRef.current.length >= rules.strokes) {
          if (splashRef.current) splashRef.current.click()
        } else {
          pumpRef.current()
        }
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [rules.strokes])

  // score: perfect = 2, good = 1, miss = 0
  const score = results.reduce((sum, r) => sum + (r === "perfect" ? 2 : (r === "good" ? 1 : 0)), 0)
  const maxScore = rules.strokes * 2
  const water = Math.round((score / maxScore) * 100)
  const bestPct = game.bests?.pumpPct != null
    ? game.bests.pumpPct
    : Math.min(100, Math.round(((game.bests?.pump || 0) / maxScore) * 100))

  return (
    <Modal id="pump-game" title="Pump.exe" icon="images/game/pixel-pump.png" onClose={onCancel} className="minigame-modal pump-modal">
      <div className="pump-game">
        <div className="pump-gauge" role="img" aria-label={`Pressure needle at ${Math.round(pos)} percent`}>
          <span className="pump-zone" style={{ bottom: `${zoneAt}%`, height: `${rules.zone}%` }}></span>
          <span className="pump-zone-perfect" style={{ bottom: `${zoneAt + rules.zone / 2 - rules.zone / 6}%`, height: `${rules.zone / 3}%` }}></span>
          <span className="pump-needle" style={{ bottom: `${pos}%` }}></span>
        </div>
        <div className="pump-scene">
          <div className="pump-carabao">
            <CarabaoFigure age={getStage(game.daysCared).age} coat={game.look?.coat} poseName="stand" wearing={game.wearing} dirt={0} foam={0} />
            {results.length > 0 && <span className="pump-splash" key={results.length} aria-hidden="true"></span>}
          </div>
          <div className="pump-bucket" aria-label={`Water ${water} percent`}>
            <span style={{ height: `${water}%` }}></span>
          </div>
        </div>
      </div>
      <ol className="pump-results" aria-label="Pumps so far">
        {Array.from({ length: rules.strokes }).map((x, i) => (
          <li key={i} className={results[i] ? `is-${results[i]}` : ""}>{results[i] ? results[i] : "-"}</li>
        ))}
      </ol>
      <p className="wake-status" aria-live="polite">{line}</p>
      <p className="minigame-best">
        Water caught: {water}% &bull; Best: {bestPct}%{done && water > bestPct ? " (new best!)" : ""}. Wash station upgrades make the green bar bigger.
      </p>
      <div className="wake-actions">
        {!done && (
          <>
            <button className="btn" onClick={onQuick}>Quick rinse (no game)</button>
            <button className="btn btn-yellow wake-nudge-btn" onClick={pump} autoFocus>Pump! (Space)</button>
          </>
        )}
        {done && <button ref={splashRef} className="btn btn-yellow wake-nudge-btn" onClick={() => onFinish({ score, maxScore, perfects: results.filter(r => r === "perfect").length, strokes: rules.strokes })} autoFocus>Splash!</button>}
      </div>
    </Modal>
  )
}
// [END AI ASSISTED]


// ---------- Mango catch ----------

const MANGO_SECONDS = 30

// [AI ASSISTED BELOW] requestAnimationFrame game loop: falling mangoes + rocks, catching with the carabao
function MangoGame({ game, onFinish, onCancel }) {
  const name = game.name || "your kalabaw"
  const [phase, setPhase] = React.useState("ready")   // "ready" | "play" | "done"
  const [items, setItems] = React.useState([])        // { id, x, y, kind, speed }
  const [cx, setCx] = React.useState(50)              // carabao x in percent
  const [score, setScore] = React.useState(0)
  const [caught, setCaught] = React.useState(0)
  const [left, setLeft] = React.useState(MANGO_SECONDS)
  const [ouch, setOuch] = React.useState(0)
  const state = React.useRef({ items: [], cx: 50, score: 0, caught: 0, keys: {}, spawnIn: 0, start: 0, last: 0, nextId: 1, stunUntil: 0 })
  const areaRef = React.useRef(null)
  const age = getStage(game.daysCared).age

  function start() {
    state.current = { items: [], cx: 50, score: 0, caught: 0, keys: {}, spawnIn: 0, start: performance.now(), last: performance.now(), nextId: 1, stunUntil: 0 }
    setItems([])
    setScore(0)
    setCaught(0)
    setLeft(MANGO_SECONDS)
    setPhase("play")
    playSfx("click")
  }

  React.useEffect(() => {
    if (phase !== "play") return
    let rafId = 0
    function frame(now) {
      const st = state.current
      // cap each step at 0.1s so a slow frame can't skip a mango past the carabao
      const dt = Math.min(100, now - st.last)
      st.last = now
      const elapsed = (now - st.start) / 1000
      // move with arrow keys / a d
      if (now > st.stunUntil) {
        if (st.keys.left) st.cx = Math.max(6, st.cx - 0.07 * dt)
        if (st.keys.right) st.cx = Math.min(94, st.cx + 0.07 * dt)
      }
      // drop new things (faster as time goes on)
      st.spawnIn -= dt
      if (st.spawnIn <= 0) {
        const rock = Math.random() < 0.22
        st.items.push({ id: st.nextId++, x: 6 + Math.random() * 88, y: -6, kind: rock ? "rock" : "mango", speed: 0.022 + Math.random() * 0.012 + elapsed * 0.0007 })
        st.spawnIn = Math.max(380, 900 - elapsed * 18)
      }
      // fall + catch check (the carabao's mouth area is near the bottom)
      const keep = []
      for (const it of st.items) {
        it.y += it.speed * dt
        const near = Math.abs(it.x - st.cx) < 9
        if (it.y >= 78 && it.y <= 90 && near) {
          if (it.kind === "mango") {
            st.score += 1
            st.caught += 1
            playSfx("coin")
          } else {
            st.score = Math.max(0, st.score - 2)
            st.stunUntil = now + 600
            playSfx("oops")
            setOuch(o => o + 1)
          }
          continue
        }
        if (it.y < 104) keep.push(it)
      }
      st.items = keep
      setItems([...keep])
      setCx(st.cx)
      setScore(st.score)
      setCaught(st.caught)
      const remaining = Math.max(0, MANGO_SECONDS - elapsed)
      setLeft(Math.ceil(remaining))
      if (remaining <= 0) {
        setPhase("done")
        playSfx("win")
        return
      }
      rafId = requestAnimationFrame(frame)
    }
    rafId = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(rafId)
  }, [phase])

  React.useEffect(() => {
    function down(event) {
      const k = event.key.toLowerCase()
      if (k === "arrowleft" || k === "a") { state.current.keys.left = true; event.preventDefault() }
      if (k === "arrowright" || k === "d") { state.current.keys.right = true; event.preventDefault() }
    }
    function up(event) {
      const k = event.key.toLowerCase()
      if (k === "arrowleft" || k === "a") state.current.keys.left = false
      if (k === "arrowright" || k === "d") state.current.keys.right = false
    }
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
    }
  }, [])

  // touch / mouse: the carabao follows your finger
  function follow(event) {
    if (phase !== "play" || !areaRef.current) return
    const rect = areaRef.current.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    state.current.cx = Math.min(94, Math.max(6, x))
  }

  // hold-to-move buttons for phones
  function hold(dir, on) {
    state.current.keys[dir] = on
  }

  return (
    <Modal id="mango-game" title="Mango catch" icon="images/game/pixel-food-mango.png" onClose={onCancel} className="minigame-modal mango-modal">
      <div className="mango-top">
        <span className="hud-chip">Time: {left}s</span>
        <span className="hud-chip">Mangoes: {caught}</span>
        <span className="hud-chip">Score: {score}</span>
      </div>
      <div className="mango-area" ref={areaRef} onPointerMove={follow} onPointerDown={follow}>
        <span className="mango-leaves" aria-hidden="true"></span>
        {items.map(it => (
          <img
            key={it.id}
            src={it.kind === "mango" ? "images/game/pixel-food-mango.png" : "images/game/pixel-visitor-stone.png"}
            alt=""
            className={`pixel mango-drop is-${it.kind}`}
            style={{ left: `${it.x}%`, top: `${it.y}%` }}
          />
        ))}
        <div className={`mango-carabao ${ouch ? "is-ouch" : ""}`} key={`c${ouch}`} style={{ left: `${cx}%` }}>
          <CarabaoFigure age={age} coat={game.look?.coat} poseName="stand" wearing={game.wearing} dirt={0} foam={0} />
        </div>
        {phase === "ready" && (
          <div className="mango-overlay">
            <p>Catch the falling mangoes with {name}! Dodge the rocks.</p>
            <p className="minigame-best">Move: arrow keys, A / D, or drag. Costs 15 energy.</p>
            <button className="btn btn-yellow" onClick={start} disabled={game.stats.energy < 15} autoFocus>
              {game.stats.energy < 15 ? `${name} is too tired` : "Start!"}
            </button>
          </div>
        )}
        {phase === "done" && (
          <div className="mango-overlay">
            <p><strong>Time's up!</strong> {caught} mangoes, score {score}.</p>
            {score > (game.bests?.mango || 0) && <p className="minigame-best">New best score!</p>}
            <button className="btn btn-yellow" onClick={() => onFinish({ score, caught })} autoFocus>Collect</button>
          </div>
        )}
      </div>
      <div className="mango-pad">
        <button className="btn" onPointerDown={() => hold("left", true)} onPointerUp={() => hold("left", false)} onPointerLeave={() => hold("left", false)} aria-label="Move left">&larr;</button>
        <span className="minigame-best">Best: {game.bests?.mango || 0}</span>
        <button className="btn" onPointerDown={() => hold("right", true)} onPointerUp={() => hold("right", false)} onPointerLeave={() => hold("right", false)} aria-label="Move right">&rarr;</button>
      </div>
    </Modal>
  )
}
// [END AI ASSISTED]
