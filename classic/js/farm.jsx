// farm.jsx = the main Kalabaw.exe window. the farm scene, the tools, the needs bars and the food bag.

// the scene is built on a 240 x 120 "pixel" grid (same size as the background picture),
// then everything is placed with percentages so it scales with the window.
const SCENE_W = 240
const SCENE_H = 120

const SPOTS = {
  pit: 176,       // middle of the mud pit
  pump: 196,      // where he stands to get rinsed
  bed: 64         // where he sleeps at night (in front of the kubo)
}

// size of each pose in scene pixels + where the hat and neck stuff go on it
const POSES = {
  stand: { img: "images/game/carabao-stand.png", w: 56, h: 50, head: [4, 0], neck: [8, 22], flip: false },
  graze: { img: "images/game/carabao-graze.png", w: 58, h: 45, head: [4, 8], neck: [12, 20], flip: false },
  lie: { img: "images/game/carabao-lie.png", w: 66, h: 26, head: [44, -2], neck: [46, 10], flip: true }
}

// turns scene pixels into a percent of the scene
function pctX(x) {
  return (x / SCENE_W) * 100 + "%"
}
function pctY(y) {
  return (y / SCENE_H) * 100 + "%"
}

function NeedBar({ label, icon, value }) {
  let level = "ok"
  if (value < 25) level = "low"
  else if (value < 50) level = "mid"
  return (
    <div className={`need need-${level}`}>
      <span className="need-label">
        <img src={icon} alt="" className="pixel" />{label}
      </span>
      <span className="need-bar" role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin="0" aria-valuemax="100">
        <span style={{ width: `${value}%` }}></span>
      </span>
    </div>
  )
}

