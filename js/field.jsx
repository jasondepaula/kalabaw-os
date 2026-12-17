// field.jsx = Palayan, the terraced rice and crop farm.
// step over from the yard to plow soil, plant fast or slow crops, water them, and harvest!
// dev menu: see DEV_ACTIONS entries in dev.jsx

function getCrop(cropId) {
  return CROPS.find(c => c.id === cropId) || CROPS[2]
}

function plotPicture(plot) {
  if (plot.state !== "planted") return null
  const crop = getCrop(plot.crop)
  if (plot.growth >= 1) return (crop.id === "rice" || crop.id === "pearl_rice") ? "images/game/rice-ready.png" : crop.img
  if (plot.growth >= 0.34) return "images/game/rice-growing.png"
  return "images/game/rice-seedling.png"
}

// which pixel plot picture fits this plot (images/game/pixel-plot-*.png, made by mockups/pixel-carabao/export.html)
function plotTile(plot, locked, raining) {
  if (locked) return "images/game/pixel-plot-locked.png"
  if (plot.state === "raw") return "images/game/pixel-plot-raw.png"
  if (plot.state === "plowed") return "images/game/pixel-plot-plowed.png"
  const wet = plot.watered || raining ? "wet" : "dry"
  let stage = "sprout"
  if (plot.growth >= 1) stage = isRiceCrop(plot.crop) ? "ready" : "tall"
  else if (plot.growth >= 0.65) stage = "tall"
  else if (plot.growth >= 0.3) stage = "mid"
  return `images/game/pixel-plot-${stage}-${wet}.png`
}

// rice turns into a golden paddy when ripe, other crops pop their picture out of the plot
function isRiceCrop(cropId) {
  return cropId === "rice" || cropId === "pandan_crop" || cropId === "pearl_rice"
}

function timeLeft(plot, raining, growthMult) {
  const crop = getCrop(plot.crop)
  const speed = (raining || plot.watered ? 2 : 1) * (growthMult || 1)
  const hours = ((1 - plot.growth) * crop.hours) / speed
  const totalMin = Math.max(1, Math.ceil(hours * 60))
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

// centers of the 18 plots in % of the terrace picture (240 x 110), 6 per terrace step.
// the steps bow up a little in the middle, so the middle plots sit a bit higher
const TILE_SPOTS = [
  { x: 12.1, y: 30.5 }, { x: 26.7, y: 29.1 }, { x: 41.2, y: 28.3 }, { x: 55.8, y: 28.2 }, { x: 70.4, y: 28.9 }, { x: 85.0, y: 30.2 },
  { x: 12.1, y: 54.7 }, { x: 26.7, y: 53.0 }, { x: 41.2, y: 52.0 }, { x: 55.8, y: 51.9 }, { x: 70.4, y: 52.7 }, { x: 85.0, y: 54.3 },
  { x: 12.1, y: 78.9 }, { x: 26.7, y: 76.9 }, { x: 41.2, y: 75.7 }, { x: 55.8, y: 75.5 }, { x: 70.4, y: 76.5 }, { x: 85.0, y: 78.4 }
]

function FieldView({ game, weather, studyBadge, onUpdate, onCount, onTour, onStamp, onUpgrade, onPlaying, onBack }) {
  const [tool, setTool] = React.useState("plow")           // "plow" | "water" | "harvest" | "seed" | "inspect"
  const [seedCrop, setSeedCrop] = React.useState("grass_crop")
  const [buddy, setBuddy] = React.useState({ x: 50, y: 48, facing: "left", pose: "stand", bounce: 0 })
  const [buddySay, setBuddySay] = React.useState("")
  const [luckyTile, setLuckyTile] = React.useState(0)
  const [inspected, setInspected] = React.useState(null)
  const [bursts, setBursts] = React.useState([])
  const sweeping = React.useRef(false)
  const seenTiles = React.useRef(new Set())
  const uidRef = React.useRef(1)

  const maxPlots = getPlotCount(game)
  const spots = TILE_SPOTS
  const farmUp = UPGRADES.find(u => u.id === "farm")
  const farmLvl = game.upgrades?.farm || 1
  const nextFarmTier = farmUp?.levels.find(l => l.level === farmLvl + 1)

  const night = isCarabaoSleeping(game, weather)
  const raining = isRaining(weather)
  const level = getPlowLevel(game.plowXp)
  const xpInLevel = game.plowXp % 40
  const name = game.name || "your kalabaw"
  const p = pronounsFor(game)

  React.useEffect(() => {
    onPlaying(false)
  }, [])

  // a shimmering lucky earthworm moves to a random unplowed tile every 5 seconds
  // [AI ASSISTED BELOW] periodic lucky soil spot rotation (setInterval)
  React.useEffect(() => {
    const timer = setInterval(() => {
      const raws = game.plots.slice(0, maxPlots).map((pl, idx) => (pl.state === "raw" ? idx : -1)).filter(idx => idx >= 0)
      if (raws.length > 0) setLuckyTile(raws[Math.floor(Math.random() * raws.length)])
    }, 5000)
    return () => clearInterval(timer)
  }, [game.plots, maxPlots])
  // [END AI ASSISTED]

  React.useEffect(() => {
    if (!buddySay) return
    const timer = setTimeout(() => setBuddySay(""), 3200)
    return () => clearTimeout(timer)
  }, [buddySay])

  function addBurst(index, kind, text, icon) {
    const id = `b-${uidRef.current++}`
    const item = { id, index, kind, text, icon }
    setBursts(list => [...list, item])
    setTimeout(() => setBursts(list => list.filter(b => b.id !== id)), 1300)
  }

  function moveBuddyTo(index, pose) {
    const spot = spots[index] || spots[0]
    // stand next to the plot (on the side closer to the middle) and face it, so the plot stays visible
    const onRight = spot.x < 50
    setBuddy(b => ({
      x: onRight ? spot.x + 9 : spot.x - 9,
      y: spot.y - 2,
      facing: onRight ? "left" : "right",
      pose: pose || "graze",
      bounce: b.bounce + 1
    }))
  }

  function plowTile(index) {
    const plot = game.plots[index]
    if (plot.state !== "raw") return
    if (night && !(game.tour > 0)) {
      setBuddySay(`zzz... let ${name} sleep till morning`)
      return
    }
    if (game.stats.energy < 5) {
      setBuddySay("too tired to plow... feed a snack or rest a little?")
      playSfx("oops")
      return
    }
    const isLucky = index === luckyTile
    const bonusCoins = isLucky ? scaleCoins(2, game) : 0
    const bonusXp = (game.wearing.neck === "bandana" ? 1 : 0) + (isLucky ? 4 : 2)
    const nextXp = game.plowXp + bonusXp

    moveBuddyTo(index, "graze")
    playSfx(isLucky ? "sparkle" : "plow")
    addBurst(index, isLucky ? "rich" : "clod", isLucky ? `Rich soil! +${bonusCoins}` : "Plowed!", isLucky ? "images/icons/coin.png" : "images/game/tool-hand.png")
    if (isLucky) setBuddySay("ooh!! rich golden dirt!!")

    onUpdate(g => ({
      coins: g.coins + bonusCoins,
      plowXp: g.plowXp + bonusXp,
      stats: {
        ...g.stats,
        energy: clamp(g.stats.energy - 5),
        clean: clamp(g.stats.clean - 3)
      },
      plots: g.plots.map((pl, i) => (i === index ? { state: "plowed", crop: "rice", growth: 0, watered: false, rich: isLucky } : pl))
    }))
    if (getPlowLevel(nextXp) >= 2) onStamp("plow_pro")
    onCount("plow", 1)
    onTour("plow")
  }

  function plantTile(index, cropId) {
    const plot = game.plots[index]
    const crop = getCrop(cropId)
    if (plot.state !== "plowed") return
    if ((game.inventory[crop.seedKey] || 0) <= 0) {
      setBuddySay(`out of ${crop.seedName.toLowerCase()}! check the store`)
      return
    }
    moveBuddyTo(index, "graze")
    playSfx("plant")
    addBurst(index, "leaf", crop.name, crop.img)

    onUpdate(g => {
      if ((g.inventory[crop.seedKey] || 0) <= 0) return {}
      return {
        inventory: { ...g.inventory, [crop.seedKey]: g.inventory[crop.seedKey] - 1 },
        plots: g.plots.map((pl, i) => (i === index ? { ...pl, state: "planted", crop: crop.id, growth: 0, watered: raining } : pl))
      }
    })
    onCount("plant", 1)
  }

  function waterTile(index) {
    const plot = game.plots[index]
    if (plot.state !== "planted" || plot.growth >= 1 || plot.watered) return
    moveBuddyTo(index, "stand")
    playSfx("splash")
    addBurst(index, "water", "2x speed!", "images/icons/drop.png")
    onUpdate(g => ({
      plots: g.plots.map((pl, i) => (i === index ? { ...pl, watered: true } : pl))
    }))
    onCount("water", 1)
    onStamp("green_thumb")
  }

  function harvestTile(index) {
    const plot = game.plots[index]
    if (plot.state !== "planted" || plot.growth < 1) return
    const crop = getCrop(plot.crop)
    const mult = plot.rich ? 2 : 1
    const coins = scaleCoins(crop.coins * mult, game)
    const foodQty = crop.yieldQty * mult

    moveBuddyTo(index, "stand")
    playSfx(crop.rarity === "legendary" || crop.rarity === "epic" ? "jackpot" : "win")
    addBurst(index, "gold", plot.rich ? `2x +${coins}!` : `+${coins}`, "images/icons/coin.png")
    setBuddySay(plot.rich ? `RICH HARVEST!! +${coins} coins & ${crop.name.toLowerCase()}!!` : `yay!! harvested ${crop.name.toLowerCase()}!`)

    onUpdate(g => {
      const seen = g.collection?.crops || []
      const nextSeen = seen.includes(crop.id) ? seen : [...seen, crop.id]
      return {
        coins: g.coins + coins,
        inventory: { ...g.inventory, [crop.yieldFood]: (g.inventory[crop.yieldFood] || 0) + foodQty },
        collection: { ...g.collection, crops: nextSeen },
        plots: g.plots.map((pl, i) => (i === index ? makePlot() : pl)),
        diary: addDiary(g, `harvested ${crop.name.toLowerCase()} on the farm${plot.rich ? " (rich golden soil!)" : ""}!`)
      }
    })
    onStamp("rice_baron")
    onCount("harvest", 1)
    if (plot.rich) onStamp("golden_crop")
  }

  function useToolOn(index) {
    setInspected(index)
    if (index >= maxPlots) {
      setBuddySay(nextFarmTier ? `expand farm for ${nextFarmTier.cost}c to unlock +3 plots!` : "locked plot")
      playSfx("click")
      return
    }
    const plot = game.plots[index]
    // smart convenience: clicking a ripe tile always harvests it unless holding plow on raw
    if (plot.state === "planted" && plot.growth >= 1 && tool !== "inspect") {
      harvestTile(index)
      return
    }
    if (tool === "plow") plowTile(index)
    else if (tool === "seed") plantTile(index, seedCrop)
    else if (tool === "water") waterTile(index)
    else if (tool === "harvest") harvestTile(index)
  }

  function waterAll() {
    const dry = game.plots.slice(0, maxPlots).filter(pl => pl.state === "planted" && pl.growth < 1 && !pl.watered).length
    if (dry === 0) return
    playSfx("splash")
    onUpdate(g => ({
      plots: g.plots.map((pl, i) => (i < maxPlots && pl.state === "planted" && pl.growth < 1 ? { ...pl, watered: true } : pl))
    }))
    onCount("water", dry)
    onStamp("green_thumb")
    setBuddySay("all watered! growing 2x faster now")
  }

  function harvestAll() {
    const ready = game.plots.slice(0, maxPlots).map((pl, i) => (pl.state === "planted" && pl.growth >= 1 ? i : -1)).filter(i => i >= 0)
    if (ready.length === 0) return
    let totalCoins = 0
    let anyRich = false
    const foodAdds = {}
    ready.forEach(i => {
      const pl = game.plots[i]
      const crop = getCrop(pl.crop)
      const mult = pl.rich ? 2 : 1
      if (pl.rich) anyRich = true
      const earned = scaleCoins(crop.coins * mult, game)
      totalCoins += earned
      foodAdds[crop.yieldFood] = (foodAdds[crop.yieldFood] || 0) + crop.yieldQty * mult
      addBurst(i, "gold", `+${earned}`, "images/icons/coin.png")
    })
    playSfx("win")
    setBuddySay(`WHOA!! harvested ${ready.length} crops for +${totalCoins} coins!!`)
    onUpdate(g => {
      const inv = { ...g.inventory }
      for (const k in foodAdds) inv[k] = (inv[k] || 0) + foodAdds[k]
      const seen = new Set(g.collection?.crops || [])
      ready.forEach(i => seen.add(getCrop(g.plots[i].crop).id))
      return {
        coins: g.coins + totalCoins,
        inventory: inv,
        collection: { ...g.collection, crops: Array.from(seen) },
        plots: g.plots.map((pl, i) => (i < maxPlots && pl.state === "planted" && pl.growth >= 1 ? makePlot() : pl)),
        diary: addDiary(g, `big harvest day!! ${ready.length} crops brought in ${totalCoins} coins.`)
      }
    })
    onStamp("rice_baron")
    onCount("harvest", 1)
    if (anyRich) onStamp("golden_crop")
  }

  // [AI ASSISTED BELOW] drag-to-farm across multiple tiles smoothly using pointer events
  function tileDown(index) {
    sweeping.current = true
    seenTiles.current = new Set([index])
    useToolOn(index)
  }

  function tileEnter(index) {
    setInspected(index)
    if (!sweeping.current || seenTiles.current.has(index)) return
    seenTiles.current.add(index)
    useToolOn(index)
  }

  React.useEffect(() => {
    function stopSweep() {
      sweeping.current = false
      seenTiles.current.clear()
    }
    window.addEventListener("pointerup", stopSweep)
    return () => window.removeEventListener("pointerup", stopSweep)
  }, [])
  // [END AI ASSISTED]

  const readyCount = readyPlots(game)
  const dryCount = game.plots.slice(0, maxPlots).filter(pl => pl.state === "planted" && pl.growth < 1 && !pl.watered).length
  const farmMult = getMultipliers(game)
  const pouchCrops = CROPS.filter(c => !c.crateOnly || (game.inventory[c.seedKey] || 0) > 0)
  const energyPct = Math.round(game.stats.energy)
  const energyLevel = energyPct < 25 ? "low" : (energyPct < 50 ? "mid" : "ok")

  let infoText = `Plots: ${maxPlots}/18 active • Plow glowing soil for 2x yield! Coin mult: ${farmMult.coins.toFixed(2)}x`
  if (inspected !== null) {
    if (inspected >= maxPlots) {
      infoText = nextFarmTier
        ? `Tile ${inspected + 1}: Locked terrace plot! Expand to ${nextFarmTier.plots} plots for ${nextFarmTier.cost} coins.`
        : `Tile ${inspected + 1}: Locked plot.`
    } else if (game.plots[inspected]) {
      const pl = game.plots[inspected]
      if (pl.state === "raw") {
        infoText = inspected === luckyTile
          ? `Tile ${inspected + 1}: Glowing rich earthworm patch! Plow here for 2x yield.`
          : `Tile ${inspected + 1}: Wild grass. Use Plow to carve furrows (-5 energy).`
      } else if (pl.state === "plowed") {
        infoText = `Tile ${inspected + 1}: Fresh ${pl.rich ? "rich golden " : ""}furrows! Pick a seed packet below to plant.`
      } else if (pl.state === "planted") {
        const crop = getCrop(pl.crop)
        const pay = scaleCoins(crop.coins * (pl.rich ? 2 : 1), game)
        if (pl.growth >= 1) infoText = `Tile ${inspected + 1}: ${crop.name} (${RARITIES[crop.rarity]?.label}) is ripe! Click to harvest +${pay} coins.`
        else infoText = `Tile ${inspected + 1}: ${crop.name} • ${timeLeft(pl, raining, farmMult.growth)} left${pl.watered || raining ? " (2x watered!)" : " — water for 2x speed!"}`
      }
    }
  }

  const buddyFlipped = buddy.facing === "right"
  // the hint changes with the tool you're holding, so it never gets stale
  const openPlots = game.plots.slice(0, maxPlots)
  const rawCount = openPlots.filter(pl => pl.state === "raw").length
  const plowedCount = openPlots.filter(pl => pl.state === "plowed").length
  let toolHint = "tap a plot to see how it's doing"
  if (tool === "plow") toolHint = rawCount > 0 ? "tap a grassy plot and i'll plow it!" : "all plowed! pick a seed packet below"
  else if (tool === "seed") toolHint = plowedCount > 0 ? `tap plowed dirt to plant ${getCrop(seedCrop).name.toLowerCase()}` : "plow some dirt first, then plant"
  else if (tool === "water") toolHint = dryCount > 0 ? "tap a thirsty sprout to water it" : "nothing needs water right now"
  else if (tool === "harvest") toolHint = "nothing's ripe yet... soon!"
  let speech = buddySay || (raining ? "rain waters the whole farm for free!!" : (readyCount > 0 ? `${readyCount} ${readyCount === 1 ? "crop is" : "crops are"} ready to harvest!!` : toolHint))
  if (night && !(game.tour > 0) && !buddySay) speech = "zzz... (crops still grow overnight)"

  return (
    <div className="field-view">
      <div className="field-bar">
        <button className="btn back-btn" onClick={onBack}>&larr; Back to yard</button>
        <h2 className="field-title">
          <img src="images/game/rice-ready.png" alt="" className="pixel" />Palayan Farm
        </h2>
        <div className="field-stats">
          <CoinCounter coins={game.coins} />
          <span className="field-level">
            Farm lv.{level}
            <span className="xp-bar" role="progressbar" aria-label="Farm xp" aria-valuenow={xpInLevel} aria-valuemin="0" aria-valuemax="40"><span style={{ width: `${(xpInLevel / 40) * 100}%` }}></span></span>
          </span>
          <span className={`field-energy need-${energyLevel}`}>
            <img src="images/game/pixel-energy.png" alt="" className="pixel" />
            <span>Energy</span>
            <span className="need-bar energy-bar" role="progressbar" aria-label="Carabao energy" aria-valuenow={energyPct} aria-valuemin="0" aria-valuemax="100">
              <span style={{ width: `${energyPct}%` }}></span>
            </span>
            <strong>{energyPct}</strong>
          </span>
        </div>
      </div>

      <div className="terrace-world">
        <div className="farm-inspector" aria-live="polite">
          <span>{infoText}</span>
          <span className="farm-quick">
            {nextFarmTier && (
              <button className="btn btn-small" disabled={game.coins < nextFarmTier.cost} onClick={() => onUpgrade("farm")}>
                +3 plots ({nextFarmTier.cost}c)
              </button>
            )}
            {dryCount > 0 && <button className="btn btn-small" onClick={waterAll}>Water all ({dryCount})</button>}
            {readyCount > 0 && <button className="btn btn-small btn-yellow" onClick={harvestAll}>Harvest all ({readyCount})</button>}
          </span>
        </div>

        {studyBadge}

        <div className="terrace-scene">
          <div className="terrace-map">
            {/* hagdan-hagdang palayan: 3 stone terrace steps, the plots sit on top */}
            <div className="field-gutters art" aria-hidden="true"></div>
            <div className="field-ground art" aria-hidden="true"></div>
            <img src="images/game/pixel-field-terraces.png" alt="" className="pixel art field-backdrop" draggable="false" />

            {game.plots.slice(0, 18).map((plot, index) => {
              const locked = index >= maxPlots
              const spot = spots[index]
              const crop = getCrop(plot.crop)
              const isReady = !locked && plot.state === "planted" && plot.growth >= 1
              const isLucky = !locked && plot.state === "raw" && index === luckyTile
              const tileBursts = bursts.filter(b => b.index === index)

              return (
                <button
                  key={index}
                  className={[
                    "farm-tile",
                    locked ? "is-locked" : `tile-${plot.state}`,
                    !locked && plot.rich ? "is-rich" : "",
                    !locked && (plot.watered || (plot.state === "planted" && raining)) ? "is-watered" : "",
                    isReady ? "is-ready" : "",
                    isLucky ? "is-lucky" : "",
                    inspected === index ? "is-inspected" : ""
                  ].join(" ")}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  onPointerDown={() => tileDown(index)}
                  onPointerEnter={() => tileEnter(index)}
                  onFocus={() => setInspected(index)}
                  aria-label={locked ? `Farm tile ${index + 1}, locked` : `Farm tile ${index + 1}, ${plot.state === "planted" ? `${crop.name}, ${isReady ? "ready to harvest" : timeLeft(plot, raining, farmMult.growth) + " left"}` : plot.state}`}
                >
                  <img src={plotTile(plot, locked, raining)} alt="" className="pixel art plot-img" draggable="false" />
                  {/* gold sparkles: rich soil stays sparkly, the lucky wild patch blinks */}
                  {(isLucky || (!locked && plot.rich)) && (
                    <img src="images/game/pixel-plot-rich.png" alt="" className={`pixel plot-img plot-sparkle ${isLucky ? "is-lucky" : ""}`} draggable="false" />
                  )}
                  {isReady && !isRiceCrop(plot.crop) && (
                    <span className="crop-art" aria-hidden="true">
                      <img src={crop.img} alt="" className="pixel art" />
                    </span>
                  )}
                  {!locked && plot.state === "planted" && plot.growth < 1 && (
                    <span className="tile-meter"><span style={{ width: `${Math.round(plot.growth * 100)}%` }}></span></span>
                  )}
                  {tileBursts.map(b => (
                    <span key={b.id} className={`popup tile-burst burst-${b.kind}`} aria-hidden="true">
                      {b.icon && <img src={b.icon} alt="" className="pixel" />}{b.text}
                    </span>
                  ))}
                </button>
              )
            })}

            {/* the carabao actually stands and works inside the farm */}
            <div
              className={`farm-buddy ${buddy.bounce ? "is-working" : ""}`}
              style={{ left: `${buddy.x}%`, top: `${buddy.y}%` }}
            >
              <div className="carabao-bounce is-bouncing" key={buddy.bounce} aria-hidden="true">
                <div className="carabao-flip art" style={{ transform: buddyFlipped ? "scaleX(-1)" : "none" }}>
                  <CarabaoFigure age={getStage(game.daysCared).age} coat={game.look?.coat} poseName={night && !(game.tour > 0) ? "lie" : buddy.pose} wearing={game.wearing} dirt={100 - game.stats.clean} foam={0} />
                </div>
              </div>
              <p className="speech farm-speech">{speech}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dock farm-dock window">
        <div className="dock-tools" role="toolbar" aria-label="Farm tools">
          <button className={`tool-btn ${tool === "plow" ? "is-on" : ""}`} aria-pressed={tool === "plow"} onClick={() => { setTool("plow"); playSfx("click") }}>
            <img src="images/game/tool-hand.png" alt="" className="pixel" />Plow
          </button>
          <button className={`tool-btn ${tool === "water" ? "is-on" : ""}`} aria-pressed={tool === "water"} onClick={() => { setTool("water"); playSfx("click") }}>
            <img src="images/icons/drop.png" alt="" className="pixel" />Water
          </button>
          <button className={`tool-btn ${tool === "harvest" ? "is-on" : ""}`} aria-pressed={tool === "harvest"} onClick={() => { setTool("harvest"); playSfx("click") }}>
            <img src="images/game/rice-ready.png" alt="" className="pixel" />Harvest
          </button>
          <button className={`tool-btn ${tool === "inspect" ? "is-on" : ""}`} aria-pressed={tool === "inspect"} onClick={() => { setTool("inspect"); playSfx("click") }}>
            <img src="images/icons/book.png" alt="" className="pixel" />Check
          </button>
        </div>

        <div className="dock-food">
          <p className="food-bag-title">Seed pouch <span>(pick &amp; tap plowed dirt)</span></p>
          <div className="food-items seed-scroll">
            {pouchCrops.map(crop => {
              const count = game.inventory[crop.seedKey] || 0
              const picked = tool === "seed" && seedCrop === crop.id
              return (
                <button
                  key={crop.id}
                  className={`food-item seed-btn rarity-border-${crop.rarity} ${picked ? "is-picked" : ""}`}
                  onClick={() => { setSeedCrop(crop.id); setTool("seed"); playSfx("click") }}
                  aria-pressed={picked}
                  aria-label={`${crop.name}, ${count} ${count === 1 ? "seed" : "seeds"}`}
                  title={`${crop.name} (${RARITIES[crop.rarity]?.label}: ${crop.note})`}
                >
                  <img src={crop.img} alt="" className="pixel" />
                  <span className="food-count">{count}</span>
                  <span className="seed-time">{crop.hours < 1 ? `${Math.round(crop.hours * 60)}m` : `${crop.hours}h`}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