function FarmWindow({ game, weather, onUpdate, onOpen, onCount }) {
  const [tool, setTool] = React.useState("hand")
  const [carabao, setCarabao] = React.useState({ x: 110, facing: "left", pose: "stand" })
  const [busy, setBusy] = React.useState("")      // "", "walking", "wallow", "rinse", "eating"
  const [bubble, setBubble] = React.useState("")
  const [particles, setParticles] = React.useState([])
  const [dragging, setDragging] = React.useState(false)
  const [walkTime, setWalkTime] = React.useState(0)
  const [nameText, setNameText] = React.useState("")
  const sceneRef = React.useRef(null)

  const name = game.name || "your kalabaw"
  const mood = getMood(game, weather)
  const stage = getStage(game.daysCared)
  const sleeping = mood.key === "sleeping"
  const raining = isRaining(weather)
  const feels = weather ? weather.feelsLikeTemperature?.degrees : 70

  // the speech bubble goes back to the mood line after a few seconds
  React.useEffect(() => {
    if (!bubble) return
    const timer = setTimeout(() => setBubble(""), 3500)
    return () => clearTimeout(timer)
  }, [bubble])

  // go to bed at night
  React.useEffect(() => {
    if (sleeping) {
      setBusy("")
      setWalkTime(0)
      setCarabao({ x: SPOTS.bed, facing: "left", pose: "lie" })
    } else if (carabao.pose === "lie" && busy === "") {
      setCarabao({ ...carabao, pose: "stand" })
    }
  }, [sleeping])

  // [AI ASSISTED BELOW] wandering around on his own when you're not doing anything
  React.useEffect(() => {
    const timer = setInterval(() => {
      if (sleeping || busy || dragging) return
      const roll = Math.random()
      if (roll < 0.45) {
        const x = 50 + Math.random() * 110
        walkTo(x, () => setBusy(""))
      } else if (roll < 0.75) {
        setCarabao(c => ({ ...c, pose: "graze" }))
      } else {
        setCarabao(c => ({ ...c, pose: "stand" }))
      }
    }, 6000)
    return () => clearInterval(timer)
  }, [sleeping, busy, dragging, carabao.x])

  // walks to x, then runs "then" when he gets there
  function walkTo(x, then) {
    const distance = Math.abs(x - carabao.x)
    const seconds = Math.max(0.4, distance / 32)
    setBusy("walking")
    setWalkTime(seconds)
    setCarabao(c => ({ x: x, facing: x > c.x ? "right" : "left", pose: "stand" }))
    setTimeout(() => {
      setWalkTime(0)
      then()
    }, seconds * 1000)
  }

  // little hearts / bubbles / splashes that float up and disappear
  function addParticles(kind, x, y, amount) {
    const made = []
    for (let i = 0; i < amount; i++) {
      made.push({ id: Date.now() + Math.random(), kind, x: x + (Math.random() * 16 - 8), y: y + (Math.random() * 8 - 4) })
    }
    setParticles(list => [...list, ...made])
    setTimeout(() => {
      setParticles(list => list.filter(p => !made.includes(p)))
    }, 1000)
  }
  // [END AI ASSISTED]

  function changeStats(changes) {
    onUpdate(g => {
      const stats = { ...g.stats }
      for (const key in changes) stats[key] = clamp(stats[key] + changes[key])
      return { stats }
    })
  }

  function handleName(event) {
    event.preventDefault()
    if (nameText.trim() === "") return
    onUpdate(() => ({ name: nameText.trim() }))
    setBubble(`${nameText.trim()}! i love it.`)
  }

  // ---------- the actions ----------

  function pet() {
    if (sleeping) {
      setBubble("*snore*... (shh he's sleeping)")
      return
    }
    const lines = ["mrrrr :)", "*happy tail swish*", "thank u for visiting me", "*leans into ur hand*", "you smell like rice"]
    setBubble(lines[Math.floor(Math.random() * lines.length)])
    addParticles("heart", carabao.x, 70, 3)
    changeStats({ happy: 3 })
    onCount("pet", 1)
  }

  function mudBath() {
    if (sleeping) return setBubble("zzz... (mud tomorrow)")
    if (busy) return
    walkTo(SPOTS.pit, () => {
      setBusy("wallow")
      setCarabao(c => ({ ...c, pose: "lie" }))
      setBubble(feels >= 75 ? "ahhh. so cool. so muddy." : "mud time!!")
      addParticles("splash", SPOTS.pit, 100, 6)
      setTimeout(() => {
        changeStats({ cool: 45, clean: -35, happy: 8 })
        onCount("mud", 1)
        setCarabao(c => ({ ...c, pose: "stand" }))
        setBusy("")
      }, 4000)
    })
  }

  function rinse() {
    if (sleeping) return setBubble("zzz... (too cold for a bath)")
    if (busy) return
    walkTo(SPOTS.pump, () => {
      setBusy("rinse")
      setCarabao(c => ({ ...c, facing: "right" }))
      setBubble("cold cold cold!!")
      let count = 0
      // [AI ASSISTED BELOW] water drops every 300ms while he gets rinsed
      const drops = setInterval(() => {
        addParticles("drop", SPOTS.pump - 4, 80, 2)
        count++
        if (count >= 8) {
          clearInterval(drops)
          changeStats({ clean: 45, cool: 12 })
          onCount("rinse", 1)
          setBusy("")
        }
      }, 300)
      // [END AI ASSISTED]
    })
  }

  function feed(foodId) {
    const food = FOODS.find(f => f.id === foodId)
    if (sleeping) return setBubble("zzz... (feed me in the morning)")
    if (game.inventory[foodId] <= 0) return setBubble(`we're out of ${food.name.toLowerCase()}. check the store!`)
    if (game.stats.hunger >= 97) return setBubble("i'm so full... maybe later")
    if (busy && busy !== "walking") return

    setBusy("eating")
    setCarabao(c => ({ ...c, pose: "graze" }))
    setBubble(foodId === "mango" ? "MANGO!!! my favorite" : "nom nom nom")
    addParticles("crumb", carabao.x, 100, 4)
    onUpdate(g => ({
      inventory: { ...g.inventory, [foodId]: g.inventory[foodId] - 1 },
      stats: { ...g.stats, hunger: clamp(g.stats.hunger + food.hunger), happy: clamp(g.stats.happy + food.happy) }
    }))
    onCount("feed", 1)
    setTimeout(() => setBusy(""), 1500)
  }

  function scrubOnce(x, y) {
    if (sleeping || busy === "wallow") return
    const before = game.stats.clean
    changeStats({ clean: 3, happy: 0.5 })
    addParticles("bubble", x, y, 1)
    if (before < 97 && before + 3 >= 97) {
      setBubble("sparkly clean!! ✨")
      addParticles("sparkle", carabao.x, 70, 5)
      onCount("scrub", 1)
    }
  }

  // [AI ASSISTED BELOW] dragging him around + scrubbing with the brush (pointer events)
  const pointer = React.useRef({ down: false, moved: false, startX: 0, lastScrub: 0 })

  function sceneX(event) {
    const rect = sceneRef.current.getBoundingClientRect()
    return ((event.clientX - rect.left) / rect.width) * SCENE_W
  }
  function sceneY(event) {
    const rect = sceneRef.current.getBoundingClientRect()
    return ((event.clientY - rect.top) / rect.height) * SCENE_H
  }

  function handlePointerDown(event) {
    event.currentTarget.setPointerCapture(event.pointerId)
    pointer.current = { down: true, moved: false, startX: event.clientX, lastScrub: 0 }
  }

  function handlePointerMove(event) {
    if (!pointer.current.down) return
    if (tool === "brush") {
      const now = Date.now()
      if (now - pointer.current.lastScrub > 70) {
        pointer.current.lastScrub = now
        scrubOnce(sceneX(event), sceneY(event))
      }
      return
    }
    // hand tool: pick him up and move him
    if (sleeping || (busy && busy !== "")) return
    if (Math.abs(event.clientX - pointer.current.startX) > 6) {
      pointer.current.moved = true
      setDragging(true)
      const x = Math.min(225, Math.max(20, sceneX(event)))
      setCarabao(c => ({ ...c, x: x, facing: x > c.x ? "right" : "left", pose: "stand" }))
    }
  }

  function handlePointerUp() {
    const wasDrag = pointer.current.moved
    pointer.current.down = false
    setDragging(false)
    if (tool === "brush") return
    if (!wasDrag) {
      pet()
      return
    }
    // dropped him somewhere
    if (Math.abs(carabao.x - SPOTS.pit) < 24) mudBath()
    else if (Math.abs(carabao.x - SPOTS.pump) < 14) rinse()
  }

  // dragging food from the bag onto him (mouse only, tapping works too)
  function handleDrop(event) {
    event.preventDefault()
    const foodId = event.dataTransfer.getData("text/plain")
    if (!foodId) return
    if (Math.abs(sceneX(event) - carabao.x) < 32) feed(foodId)
    else setBubble("over here! drop it on me")
  }
  // [END AI ASSISTED]

  // ---------- drawing ----------

  const pose = POSES[carabao.pose]
  const w = pose.w * stage.size
  const h = pose.h * stage.size
  let groundY = 116
  if (busy === "wallow") groundY = 113
  if (sleeping) groundY = 108

  // which way he faces. the pictures face left (lie is flipped in the file)
  let flipped = carabao.facing === "right"
  if (pose.flip) flipped = !flipped

  const dirt = 100 - game.stats.clean
  let speech = bubble || mood.line
  if (!game.name) speech = "hi!! what's my name?"

  return (
    <section className="window window-farm" aria-labelledby="farm-title">
      <div className="titlebar">
        <img src="images/favicon.png" alt="" className="pixel title-icon" />
        <h1 id="farm-title" className="title-text">Kalabaw.exe - {game.name || "new friend"}'s farm</h1>
      </div>

      <div className="toolbar" role="toolbar" aria-label="Farm tools">
        <button className={`tool-btn ${tool === "hand" ? "is-on" : ""}`} aria-pressed={tool === "hand"} onClick={() => setTool("hand")}>
          <img src="images/game/tool-hand.png" alt="" className="pixel" />Hand
        </button>
        <button className={`tool-btn ${tool === "brush" ? "is-on" : ""}`} aria-pressed={tool === "brush"} onClick={() => setTool("brush")}>
          <img src="images/game/tool-brush.png" alt="" className="pixel" />Brush
        </button>
        <span className="toolbar-line"></span>
        <button className="tool-btn" onClick={pet}><img src="images/icons/heart.png" alt="" className="pixel" />Pet</button>
        <button className="tool-btn" onClick={mudBath}><img src="images/icons/drop.png" alt="" className="pixel" />Mud bath</button>
        <button className="tool-btn" onClick={rinse}><img src="images/game/pump.png" alt="" className="pixel" />Rinse</button>
        <button className="tool-btn" onClick={() => { if (!sleeping) { scrubOnce(carabao.x, 85); scrubOnce(carabao.x + 6, 90); scrubOnce(carabao.x - 6, 92) } }}>
          <img src="images/game/tool-brush.png" alt="" className="pixel" />Scrub
        </button>
        <span className="toolbar-line"></span>
        <button className="tool-btn" onClick={() => onOpen("field")}><img src="images/game/rice-ready.png" alt="" className="pixel" />Rice field</button>
        <button className="tool-btn" onClick={() => onOpen("store")}><img src="images/icons/coin.png" alt="" className="pixel" />Store</button>
      </div>

      <div
        className={`scene ${sleeping ? "is-night" : ""} ${raining ? "is-rain" : ""} ${feels >= 85 && !sleeping ? "is-hot" : ""} tool-${tool}`}
        ref={sceneRef}
        onDragOver={event => event.preventDefault()}
        onDrop={handleDrop}
      >
        <img src="images/game/farm-bg.png" alt="" className="pixel scene-bg" />
        <img src="images/game/kubo.png" alt="" className="pixel prop" style={{ left: pctX(8), top: pctY(40), width: pctX(78) }} />
        <img src="images/game/mud-pit.png" alt="" className="pixel prop" style={{ left: pctX(146), top: pctY(100), width: pctX(60) }} />
        <img src="images/game/pump.png" alt="" className="pixel prop" style={{ left: pctX(206), top: pctY(80), width: pctX(30) }} />
        <span className="prop-label" style={{ left: pctX(176), top: pctY(110) }}>mud</span>

        {/* the carabao */}
        <div
          className={`carabao ${dragging ? "is-dragging" : ""} ${busy === "wallow" ? "is-wallowing" : ""} ${busy === "eating" ? "is-eating" : ""}`}
          style={{
            left: pctX(carabao.x),
            bottom: pctY(SCENE_H - groundY),
            width: pctX(w),
            transition: walkTime ? `left ${walkTime}s linear` : "none"
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          role="img"
          aria-label={`${name}, ${mood.label.toLowerCase()}`}
        >
          <div className="carabao-body" style={{ transform: flipped ? "scaleX(-1)" : "none" }}>
            <img src={pose.img} alt="" className="pixel carabao-img" draggable="false" />
            {/* [AI ASSISTED BELOW] mud only shows on top of the carabao using css mask-image */}
            <span className="mud-layer" style={{ opacity: dirt > 25 ? Math.min(0.7, (dirt - 25) / 70) : 0, WebkitMaskImage: `url(${pose.img})`, maskImage: `url(${pose.img})` }}></span>
            <span className="mud-layer mud-heavy" style={{ opacity: dirt > 60 ? ((dirt - 60) / 40) * 0.75 : 0, WebkitMaskImage: `url(${pose.img})`, maskImage: `url(${pose.img})` }}></span>
            {/* [END AI ASSISTED] */}
            {game.wearing.head && (
              <img src={OUTFITS.find(o => o.id === game.wearing.head).wear} alt="" className="pixel wear"
                style={{ left: (pose.head[0] / pose.w) * 100 + "%", top: (pose.head[1] / pose.h) * 100 + "%", width: (22 / pose.w) * 100 + "%" }} />
            )}
            {game.wearing.neck && (
              <img src={OUTFITS.find(o => o.id === game.wearing.neck).wear} alt="" className="pixel wear"
                style={{ left: (pose.neck[0] / pose.w) * 100 + "%", top: (pose.neck[1] / pose.h) * 100 + "%", width: (14 / pose.w) * 100 + "%" }} />
            )}
          </div>
          {sleeping && <span className="zzz" aria-hidden="true">Z<span>z</span><span>z</span></span>}
        </div>

        {particles.map(p => (
          <span key={p.id} className={`particle particle-${p.kind}`} style={{ left: pctX(p.x), top: pctY(p.y) }} aria-hidden="true"></span>
        ))}

        <p className="speech" aria-live="polite" style={{ left: pctX(Math.min(Math.max(carabao.x, 50), 190)), bottom: pctY(SCENE_H - groundY + h + 6) }}>
          {speech}
        </p>

        <span className="weather-fx" aria-hidden="true"></span>

        {!game.name && (
          <form className="name-card" onSubmit={handleName}>
            <label htmlFor="name-input">Name your kalabaw</label>
            <div className="input-row">
              <input id="name-input" value={nameText} onChange={event => setNameText(event.target.value)} placeholder="Bongbong" maxLength="16" />
              <button className="btn btn-yellow">Adopt</button>
            </div>
          </form>
        )}
      </div>

      <div className="farm-bottom">
        <div className="needs">
          <NeedBar label="Hunger" icon="images/icons/grass.png" value={game.stats.hunger} />
          <NeedBar label="Clean" icon="images/game/tool-brush.png" value={game.stats.clean} />
          <NeedBar label="Cool" icon="images/icons/drop.png" value={game.stats.cool} />
          <NeedBar label="Energy" icon="images/icons/sun.png" value={game.stats.energy} />
          <NeedBar label="Happy" icon="images/icons/heart.png" value={game.stats.happy} />
        </div>

        <div className="food-bag">
          <p className="food-bag-title">Food bag <span>(tap or drag onto {name})</span></p>
          <div className="food-items">
            {FOODS.map(food => (
              <button
                key={food.id}
                className="food-item"
                disabled={game.inventory[food.id] <= 0}
                onClick={() => feed(food.id)}
                draggable={game.inventory[food.id] > 0}
                onDragStart={event => event.dataTransfer.setData("text/plain", food.id)}
                aria-label={`Feed ${food.name}, ${game.inventory[food.id]} left`}
              >
                <img src={food.img} alt="" className="pixel" draggable="false" />
                <span className="food-count">{game.inventory[food.id]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="statusbar">
        <span><img src="images/icons/coin.png" alt="" className="pixel" />{game.coins} coins</span>
        <span>{stage.name}</span>
        <span>Plow level {getPlowLevel(game.plowXp)}</span>
        <span className="statusbar-mood">{mood.label}</span>
      </div>
    </section>
  )
}
