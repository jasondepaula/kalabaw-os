// farm.jsx = the yard. this is the desktop wallpaper now: the farm scene, the needs bar (hud),
// the rice paddy edge, and the care dock (tools + food bag).

// the scene is built on a 240 x 120 "pixel" grid (same size as the background picture),
// then everything is placed with percentages so it scales with the screen.
const SCENE_W = 240
const SCENE_H = 120

// how far back the 2nd herd carabao stands (the active one stands at 108, the pit starts at 92)
const MATE_Y = 91

const SPOTS = {
  pit: 176,       // middle of the mud pit
  pump: 196,      // where they stand to get rinsed
  bed: 96         // where they sleep at night (clear of mailbox and mud pit)
}

// each age has its own pixel art (drawn in mockups/pixel-carabao, made into pngs by export.html).
// numbers are in scene pixels: size of the picture + where the hat, face, neck and back go
// (with how wide they are), the eye and tail boxes [x, y, w, h], and the head for the speech bubble.
// every picture faces left.
const POSES_BY_AGE = {
  calf: {
    stand: { img: "images/game/pixel-carabao-stand-calf.png", w: 42, h: 31, head: [-1, -2], headW: 25, face: [2, 6], faceW: 17, neck: [14, 17], neckW: 16, back: [22, 6], backW: 16, eye: [6, 10, 3, 4], tail: [38, 9, 5, 16], tailImg: "images/game/pixel-tail-stand-calf.png", headX: 9, headTop: 4 },
    graze: { img: "images/game/pixel-carabao-graze-calf.png", w: 44, h: 28, head: [-1, 3], headW: 25, face: [3, 11], faceW: 17, neck: [15, 23], neckW: 16, back: [25, 2], backW: 16, eye: [7, 15, 3, 4], tail: [41, 5, 5, 17], tailImg: "images/game/pixel-tail-graze-calf.png", headX: 9, headTop: 10 },
    lie: { img: "images/game/pixel-carabao-lie-calf.png", w: 49, h: 23, head: [-1, -2], headW: 25, face: [3, 8], faceW: 17, neck: [14, 17], neckW: 16, back: [24, 7], backW: 16, eye: null, tail: null, headX: 12, headTop: 4 }
  },
  young: {
    stand: { img: "images/game/pixel-carabao-stand-young.png", w: 46, h: 35, head: [0, 0], headW: 21, face: [2, 7], faceW: 14, neck: [13, 17], neckW: 13, back: [23, 5], backW: 19, eye: [6, 11, 3, 3], tail: [42, 8, 6, 20], tailImg: "images/game/pixel-tail-stand-young.png", headX: 12, headTop: 6 },
    graze: { img: "images/game/pixel-carabao-graze-young.png", w: 48, h: 33, head: [0, 9], headW: 21, face: [2, 16], faceW: 14, neck: [13, 25], neckW: 13, back: [26, 3], backW: 19, eye: [6, 20, 3, 3], tail: [45, 6, 6, 20], tailImg: "images/game/pixel-tail-graze-young.png", headX: 13, headTop: 15 },
    lie: { img: "images/game/pixel-carabao-lie-young.png", w: 55, h: 24, head: [0, 0], headW: 21, face: [2, 7], faceW: 14, neck: [13, 16], neckW: 13, back: [26, 6], backW: 19, eye: null, tail: null, headX: 16, headTop: 6 }
  },
  grown: {
    stand: { img: "images/game/pixel-carabao-stand-grown.png", w: 51, h: 44, head: [-1, 5], headW: 22, face: [3, 12], faceW: 15, neck: [13, 22], neckW: 14, back: [25, 9], backW: 22, eye: [7, 16, 2, 2], tail: [47, 13, 7, 23], tailImg: "images/game/pixel-tail-stand-grown.png", headX: 15, headTop: 11 },
    graze: { img: "images/game/pixel-carabao-graze-grown.png", w: 54, h: 37, head: [-1, 11], headW: 22, face: [3, 18], faceW: 15, neck: [13, 28], neckW: 14, back: [28, 2], backW: 22, eye: [7, 22, 2, 2], tail: [50, 6, 7, 23], tailImg: "images/game/pixel-tail-graze-grown.png", headX: 16, headTop: 17 },
    lie: { img: "images/game/pixel-carabao-lie-grown.png", w: 62, h: 32, head: [-1, 5], headW: 22, face: [2, 13], faceW: 15, neck: [13, 22], neckW: 14, back: [28, 11], backW: 22, eye: null, tail: null, headX: 20, headTop: 11 }
  }
}

// outfit layers are a bit bigger than the carabao picture (room for tall hats and wings).
// same numbers as WEAR_PAD in mockups/pixel-carabao/sprites.js
const WEAR_PAD = { left: 8, top: 14, right: 4, bottom: 2 }

// coat color per age (the blinking eyelid gets painted in it)
const COATS = { calf: "#706766", young: "#5a5559", grown: "#4b484f" }

function getPose(poseName, age, coat) {
  const base = POSES_BY_AGE[age || "grown"][poseName]
  if (!coat || coat === "classic") return base
  const suffix = `-${coat}.png`
  return {
    ...base,
    img: base.img.replace(".png", suffix),
    tailImg: base.tailImg ? base.tailImg.replace(".png", suffix) : undefined
  }
}

// fireflies at night (x, y in scene pixels)
const FIREFLIES = [[28, 62], [74, 76], [122, 64], [150, 84], [212, 66], [98, 92]]

// turns scene pixels into a percent of the scene
function pctX(x) {
  return (x / SCENE_W) * 100 + "%"
}
function pctY(y) {
  return (y / SCENE_H) * 100 + "%"
}


// ---------- the hud (needs bars + coins in the corner) ----------

function NeedBar({ label, icon, value, cap }) {
  let level = "ok"
  if (value < 25) level = "low"
  else if (value < 50) level = "mid"
  const rounded = Math.round(value)
  return (
    <div className={`need need-${level}`}>
      <span className="need-label">
        <img src={icon} alt="" className="pixel" /><span className="need-name">{label}</span>
      </span>
      <span className="need-bar" role="progressbar" aria-label={label} aria-valuenow={rounded} aria-valuemin="0" aria-valuemax="100">
        <span style={{ width: `${value}%` }}></span>
        {cap < 100 && <i className="need-cap" style={{ left: `${cap}%` }} title={`Can't go past ${cap} until hunger, clean and cool go up`}></i>}
      </span>
      <span className="need-number">{rounded}</span>
    </div>
  )
}

// coin counter that shows a little "+5" and plays the coin sound when coins go up
function CoinCounter({ coins }) {
  const last = React.useRef(coins)
  const [gain, setGain] = React.useState(null)

  React.useEffect(() => {
    const diff = coins - last.current
    last.current = coins
    if (diff > 0) {
      setGain({ amount: diff, id: Date.now() })
      playSfx("coin")
    }
  }, [coins])

  React.useEffect(() => {
    if (!gain) return
    const timer = setTimeout(() => setGain(null), 1300)
    return () => clearTimeout(timer)
  }, [gain])

  return (
    <span className="hud-coins">
      <img src="images/icons/coin.png" alt="" className="pixel" />
      <strong>{coins}</strong> coins
      {gain && <span key={gain.id} className="coin-gain" aria-hidden="true">+{gain.amount}</span>}
    </span>
  )
}

function Hud({ game, mood, onHelp, onBuddy, onSwitchCarabao, onAdoptMate }) {
  const [open, setOpen] = React.useState(false)
  const stage = getStage(game.daysCared)
  const hearts = getHearts(game)
  const wishes = game.wishes?.list || []
  const wishesLeft = wishes.filter(w => !w.done).length
  const mate = game.herd?.[0] || null
  const activeCoat = game.look?.coat || "classic"
  const canUnlockMate = !mate && (game.daysCared || 1) >= HERD_UNLOCK_DAY
  const daysLeft = Math.max(0, HERD_UNLOCK_DAY - (game.daysCared || 1))

  return (
    <div className={open ? "hud window is-open" : "hud window"}>
      <div className="titlebar hud-titlebar">
        <img src={getPose("stand", stage.age, activeCoat).img} alt="" className="title-icon pixel" />
        <strong className="title-text hud-name">{game.name || "New friend"}</strong>
        <button className="title-btn hud-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? "Less" : "More"}
        </button>
        <button className="title-btn hud-help" onClick={onHelp} aria-label="Keyboard controls" title="Keyboard controls (?)">?</button>
      </div>
      <div className="hud-body">
        {mate && (
          <div className="hud-herd" role="group" aria-label="Switch active carabao">
            <span className="hud-herd-chip is-active">
              <img src={getPose("stand", stage.age, activeCoat).img} alt="" className="pixel" />
              <span>{game.name}</span>
            </span>
            <button type="button" className="hud-herd-chip" onClick={() => onSwitchCarabao(mate.id)} title={`Switch to ${mate.name}`}>
              <img src={getPose("stand", getStage(mate.daysCared).age, mate.look?.coat).img} alt="" className="pixel" />
              <span>Switch: {mate.name}</span>
            </button>
          </div>
        )}
        <div className="hud-top">
          <span className="hud-chip">{stage.name}</span>
          <CoinCounter coins={game.coins} />
          <span className="hud-chip hud-mood">{mood.label}</span>
          <button className="hud-chip hud-hearts" onClick={onBuddy} title="Friendship hearts and wishes">
            <img src="images/icons/heart.png" alt="" className="pixel" />{hearts}/{MAX_HEARTS}
            {wishesLeft > 0 && <span className="hud-wish-dot">{wishesLeft} {wishesLeft === 1 ? "wish" : "wishes"}</span>}
          </button>
          {canUnlockMate && onAdoptMate && (
            <button type="button" className="hud-chip hud-adopt-mate" onClick={onAdoptMate}>
              + 2nd kalabaw!
            </button>
          )}
        </div>
        <div className="needs">
          <NeedBar label="Hunger" icon="images/icons/grass.png" value={game.stats.hunger} />
          <NeedBar label="Clean" icon="images/game/tool-brush.png" value={game.stats.clean} />
          <NeedBar label="Cool" icon="images/icons/drop.png" value={game.stats.cool} />
          <NeedBar label="Energy" icon="images/game/pixel-energy.png" value={game.stats.energy} />
          <NeedBar label="Happy" icon="images/icons/heart.png" value={game.stats.happy} cap={happyCap(game)} />
        </div>
        {open && (
          <p className="hud-extra">
            Plow lv.{getPlowLevel(game.plowXp)}. Tip: hold {game.name || "kalabaw"} to dress up!
            {!mate && !canUnlockMate && ` (Day ${HERD_UNLOCK_DAY} unlocks a 2nd carabao — ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left!)`}
          </p>
        )}
      </div>
    </div>
  )
}

// top action bar for gifts, mystery boxes, outfits and active boosts
function ActionsBar({ boosts, playGiftLeft, playGiftReady, boxCount, nightAwakeSec, onTuckIn, onOpenGifts, onOpenCloset }) {
  return (
    <div className="actions-bar window" role="toolbar" aria-label="Rewards and wardrobe">
      <div className="actions-bar-row">
        <button className={`gift-hud-chip ${playGiftReady ? "is-ready" : ""}`} onClick={() => onOpenGifts("free")}>
          <PixelGraphic name="gift" />
          <span>{playGiftReady ? "Free gift!" : (playGiftLeft !== null ? `Gift ${formatClockSec(playGiftLeft)}` : "Gifts")}</span>
        </button>
        <button className={`gift-hud-chip box-hud-chip ${boxCount > 0 ? "is-ready" : ""}`} onClick={() => onOpenGifts("crates")} title="Open Mystery Boxes">
          <PixelGraphic name="crate_gold" />
          <span>Boxes ({boxCount})</span>
        </button>
        <button className="gift-hud-chip dress-hud-chip" onClick={onOpenCloset} title="Dress up your kalabaw">
          <PixelGraphic name="crown" />
          <span>Dress up</span>
        </button>
      </div>
      {(boosts.happyBonus || boosts.coinsActive || boosts.growthActive || boosts.luckActive || nightAwakeSec > 0) && (
        <div className="actions-bar-buffs">
          {boosts.happyBonus && <span className="hud-buff-chip" title="80+ happy: +15% coins, +10% crop growth"><img src="images/icons/heart.png" alt="" className="pixel" />Happy bonus</span>}
          {boosts.coinsActive && <span className="hud-buff-chip"><PixelGraphic name="bolt" />2x Coins</span>}
          {boosts.growthActive && <span className="hud-buff-chip"><PixelGraphic name="clover" />2x Growth</span>}
          {boosts.luckActive && <span className="hud-buff-chip"><PixelGraphic name="clover" />2x Luck</span>}
          {nightAwakeSec > 0 && (
            <button type="button" className="hud-buff-chip hud-awake-btn" onClick={onTuckIn} title="Tuck back into bed">
              <PixelGraphic name="moon" />Awake {formatClockSec(nightAwakeSec)} &bull; Tuck in
            </button>
          )}
        </div>
      )}
    </div>
  )
}


// ---------- the carabao picture (used in the yard and the store's try on) ----------

function CarabaoFigure({ age, poseName, coat, wearing, dirt, foam, studying, perch }) {
  const pose = getPose(poseName, age, coat)
  const coatHex = getCoatInfo(coat).hex[age || "grown"] || COATS[age || "grown"]
  const head = wearing?.head ? OUTFITS.find(o => o.id === wearing.head) : null
  const neck = wearing?.neck ? OUTFITS.find(o => o.id === wearing.neck) : null
  const face = wearing?.face ? OUTFITS.find(o => o.id === wearing.face) : null
  const back = wearing?.back ? OUTFITS.find(o => o.id === wearing.back) : null
  const hasLegendary = [head, neck, face, back].some(o => o && o.rarity === "legendary")
  const mask = { WebkitMaskImage: `url(${pose.img})`, maskImage: `url(${pose.img})` }

  return (
    <>
      {hasLegendary && <span className="legendary-shine" aria-hidden="true"></span>}
      <img src={pose.img} alt="" className="pixel carabao-img" draggable="false" />
      {/* pure css blinking eye + tail flick overlays */}
      {pose.eye && (
        <span
          className="carabao-blink"
          style={{
            left: (pose.eye[0] / pose.w) * 100 + "%",
            top: (pose.eye[1] / pose.h) * 100 + "%",
            width: (pose.eye[2] / pose.w) * 100 + "%",
            height: (pose.eye[3] / pose.h) * 100 + "%",
            backgroundColor: coatHex
          }}
          aria-hidden="true"
        ></span>
      )}
      {pose.tail && (
        <img
          src={pose.tailImg}
          alt=""
          className="pixel carabao-tail"
          draggable="false"
          style={{
            left: (pose.tail[0] / pose.w) * 100 + "%",
            top: (pose.tail[1] / pose.h) * 100 + "%",
            width: (pose.tail[2] / pose.w) * 100 + "%",
            height: (pose.tail[3] / pose.h) * 100 + "%"
          }}
        />
      )}
      {/* [AI ASSISTED BELOW] mud + soap foam only show on top of the carabao using css mask-image */}
      <span className="mud-layer" style={{ opacity: dirt > 25 ? Math.min(0.7, (dirt - 25) / 70) : 0, ...mask }}></span>
      <span className="mud-layer mud-heavy" style={{ opacity: dirt > 60 ? ((dirt - 60) / 40) * 0.75 : 0, ...mask }}></span>
      <span className="foam-layer" style={{ opacity: foam || 0, ...mask }}></span>
      {/* [END AI ASSISTED] */}
      {/* outfits: each one is a see-through picture drawn to fit this exact age + pose */}
      {[back, neck, head, face].map(item => item && (
        <img key={item.slot} src={`images/game/wear/${item.id}-${poseName}-${age || "grown"}.png`} alt="" className="pixel wear-layer" draggable="false"
          style={{ left: (-WEAR_PAD.left / pose.w) * 100 + "%", top: (-WEAR_PAD.top / pose.h) * 100 + "%", width: ((pose.w + WEAR_PAD.left + WEAR_PAD.right) / pose.w) * 100 + "%" }} />
      ))}
      {perch && (
        <img src={perch.img} alt="" className="pixel perch-visitor"
          style={{ left: ((pose.back[0] + pose.backW * 0.3) / pose.w) * 100 + "%", top: ((pose.back[1] - perch.h + 2) / pose.h) * 100 + "%", width: (perch.w / pose.w) * 100 + "%" }} />
      )}
      {studying && (
        <span className="study-glasses"
          style={{ left: (pose.face[0] / pose.w) * 100 + "%", top: ((pose.face[1] + 3) / pose.h) * 100 + "%", width: (pose.faceW / pose.w) * 100 + "%" }}
          aria-hidden="true"></span>
      )}
    </>
  )
}


// ---------- the rice paddy along the bottom of the yard (goes to the farm) ----------

function PaddyEdge({ game, onOpen }) {
  const ready = readyPlots(game)
  const max = getPlotCount(game)

  return (
    <button className="paddy-edge" onClick={onOpen} aria-label={ready > 0 ? `Go to the farm, ${ready} ready to harvest` : "Go to the farm"}>
      <span className="paddy-tab">Palayan (farm) &rarr;</span>
      <span className="paddy-plots" aria-hidden="true">
        {game.plots.slice(0, max).map((plot, index) => (
          <span key={index} className={`paddy-plot paddy-${plot.state} ${plot.growth >= 1 ? "is-ready" : ""}`}>
            {plotPicture(plot) && <img src={plotPicture(plot)} alt="" className="pixel" />}
          </span>
        ))}
      </span>
      {ready > 0 && <span className="paddy-sign">{ready} ready!</span>}
      {ready > 0 && <span className="butterfly" aria-hidden="true"><span></span></span>}
    </button>
  )
}


// ---------- the yard ----------

// dev menu: see DEV_ACTIONS entries in dev.jsx
function FarmStage({ game, weather, isNight, tour, adopting, tryOn, say, radioOn, studying, activeReminder, deepSleep, minigame, trickCmd, decorateCmd, devVisitorCmd, onWakeRequest, onDreamClick, onRelEvent, onUpdate, onCount, onTour, onStamp, onOpen, onCollectMail, onHelp }) {
  const [tool, setTool] = React.useState("hand")
  const [carabao, setCarabao] = React.useState(() => ({ x: game.name ? 118 : -30, facing: "right", pose: "stand" }))
  const [mateState, setMateState] = React.useState(() => ({ x: 136, facing: "left", pose: "stand", emote: "" }))
  const [busy, setBusy] = React.useState("")      // "", "walking", "wallow", "pump", "eating", "playing"
  const [bubble, setBubble] = React.useState("")
  const [particles, setParticles] = React.useState([])
  const [popups, setPopups] = React.useState([])
  const [dragging, setDragging] = React.useState(false)
  const [near, setNear] = React.useState("")       // "pit" or "pump" while you drag them close
  const [walkTime, setWalkTime] = React.useState(0)
  const [bounce, setBounce] = React.useState(0)
  const [foam, setFoam] = React.useState(0)
  const [ball, setBall] = React.useState({ x: 136, turns: 0, time: 0 })
  const [foodDrag, setFoodDrag] = React.useState(null)
  const [lit, setLit] = React.useState([])
  const [dreamPop, setDreamPop] = React.useState(false)
  const [visitor, setVisitor] = React.useState(null)   // who's visiting right now: { id, x, y, key }
  const [decorating, setDecorating] = React.useState(false)
  const [decorPick, setDecorPick] = React.useState("")  // which decoration you're about to place
  const sceneRef = React.useRef(null)
  const carabaoRef = React.useRef(null)
  const emoteTimer = React.useRef(null)

  const mate = (game.herd && game.herd[0]) || null
  const relInfo = getRelInfo(game)
  const relEventReady = !!(mate && ((game.rel?.pendingEvent) || ((game.rel?.score || 0) >= 100 && !game.rel?.milestoneChosen)))

  function flashMateEmote(kind) {
    setMateState(m => ({ ...m, emote: kind }))
    clearTimeout(emoteTimer.current)
    emoteTimer.current = setTimeout(() => setMateState(m => ({ ...m, emote: "" })), 3200)
  }

  // refs always have the newest value, even inside old timers
  const posRef = React.useRef(carabao.x)
  posRef.current = carabao.x
  const cleanRef = React.useRef(game.stats.clean)
  cleanRef.current = game.stats.clean
  const foamTimer = React.useRef(null)
  const lastScrubSound = React.useRef(0)
  const uidRef = React.useRef(1)

  const name = game.name || "your kalabaw"
  const p = pronounsFor(game)
  const mood = getMood(game, weather)
  const stage = getStage(game.daysCared)
  // keep a newly adopted calf awake until the 3 first-day tips are done
  const sleeping = mood.key === "sleeping" && tour === 0
  const raining = isRaining(weather)
  const feels = weather ? weather.feelsLikeTemperature?.degrees : 70
  const pitLvl = game.upgrades?.pit || 1
  const pumpLvl = game.upgrades?.pump || 1
  const kuboLvl = game.upgrades?.kubo || 1
  const yardLvl = game.upgrades?.yard || 1
  const mailCount = game.mail?.length || 0

  // every action timer goes in this list so we can cancel them all at once
  // (like when night comes in the middle of a walk)
  const timers = React.useRef([])
  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.current = timers.current.filter(t => t !== id)
      fn()
    }, ms)
    timers.current.push(id)
  }
  function clearTimers() {
    timers.current.forEach(id => clearTimeout(id))
    timers.current = []
  }
  React.useEffect(() => () => {
    clearTimers()
    clearTimeout(emoteTimer.current)
  }, [])

  // the speech bubble goes back to the mood line after a few seconds
  React.useEffect(() => {
    if (!bubble) return
    const timer = setTimeout(() => setBubble(""), Math.max(3500, bubble.length * 70))
    return () => clearTimeout(timer)
  }, [bubble])

  // go to bed at night (and cancel whatever they were doing)
  React.useEffect(() => {
    if (sleeping) {
      clearTimers()
      setBusy("")
      setWalkTime(0)
      setDragging(false)
      setVisitor(null)
      setCarabao({ x: SPOTS.bed, facing: "left", pose: "lie" })
    } else if (carabao.pose === "lie" && busy === "") {
      setCarabao(c => ({ ...c, pose: "stand" }))
    }
  }, [sleeping])

  // [AI ASSISTED BELOW] periodic floating dream thought bubble while sleeping (setInterval/setTimeout)
  React.useEffect(() => {
    if (!sleeping || !game.name) {
      setDreamPop(false)
      return
    }
    const first = setTimeout(() => setDreamPop(true), 2200)
    const cycle = setInterval(() => {
      setDreamPop(true)
      later(() => setDreamPop(false), 6200)
    }, 10500)
    return () => {
      clearTimeout(first)
      clearInterval(cycle)
    }
  }, [sleeping, game.name])
  // [END AI ASSISTED]

  // a brand new calf trots in from the left side
  React.useEffect(() => {
    if (game.name || sleeping) return
    later(() => walkTo(110, () => {
      setBusy("")
      setBubble("hi!! i just got here... who am i?")
      doBounce()
    }), 500)
  }, [])

  // say what they said in the talk window too (skip old lines when the yard comes back)
  const lastSay = React.useRef(say ? say.id : null)
  React.useEffect(() => {
    if (!say || say.id === lastSay.current) return
    lastSay.current = say.id
    let line = say.text
    if (line.length > 80) {
      const cut = line.slice(0, 77).replace(/\s+\S*$/, "")
      line = (cut.length >= 40 ? cut : line.slice(0, 77)) + "..."
    }
    setBubble(line)
    doBounce()
    if (say.sparkle) addParticles("sparkle", posRef.current, 70, 10)
  }, [say])

  // happy hop right after you adopt them (only the first time they get a name)
  const hadName = React.useRef(game.name !== "")
  React.useEffect(() => {
    if (!game.name || hadName.current) return
    hadName.current = true
    if (posRef.current < 0) setCarabao(c => ({ ...c, x: 110 }))
    addParticles("heart", posRef.current, 66, 6)
    doBounce()
  }, [game.name])

  // [AI ASSISTED BELOW] yard visitors: checks every 5 seconds if it's time for someone to stop by (setInterval)
  const visitorRef = React.useRef(null)
  visitorRef.current = visitor
  const gameNowRef = React.useRef(game)
  gameNowRef.current = game
  // testing helper: add ?visitor=hen (or egret, frog, butterfly, dig) to the url to make one show up right away
  React.useEffect(() => {
    const test = new URLSearchParams(window.location.search).get("visitor")
    const info = VISITORS.find(v => v.id === test)
    if (!info || !game.name) return
    const spot = { back: [0, 0], pit: [SPOTS.pit - 20, 100], walk: [SCENE_W + 10, 98], fly: [90, 58], ground: [100, 101] }[info.where]
    const id = setTimeout(() => setVisitor({ id: info.id, x: spot[0], y: spot[1], key: Date.now(), until: Date.now() + 600000 }), 1500)
    return () => clearTimeout(id)
  }, [])
  // dev menu trigger reusing the same ?visitor= placement rules
  React.useEffect(() => {
    if (!devVisitorCmd) return
    if (devVisitorCmd.id === "clear") return setVisitor(null)
    const info = VISITORS.find(v => v.id === devVisitorCmd.id)
    if (!info) return
    const spot = { back: [0, 0], pit: [SPOTS.pit - 20, 100], walk: [SCENE_W + 10, 98], fly: [90, 58], ground: [100, 101] }[info.where]
    setVisitor({ id: info.id, x: spot[0], y: spot[1], key: Date.now(), until: Date.now() + 600000 })
  }, [devVisitorCmd?.key])
  React.useEffect(() => {
    if (!game.name || sleeping || tour) return
    const timer = setInterval(() => {
      const now = Date.now()
      if (visitorRef.current) {
        // nobody stays forever (no penalty for missing them)
        if (now > visitorRef.current.until) setVisitor(null)
        return
      }
      // read the newest save from the ref (the interval only sees the first render's game)
      const g = gameNowRef.current
      const today = dayKey(getNow())
      const v = g.visitors.day === today ? g.visitors : { ...g.visitors, day: today, today: 0 }
      // the very first visitor comes quick, so you see what they are
      if (!v.nextAt) return onUpdate(() => ({ visitors: { ...v, nextAt: now + 45000 } }))
      if (now < v.nextAt || v.today >= MAX_VISITORS) {
        if (v !== g.visitors) onUpdate(() => ({ visitors: v }))
        return
      }
      // pick someone you haven't met yet more often
      const fresh = VISITORS.filter(info => !v.seen[info.id])
      const info = fresh.length > 0 && Math.random() < 0.6 ? randomItem(fresh) : randomItem(VISITORS)
      const spot = { back: [0, 0], pit: [SPOTS.pit - 22 + Math.random() * 8, 100], walk: [SCENE_W + 10, 98], fly: [50 + Math.random() * 90, 58], ground: [44 + Math.random() * 90, 101] }[info.where]
      setVisitor({ id: info.id, x: spot[0], y: spot[1], key: now, until: now + (info.where === "walk" ? 42000 : 55000) })
      onUpdate(() => ({ visitors: { ...v, today: v.today + 1, nextAt: now + nextVisitorGap() } }))
    }, 5000)
    return () => clearInterval(timer)
  }, [game.name, sleeping, tour])

  // the hen walks across the yard (starts after it shows up on the right)
  React.useEffect(() => {
    if (!visitor || visitor.id !== "hen" || visitor.x < SCENE_W) return
    // with reduced motion the hen just stands in the yard instead of walking
    const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const id = setTimeout(() => setVisitor(v => (v && v.id === "hen" ? { ...v, x: still ? 150 : -20, still: still } : v)), 60)
    return () => clearTimeout(id)
  }, [visitor?.key])
  // [END AI ASSISTED]

  // say hi to a visitor = coins, a little happy, a friendship point
  function meetVisitor() {
    if (!visitor) return
    const info = VISITORS.find(v => v.id === visitor.id)
    const where = info.where === "back" ? posRef.current : visitor.x
    setVisitor(null)
    let coins = info.coins
    let seed = null
    if (info.id === "dig") {
      if (Math.random() < 0.45) seed = rollSeedOfTier(Math.random() < 0.3 ? "rare" : "uncommon")
      else coins = 10 + Math.floor(Math.random() * 16)
    }
    const seenAll = VISITORS.every(v => v.id === info.id || game.visitors.seen[v.id])
    onUpdate(g => {
      const fp = friendPatch(g, 1)
      const patch = {
        coins: g.coins + (coins > 0 ? scaleCoins(coins, g) : 0),
        visitors: { ...g.visitors, seen: { ...g.visitors.seen, [info.id]: (g.visitors.seen[info.id] || 0) + 1 } },
        friend: fp.friend,
        daily: fp.daily,
        stats: { ...g.stats, happy: addHappy(g, 3) }
      }
      if (seed) patch.inventory = { ...g.inventory, [seed.seedKey]: (g.inventory[seed.seedKey] || 0) + 1 }
      if (!g.visitors.seen[info.id]) patch.diary = addDiary(g, info.diary)
      return patch
    })
    setBubble(seed ? `${info.line} a ${seed.name.toLowerCase()} seed!` : (info.id === "dig" ? `${info.line} +${coins} coins!` : info.line))
    addParticles("heart", where, 70, 4)
    addParticles("sparkle", where, 80, 4)
    if (coins > 0) addPopup(`+${coins}`, "images/icons/coin.png", where, 74)
    playSfx(info.id === "dig" ? "coin" : "sparkle")
    doBounce()
    onCount("visitor", 1)
    if (seenAll) onStamp("yard_party")
  }

  // [AI ASSISTED BELOW] wandering around on their own when you're not doing anything (setInterval loop)
  React.useEffect(() => {
    const timer = setInterval(() => {
      if (sleeping || studying || busy || dragging || foodDrag || !game.name) return
      const roll = Math.random()
      // sometimes say something that fits their personality
      if (Math.random() < 0.12 && !bubble) {
        const trait = TRAITS.find(t => t.id === randomItem(game.buddy?.traits || ["foodie"]))
        if (trait) setBubble(randomItem(trait.lines))
      }
      // keep the second herd mate wandering in the back row, just behind the mud pit
      // (MATE_Y is a bit further back than the active carabao, so it never sits on the pit or its label)
      if (mate) {
        const decorList = game.decor?.placed || []
        const mRoll = Math.random()
        if (mRoll < 0.45) {
          const cand = 125 + Math.random() * 25
          const blocked = decorList.some(d => Math.abs(d.x - cand) < 16 && Math.abs(d.y - MATE_Y) < 14)
          if (!blocked) {
            setMateState(m => ({ ...m, x: cand, facing: cand > m.x ? "right" : "left", pose: "stand" }))
          }
        } else if (mRoll < 0.78) {
          setMateState(m => ({ ...m, pose: "graze", emote: relInfo.id === "sweethearts" && Math.random() < 0.35 ? "heart" : "" }))
        } else {
          setMateState(m => ({ ...m, pose: "stand", emote: radioOn ? "note" : "" }))
        }
      }
      // sometimes show off a trick they've learned, all on their own
      const learned = TRICKS.filter(t => isTrickLearned(game, t.id))
      if (learned.length > 0 && Math.random() < 0.06) return performTrick(randomItem(learned).id)
      if (roll < 0.45) {
        // stay mostly in the open pasture so they don't park on top of the mud pit or pump
        // (with a herd mate around, stay on the left half so they don't stand right on top of each other)
        const x = 42 + Math.random() * (mate ? 58 : 98)
        walkTo(x, () => setBusy(""))
      } else if (roll < 0.75) {
        setCarabao(c => ({ ...c, pose: "graze" }))
      } else {
        setCarabao(c => ({ ...c, pose: "stand" }))
      }
    }, 6000)
    return () => clearInterval(timer)
  }, [sleeping, studying, busy, dragging, foodDrag, game.name, mate?.id, radioOn, relInfo.id])
  // [END AI ASSISTED]

  // calm study buddy pose near the kubo while focusing
  React.useEffect(() => {
    if (studying && !sleeping && !busy) {
      walkTo(82, () => {
        setBusy("")
        setCarabao(c => ({ ...c, facing: "right", pose: "lie" }))
      })
    }
  }, [studying])

  // bounce when a reminder fires!
  React.useEffect(() => {
    if (activeReminder) doBounce()
  }, [activeReminder?.id])

  // walks to x, then runs "then" when they get there
  function walkTo(x, then) {
    clearTimers()
    const distance = Math.abs(x - posRef.current)
    const seconds = Math.max(0.4, distance / 32)
    setBusy("walking")
    setWalkTime(seconds)
    setCarabao(c => ({ x: x, facing: x > c.x ? "right" : "left", pose: "stand" }))
    if (game.wearing.neck === "bell") playSfx("bell")
    later(() => {
      setWalkTime(0)
      then()
    }, seconds * 1000)
  }

  // [AI ASSISTED BELOW] reads where they are on screen right now (getBoundingClientRect),
  // so we can stop a walk halfway without them jumping
  function currentX() {
    const scene = sceneRef.current.getBoundingClientRect()
    const box = carabaoRef.current.getBoundingClientRect()
    return ((box.left + box.width / 2 - scene.left) / scene.width) * SCENE_W
  }

  function insideCarabao(event, pad) {
    const box = carabaoRef.current.getBoundingClientRect()
    return event.clientX >= box.left - pad && event.clientX <= box.right + pad && event.clientY >= box.top - pad && event.clientY <= box.bottom + pad
  }
  // [END AI ASSISTED]

  function stopWalk() {
    clearTimers()
    const x = currentX()
    setWalkTime(0)
    setCarabao(c => ({ ...c, x: x }))
    posRef.current = x
    setBusy("")
  }

  // little hearts / bubbles / splashes that float up and disappear
  function addParticles(kind, x, y, amount) {
    const made = []
    for (let i = 0; i < amount; i++) {
      made.push({ id: `p-${uidRef.current++}`, kind, x: x + (Math.random() * 16 - 8), y: y + (Math.random() * 8 - 4), delay: i * 0.06 })
    }
    setParticles(list => [...list, ...made])
    setTimeout(() => {
      setParticles(list => list.filter(item => !made.includes(item)))
    }, 1400)
  }

  // floating "+3" badges so you can see what you got
  function addPopup(text, icon, x, y) {
    const popup = { id: `pop-${uidRef.current++}`, text, icon, x: x === undefined ? posRef.current : x, y: y === undefined ? 62 : y }
    setPopups(list => [...list, popup])
    setTimeout(() => {
      setPopups(list => list.filter(item => item !== popup))
    }, 1400)
  }

  function doBounce() {
    setBounce(b => b + 1)
  }

  // happy goes last, so it can't go over the cap from the other needs (see happyCap in buddy.jsx)
  function changeStats(changes) {
    onUpdate(g => {
      const stats = { ...g.stats }
      for (const key in changes) {
        if (key !== "happy") stats[key] = clamp(stats[key] + changes[key])
      }
      if (changes.happy) stats.happy = addHappy({ ...g, stats: stats }, changes.happy)
      return { stats }
    })
  }

  // ---------- the actions ----------

  function pet() {
    if (!game.name) return setBubble("what's my name? (fill in the certificate!)")
    if (sleeping) {
      if (onWakeRequest) onWakeRequest()
      else setBubble(`*snore*... (shh, ${p.is} sleeping)`)
      return
    }
    if (visitor && visitor.id === "egret") return meetVisitor()
    const lines = ["mrrrr :)", "*happy tail swish*", "thank u for visiting me", "*leans into ur hand*", "you smell like rice"]
    const happy = petAmount(game)
    const capped = game.stats.happy >= happyCap(game) - 0.5
    if (happy === 0) setBubble("i'm all petted out!! let's play ball or go to the mud?")
    else if (capped && game.stats.happy >= 99) setBubble("i'm already the happiest kalabaw ever!!")
    // only blame a need if it's actually low (so it never says hungry when it's full)
    else if (capped && lowestNeed(game).value < 80) setBubble(`i love pets... but ${lowestNeed(game).line}`)
    else if (capped) setBubble("so happy rn. let's play ball? or decorate the yard!")
    else setBubble(lines[Math.floor(Math.random() * lines.length)])
    addParticles("heart", posRef.current, 70, happy > 1 ? 3 : 1)
    if (happy > 1) addParticles("sparkle", posRef.current, 68, 3)
    if (happy > 0 && !capped) addPopup(`+${happy}`, "images/icons/heart.png")
    // first pet of the day = 1 friendship point
    onUpdate(g => {
      const daily = getDaily(g)
      const stats = { ...g.stats, happy: addHappy(g, happy) }
      if (daily.pets === 0) {
        const fp = friendPatch(g, 1)
        return { stats, friend: fp.friend, daily: { ...fp.daily, pets: 1 } }
      }
      return { stats, daily: { ...daily, pets: daily.pets + 1 } }
    })
    doBounce()
    playSfx("pet", { pitch: game.look?.pitch || 1 })
    onCount("pet", 1)
    onTour("pet")
    onStamp("first_pet")
  }

  function mudBath() {
    if (sleeping) return setBubble("zzz... (mud tomorrow)")
    if (busy && busy !== "walking") return
    const coolGain = [0, 45, 55, 70, 85, 100][pitLvl] || 45
    const happyGain = [0, 8, 12, 15, 20, 25][pitLvl] || 8
    const cleanDrop = [0, -35, -22, -16, -10, 0][pitLvl] ?? -35
    const energyGain = pitLvl >= 3 ? 12 : 0
    const pitLines = [
      "",
      feels >= 75 ? "ahhh. so cool. so muddy." : "mud time!!",
      "cool bamboo wallow!! so nice.",
      "steaming hot spring spa... ahhhh.",
      "floating by lotus petals!! luxury.",
      "golden royal resort!! staying sparkling clean too!"
    ]
    walkTo(SPOTS.pit, () => {
      setBusy("wallow")
      setCarabao(c => ({ ...c, pose: "lie" }))
      setBubble(pitLines[pitLvl] || "mud time!!")
      addParticles("splash", SPOTS.pit, 95, 8)
      playSfx("mud")
      doBounce()
      later(() => {
        onUpdate(g => {
          const stats = { ...g.stats }
          stats.clean = clamp(stats.clean + cleanDrop)
          stats.cool = clamp(stats.cool + coolGain)
          stats.energy = clamp(stats.energy + energyGain)
          stats.happy = addHappy({ ...g, stats }, happyGain + (hasTrait(g, "mud_lover") ? 6 : 0))
          return { stats, ...(mate ? patchRelationship(g, 4) : {}) }
        })
        if (mate) {
          flashMateEmote("heart")
          addParticles("heart", mateState.x, MATE_Y - 25, 3)
        }
        addPopup(`+${coolGain}`, "images/icons/drop.png", SPOTS.pit, 76)
        onCount("mud", 1)
        onTour("mud")
        onStamp("mud_monster")
        setCarabao(c => ({ ...c, pose: "stand" }))
        setBusy("")
      }, pitLvl >= 4 ? 2800 : 4000)
    })
  }

  // walk over to the pump, then Pump.exe opens (the timing game lives in minigames.jsx)
  function goPump() {
    if (sleeping) return setBubble("zzz... (too cold for a bath)")
    if (busy && busy !== "walking") return
    playSfx("click")
    walkTo(SPOTS.pump, () => {
      setBusy("pump")
      setCarabao(c => ({ ...c, facing: "right" }))
      setBubble("pump the handle!!")
      onOpen("pumpgame")
    })
  }

  // when the pump game closes, finish the bath in the yard
  React.useEffect(() => {
    if (minigame === "pump" || busy !== "pump") return
    addParticles("spray", SPOTS.pump + 8, 76, 10)
    addParticles("sparkle", SPOTS.pump - 4, 72, 4)
    setBusy("")
  }, [minigame])

  // ---------- decorate mode ----------

  // the store's "Place in yard" button opens decorate mode with that item picked
  React.useEffect(() => {
    if (!decorateCmd) return
    setDecorating(true)
    setDecorPick(decorateCmd.item)
  }, [decorateCmd?.key])

  function toggleDecorating() {
    playSfx("click")
    if (decorating) {
      setDecorating(false)
      setDecorPick("")
      return
    }
    setDecorating(true)
    const first = DECOR.find(d => decorLeft(game, d.id) > 0)
    setDecorPick(first ? first.id : "")
  }

  // tap the grass = put the picked decoration there (x, y = where its bottom middle goes)
  function placeDecor(event) {
    if (!decorPick || decorLeft(game, decorPick) <= 0) return
    const x = Math.min(SCENE_W - 4, Math.max(4, sceneX(event)))
    const y = Math.min(116, Math.max(82, sceneY(event)))
    if (mate && Math.abs(x - mateState.x) < 18 && Math.abs(y - MATE_Y) < 14) {
      setBubble(`oops, ${mate.name} is standing right there!`)
      playSfx("oops")
      return
    }
    const item = decorPick
    const total = (game.decor?.placed || []).length + 1
    onUpdate(g => ({ decor: { ...g.decor, placed: [...(g.decor.placed || []), { id: `d-${uidRef.current++}-${Date.now()}`, item: item, x: Math.round(x), y: Math.round(y) }] } }))
    addParticles("sparkle", x, y - 6, 5)
    playSfx("pet")
    if (decorLeft(game, item) <= 1) {
      const next = DECOR.find(d => d.id !== item && decorLeft(game, d.id) > 0)
      setDecorPick(next ? next.id : "")
    }
    if (total >= 3) onStamp("decorator")
  }

  // tap a placed decoration in decorate mode = put it back in your bag (and pick it to move it)
  function pickUpDecor(placed) {
    onUpdate(g => ({ decor: { ...g.decor, placed: g.decor.placed.filter(p => p.id !== placed.id) } }))
    setDecorPick(placed.item)
    playSfx("click")
  }

  // tricks! kneel, spin, hop and sing (no new pictures needed, just the poses we have)
  function performTrick(id) {
    const t = TRICKS.find(x => x.id === id)
    if (!t || sleeping) return
    clearTimers()
    setWalkTime(0)
    setBusy("trick")
    setBubble(t.line)
    addParticles("heart", posRef.current, 66, 5)
    if (id === "kneel") {
      setCarabao(c => ({ ...c, pose: "lie" }))
      later(() => setCarabao(c => ({ ...c, pose: "stand" })), 1800)
    } else if (id === "spin") {
      for (let i = 0; i < 8; i++) later(() => setCarabao(c => ({ ...c, pose: "stand", facing: c.facing === "left" ? "right" : "left" })), i * 160)
    } else if (id === "hop") {
      for (let i = 0; i < 3; i++) later(() => { doBounce(); playSfx("pet") }, i * 420)
    } else if (id === "sing") {
      for (let i = 0; i < 3; i++) later(() => { addParticles("sparkle", posRef.current, 62, 4); playSfx("bell") }, i * 500)
    }
    later(() => setBusy(""), 1900)
  }

  React.useEffect(() => {
    if (trickCmd) performTrick(trickCmd.id)
  }, [trickCmd?.key])

  function feed(foodId) {
    const food = FOODS.find(f => f.id === foodId)
    if (!game.name) return
    if (sleeping) return setBubble("zzz... (feed me in the morning)")
    if (game.inventory[foodId] <= 0) return setBubble(`we're out of ${food.name.toLowerCase()}. check the store!`)
    if (game.stats.hunger >= 97) return setBubble("i'm so full... maybe later")
    // stop walking to eat (instead of eating while sliding across the yard)
    if (busy === "walking") stopWalk()
    else if (busy) return setBubble("one thing at a time!")

    // their secret favorite food = big reaction, the food they don't like = "bleh"
    const isFav = foodId === game.buddy?.favFood
    const isHate = foodId === game.buddy?.hateFood
    const found = game.buddy?.found || []
    let hunger = food.hunger
    let happy = food.happy
    if (hasTrait(game, "foodie")) happy = Math.round(happy * 1.5)
    if (isFav) happy = happy + 10
    if (isHate) {
      hunger = Math.round(hunger / 2)
      happy = -3
    }

    setBusy("eating")
    setCarabao(c => ({ ...c, pose: "graze" }))
    if (isFav) setBubble(found.includes("favFood") ? `${food.name.toLowerCase()}!!! my favorite!!` : `WAIT. ${food.name.toUpperCase()} IS MY FAVORITE!! (favorite found!)`)
    else if (isHate) setBubble(found.includes("hateFood") ? `bleh... ${food.name.toLowerCase()} again?` : `bleh!! i don't like ${food.name.toLowerCase()}... (found the food ${game.name} hates)`)
    else setBubble(foodId === "mango" ? "MANGO!!! everyone loves mango" : "nom nom nom")
    addParticles("crumb", posRef.current, 92, 5)
    addParticles(isFav ? "heart" : "sparkle", posRef.current, 82, isFav ? 6 : 3)
    addPopup(`+${hunger}`, "images/icons/grass.png")
    playSfx(isHate ? "oops" : (isFav ? "sparkle" : "eat"))
    doBounce()
    onUpdate(g => {
      const stats = {
        ...g.stats,
        hunger: clamp(g.stats.hunger + hunger),
        energy: clamp(g.stats.energy + (food.energy || 0))
      }
      let patch = {
        inventory: { ...g.inventory, [foodId]: g.inventory[foodId] - 1 },
        stats: { ...stats, happy: addHappy({ ...g, stats }, happy) }
      }
      const key = isFav ? "favFood" : (isHate ? "hateFood" : "")
      if (key && !(g.buddy.found || []).includes(key)) {
        patch.buddy = { ...g.buddy, found: [...(g.buddy.found || []), key] }
        patch.diary = addDiary(g, isFav ? `my human found out i LOVE ${food.name.toLowerCase()}!!` : `i had to eat ${food.name.toLowerCase()} today. bleh.`)
      }
      // favorite food = 2 friendship points once a day
      if (isFav && !getDaily(g).favFed) {
        const fp = friendPatch(g, 2)
        patch = { ...patch, friend: fp.friend, daily: { ...fp.daily, favFed: true } }
      }
      return patch
    })
    onCount("feed", 1, foodId)
    onTour("feed")
    if (foodId === "mango") onStamp("mango_fan")
    later(() => {
      setBusy("")
      setCarabao(c => ({ ...c, pose: "stand" }))
    }, 1500)
  }

  // one brush stroke. cleanRef has the newest clean value, so the "sparkly clean" reward
  // only happens once, even with lots of strokes before react re-renders
  function scrubOnce(x, y, amount, forceSound) {
    if (sleeping || busy === "wallow") return
    const before = cleanRef.current
    const after = Math.min(100, before + amount)
    cleanRef.current = after
    onUpdate(g => {
      const d = getDaily(g)
      const cleanedDirt = before < 99
      const canHappy = cleanedDirt && (d.scrubHappy || 0) < 8
      const addH = canHappy ? 0.5 : 0
      const stats = { ...g.stats, clean: clamp(g.stats.clean + amount) }
      stats.happy = addHappy({ ...g, stats }, addH)
      return {
        stats,
        daily: canHappy ? { ...d, scrubHappy: (d.scrubHappy || 0) + 0.5 } : d
      }
    })
    addParticles("bubble", x, y, 2)
    addParticles("sparkle", x, y - 4, 1)

    // soap foam builds up while you scrub, then fades when you stop
    setFoam(f => Math.min(0.85, f + 0.08))
    clearTimeout(foamTimer.current)
    foamTimer.current = setTimeout(() => setFoam(0), 900)

    if (forceSound || Date.now() - lastScrubSound.current > 220) {
      lastScrubSound.current = Date.now()
      playSfx("scrub")
    }
    if (before < 97 && after >= 97) {
      setBubble(hasTrait(game, "neat_freak") ? "SPARKLY!! i've never felt so clean!!" : "sparkly clean!!")
      if (hasTrait(game, "neat_freak") && (getDaily(game).scrubHappy || 0) < 8) {
        onUpdate(g => {
          const d = getDaily(g)
          return {
            stats: { ...g.stats, happy: addHappy(g, 5) },
            daily: { ...d, scrubHappy: (d.scrubHappy || 0) + 5 }
          }
        })
      }
      setFoam(0)
      addParticles("sparkle", posRef.current, 72, 8)
      addPopup("Clean!", "images/game/tool-brush.png")
      playSfx("sparkle")
      doBounce()
      onCount("scrub", 1)
      onStamp("sparkly")
    }
  }

  function scrubButton() {
    if (!game.name) return
    if (sleeping) return setBubble("zzz... (scrub me tomorrow)")
    scrubOnce(posRef.current, 82, 9, true)
    addParticles("sparkle", posRef.current, 76, 3)
  }

  // the rattan ball. kick it and they chase it
  function kickBall() {
    if (!game.name) return
    if (sleeping) return setBubble("zzz... (ball tomorrow)")
    if (busy && busy !== "walking") return
    if (game.stats.energy < 10) return setBubble("too tired to play...")
    const away = ball.x >= posRef.current ? 1 : -1
    let x = ball.x + away * (26 + Math.random() * 20)
    if (x > 150 || x < 30) x = ball.x - away * (26 + Math.random() * 20)
    x = Math.min(150, Math.max(30, x))
    setBall(b => ({ x: x, turns: b.turns + (x > b.x ? 2 : -2), time: Math.abs(x - b.x) / 40 }))
    addParticles("crumb", ball.x, 102, 4)
    playSfx("click")
    const spot = x > posRef.current ? x - 14 : x + 14
    const happy = kickAmount(game)
    walkTo(spot, () => {
      setBusy("playing")
      setBubble(happy === 0 ? "*pant pant* i'm all played out for today" : "*boop!* again again!!")
      addParticles("sparkle", x, 92, 3)
      onUpdate(g => {
        const stats = { ...g.stats, energy: clamp(g.stats.energy - 4) }
        return {
          stats: { ...stats, happy: addHappy({ ...g, stats }, happy) },
          daily: { ...getDaily(g), kicks: getDaily(g).kicks + 1 },
          ...(mate ? patchRelationship(g, 3) : {})
        }
      })
      if (mate) {
        flashMateEmote("heart")
        setMateState(m => ({ ...m, facing: x > m.x ? "right" : "left" }))
        addParticles("heart", mateState.x, MATE_Y - 23, 2)
      }
      onCount("ball", 1)
      if (happy > 0) addPopup(`+${happy}`, "images/icons/heart.png")
      doBounce()
      playSfx("pet", { pitch: game.look?.pitch || 1 })
      later(() => setBusy(""), 700)
    })
  }

  function tapFirefly(index) {
    if (lit.includes(index)) return
    setLit(list => [...list, index])
    playSfx("bell")
    setTimeout(() => setLit(list => list.filter(i => i !== index)), 1600)
  }

  // [AI ASSISTED BELOW] pointer events: dragging them around, scrubbing with the brush,
  // holding down for 460ms opens Wardrobe (Dress up), and dragging food from the bag
  const pointer = React.useRef({ down: false, moved: false, held: false, startX: 0, startY: 0, lastScrub: 0 })
  const holdTimer = React.useRef(null)
  React.useEffect(() => () => clearTimeout(holdTimer.current), [])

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
    clearTimeout(holdTimer.current)
    pointer.current = { down: true, moved: false, held: false, startX: event.clientX, startY: event.clientY, lastScrub: 0 }
    if (tool === "hand" && game.name) {
      holdTimer.current = setTimeout(() => {
        if (!pointer.current.down || pointer.current.moved) return
        pointer.current.held = true
        pointer.current.down = false
        doBounce()
        playSfx("sparkle")
        onOpen("closet")
      }, 460)
    }
  }

  function handlePointerMove(event) {
    if (!pointer.current.down) return
    if (tool === "brush") {
      clearTimeout(holdTimer.current)
      // only scrub while the brush is actually on them (no more bubbles in the sky)
      if (!insideCarabao(event, 0)) return
      const now = Date.now()
      if (now - pointer.current.lastScrub > 70) {
        pointer.current.lastScrub = now
        scrubOnce(sceneX(event), sceneY(event), 3)
      }
      return
    }
    // hand tool: pick them up and move them
    if (sleeping || !game.name) return
    if (!pointer.current.moved) {
      if (Math.hypot(event.clientX - pointer.current.startX, event.clientY - pointer.current.startY) <= 6) return
      clearTimeout(holdTimer.current)
      if (busy === "walking") stopWalk()
      else if (busy) return
      pointer.current.moved = true
      setDragging(true)
    }
    const x = Math.min(225, Math.max(20, sceneX(event)))
    setCarabao(c => ({ ...c, x: x, facing: x > c.x ? "right" : (x < c.x ? "left" : c.facing), pose: "stand" }))
    posRef.current = x
    // light up the mud pit or pump when they're close enough to drop
    let target = ""
    if (Math.abs(x - SPOTS.pump) < 10) target = "pump"
    else if (Math.abs(x - SPOTS.pit) < 24) target = "pit"
    setNear(target)
  }

  function handlePointerUp() {
    clearTimeout(holdTimer.current)
    const wasDrag = pointer.current.moved
    const wasHeld = pointer.current.held
    pointer.current.down = false
    if (wasHeld || tool === "brush") return
    setDragging(false)
    setNear("")
    if (!wasDrag) {
      pet()
      return
    }
    // dropped them somewhere
    doBounce()
    if (near === "pit") mudBath()
    else if (near === "pump") goPump()
  }

  function handlePointerCancel() {
    clearTimeout(holdTimer.current)
    pointer.current.down = false
    setDragging(false)
    setNear("")
  }

  // click the grass = trot over there
  function trotTo(event) {
    if (tool !== "hand" || sleeping || !game.name) return
    if (busy && busy !== "walking") return
    const x = Math.min(225, Math.max(20, sceneX(event)))
    addParticles("tuft", x, Math.max(90, sceneY(event)), 3)
    walkTo(x, () => {
      setBusy("")
      if (Math.random() < 0.5) setCarabao(c => ({ ...c, pose: "graze" }))
    })
  }

  // food bag: drag a food onto them (a tap still feeds right away)
  const foodPointer = React.useRef({ id: null })
  const skipClick = React.useRef(false)

  function foodDown(event, food) {
    skipClick.current = false
    if (game.inventory[food.id] <= 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    foodPointer.current = { id: food.id, startX: event.clientX, startY: event.clientY, moved: false, teased: false }
  }

  function foodMove(event) {
    const f = foodPointer.current
    if (!f.id) return
    if (!f.moved && Math.abs(event.clientX - f.startX) + Math.abs(event.clientY - f.startY) < 10) return
    f.moved = true
    const over = insideCarabao(event, 24)
    setFoodDrag({ id: f.id, x: event.clientX, y: event.clientY, over: over })
    if (over && !f.teased && !sleeping && game.name) {
      f.teased = true
      setBubble(f.id === "mango" ? "ooh is that mango?!" : "ooh is that for me?")
    }
  }

  function foodUp(event) {
    const f = foodPointer.current
    foodPointer.current = { id: null }
    setFoodDrag(null)
    if (!f.id || !f.moved) return
    skipClick.current = true
    if (insideCarabao(event, 24)) feed(f.id)
    else setBubble("over here! drop it on me")
  }
  // [END AI ASSISTED]

  function foodClick(food) {
    if (skipClick.current) {
      skipClick.current = false
      return
    }
    feed(food.id)
  }

  function handleKey(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      pet()
    }
  }

  // [AI ASSISTED BELOW] keyboard shortcuts so you can walk around and care for them with keys
  const keysRef = React.useRef(null)
  keysRef.current = event => {
    if (!game.name || adopting) return
    if (event.target.closest && event.target.closest("input, textarea, select, button")) return
    if (document.querySelector(".modal-backdrop, .panel, .start-menu, .popover")) return

    const key = event.key.toLowerCase()
    if (key === "arrowleft" || key === "a") {
      if (sleeping || (busy && busy !== "walking")) return
      event.preventDefault()
      const x = Math.max(24, posRef.current - 26)
      addParticles("tuft", posRef.current, 112, 2)
      walkTo(x, () => setBusy(""))
    } else if (key === "arrowright" || key === "d") {
      if (sleeping || (busy && busy !== "walking")) return
      event.preventDefault()
      const x = Math.min(220, posRef.current + 26)
      addParticles("tuft", posRef.current, 112, 2)
      walkTo(x, () => setBusy(""))
    } else if (key === "p") {
      pet()
    } else if (key === "m") {
      mudBath()
    } else if (key === "r") {
      goPump()
    } else if (key === "s") {
      scrubButton()
    } else if (key === "b") {
      kickBall()
    }
  }
  React.useEffect(() => {
    function onKey(event) {
      keysRef.current(event)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  // [END AI ASSISTED]

  // ---------- drawing ----------

  const activeCoat = game.look?.coat || "classic"
  const pose = getPose(carabao.pose, stage.age, activeCoat)
  const w = pose.w
  const h = pose.h
  let groundY = 108
  if (busy === "wallow") groundY = 106
  if (sleeping) groundY = 102
  const mateY = MATE_Y
  const matePoseName = sleeping ? "lie" : mateState.pose
  const mateStage = mate ? getStage(mate.daysCared) : null
  const matePose = mate ? getPose(matePoseName, mateStage.age, mate.look?.coat) : null

  // name tags for the clickable spots in the yard: [left, top, width, height] matches each hotspot button
  const yardLabels = [
    { id: "kubo", box: [10, 40, 64, 50], text: "Notebook" },
    { id: "mail", box: [60, 74, 16, 16], text: "Mail" },
    { id: "store", box: [167, 32, 38, 35], text: "Store" },
    { id: "pit", box: [144, 92, 64, 20], target: near === "pit", text: near === "pit" ? "Drop for a bath!" : (pitLvl > 1 ? (UPGRADES[0].levels[pitLvl - 1]?.name || "Mud pool") : "Mud pool") },
    { id: "pump", box: [208, 77, 25, 29], target: near === "pump", pumping: busy === "pump", text: near === "pump" ? "Drop to rinse!" : (busy === "pump" ? "Pumping!" : (pumpLvl >= 3 ? "Spa" : "Pump")) }
  ]

  // which way they face. the pictures all face left
  const flipped = carabao.facing === "right"

  const wearing = tryOn ? { ...game.wearing, ...tryOn } : game.wearing
  const dirt = 100 - game.stats.clean
  let speech = bubble || mood.line
  if (activeReminder && !bubble) speech = `HEY!! reminder: ${activeReminder.text}`
  else if (studying && !sleeping && !bubble) speech = "studying with u... you got this!"
  if (!game.name && !bubble) speech = "hi!! what's my name?"

  // which food to point at during the guide
  let coachFood = null
  if (tour === 2) {
    const firstFood = FOODS.find(f => game.inventory[f.id] > 0)
    coachFood = game.inventory.kangkong > 0 ? "kangkong" : (firstFood ? firstFood.id : null)
  }

  const carabaoClass = [
    "carabao",
    dragging ? "is-dragging" : "",
    walkTime ? "is-walking" : "",
    busy === "wallow" ? "is-wallowing" : "",
    busy === "eating" ? "is-eating" : "",
    sleeping ? "is-sleeping" : "",
    tour === 1 ? "is-coach" : "",
    foodDrag && foodDrag.over ? "is-excited" : ""
  ].join(" ")

  const dir = carabao.facing === "right" ? 1 : -1
  const headX = carabao.x + dir * (pose.headX || 0)
  // the bubble sits right over the head. near the edges it slides sideways
  // (tail stays on the head) so it never hangs off the scene
  const headSpot = Math.min(Math.max(headX, 8), SCENE_W - 8)
  const tailPct = 10 + (headSpot / SCENE_W) * 80
  const bubbleBottom = SCENE_H - groundY + (pose.h - (pose.headTop || 0)) + 6

  const bg = getBackdropInfo(game)

  return (
    <div className="yard">
      <div className="stage-wrap">
        <div className={`stage tool-${tool} ${decorating ? "is-decorating" : ""}`} ref={sceneRef} style={{ "--stage-ground": bg.ground }}>
          <span className="stage-hills hills-far" aria-hidden="true"></span>
          <span className="stage-hills hills-near" aria-hidden="true"></span>
          <span className="stage-ground art" aria-hidden="true"></span>
          <span className="stage-wing stage-wing-left art" style={{ backgroundImage: `url("${bg.img}")` }} aria-hidden="true"></span>
          <span className="stage-wing stage-wing-right art" style={{ backgroundImage: `url("${bg.img}")` }} aria-hidden="true"></span>
          <img src={bg.img} alt="" className="pixel stage-bg art" />
          <div className="pasture" onClick={event => (decorating ? placeDecor(event) : trotTo(event))} aria-hidden="true"></div>

          {/* decorations you placed (buttons only while decorating) */}
          {(game.decor?.placed || []).map(placed => {
            const info = DECOR.find(d => d.id === placed.item)
            if (!info) return null
            const style = { left: pctX(placed.x - info.w / 2), top: pctY(placed.y - info.h), width: pctX(info.w), zIndex: decorating ? 6 : (placed.y > groundY ? 4 : 2) }
            if (decorating) {
              return (
                <button key={placed.id} type="button" className={`decor-item decor-${info.id} is-editing`} style={style}
                  onClick={() => pickUpDecor(placed)} aria-label={`${info.name}, tap to pick it up`}>
                  <img src={info.img} alt="" className="pixel art" draggable="false" />
                </button>
              )
            }
            return (
              <span key={placed.id} className={`decor-item decor-${info.id}`} style={style} aria-hidden="true">
                <img src={info.img} alt="" className="pixel art" draggable="false" />
              </span>
            )
          })}



          {/* pasture upgrades: wildflowers, lantern posts, then fiesta bunting (x, bottom y, width in scene pixels) */}
          {yardLvl >= 2 && (
            <div className="yard-upgrade" aria-hidden="true">
              {yardLvl >= 4 && <img src="images/game/pixel-yard-bunting.png" alt="" className="pixel art" style={{ left: pctX(84), top: pctY(86 - 28), width: pctX(72) }} />}
              {[[34, 112], [86, 117], [128, 113], [150, 118]].map(([x, y]) => (
                <img key={x} src="images/game/pixel-yard-flowers.png" alt="" className="pixel art" style={{ left: pctX(x), top: pctY(y - 8), width: pctX(9) }} />
              ))}
              {yardLvl >= 3 && [[76, 98], [136, 88]].map(([x, y]) => (
                <img key={x} src="images/game/pixel-yard-lamp.png" alt="" className="pixel art yard-lamp" style={{ left: pctX(x), top: pctY(y - 20), width: pctX(8) }} />
              ))}
            </div>
          )}

          {/* things in the yard you can click */}
          <button className="hotspot hotspot-kubo" style={{ left: pctX(10), top: pctY(40), width: pctX(64), height: pctY(50) }} onClick={() => onOpen("notebook", "diary")} aria-label="Kubo, open the notebook">
            <img src={kuboLvl >= 2 ? `images/game/pixel-kubo-${kuboLvl}.png` : "images/game/pixel-kubo.png"} alt="" className="pixel art" />
            {(isNight || sleeping) && <span className="kubo-glow" aria-hidden="true"></span>}
            {radioOn && (
              <span className="radio-notes" aria-hidden="true">
                <img src="images/icons/note.png" alt="" className="pixel" />
                <img src="images/icons/note.png" alt="" className="pixel" />
              </span>
            )}
          </button>

          <button
            className={`hotspot hotspot-mail ${mailCount > 0 ? "has-mail" : ""}`}
            style={{ left: pctX(60), top: pctY(74), width: pctX(16), height: pctY(16) }}
            onClick={onCollectMail}
            aria-label={mailCount > 0 ? `Mailbox, ${mailCount} mystery ${mailCount === 1 ? "crate" : "crates"} waiting` : "Mailbox, open Free Gifts and Crates"}
          >
            <PixelGraphic name="mailbox" className="mail-svg art" />
            {mailCount > 0 && <span className="mail-pip">{mailCount}</span>}
          </button>

          <button className="hotspot hotspot-store" style={{ left: pctX(167), top: pctY(32), width: pctX(38), height: pctY(35) }} onClick={() => onOpen("store")} aria-label="Sari-sari store, open the store">
            <img src="images/game/pixel-sari-stall.png" alt="" className="pixel art" />
          </button>

          <button
            className={`hotspot hotspot-pit pit-tier-${pitLvl} ${near === "pit" ? "is-target" : ""} ${tour === 3 ? "is-coach" : ""}`}
            style={{ left: pctX(144), top: pctY(92), width: pctX(64), height: pctY(20) }}
            onClick={mudBath}
            aria-label="Mud pit, take a mud bath"
          >
            <img src={pitLvl >= 2 ? `images/game/pixel-mud-pit-${pitLvl}.png` : "images/game/pixel-mud-pit.png"} alt="" className="pixel art" />
            {pitLvl === 3 && (
              <span className="pit-steam" aria-hidden="true">
                <img src="images/game/pixel-steam.png" alt="" className="pixel art" />
                <img src="images/game/pixel-steam.png" alt="" className="pixel art" />
              </span>
            )}
            {raining && <span className="pit-ripples" aria-hidden="true"></span>}
            {tour === 3 && <span className="coach-arrow" aria-hidden="true"></span>}
          </button>

          <button
            className={`hotspot hotspot-pump pump-tier-${pumpLvl} ${near === "pump" ? "is-target" : ""} ${busy === "pump" ? "is-pumping" : ""}`}
            style={{ left: pctX(208), top: pctY(77), width: pctX(25), height: pctY(29) }}
            onClick={goPump}
            aria-label="Water pump, rinse off (timing game)"
          >
            <img src={pumpLvl >= 2 ? `images/game/pixel-pump-${pumpLvl}.png` : "images/game/pixel-pump.png"} alt="" className="pixel art" />
          </button>

          {/* yard name tags live in their own layer above the carabaos, so walking in front never hides them.
              each box copies its hotspot's spot. (the red mail pip already shows the count, so "Mail" stays short) */}
          <div className="yard-labels" aria-hidden="true">
            {yardLabels.map(lab => (
              <span
                key={lab.id}
                className={`label-box label-${lab.id} ${lab.target ? "is-target" : ""} ${lab.pumping ? "is-pumping" : ""}`}
                style={{ left: pctX(lab.box[0]), top: pctY(lab.box[1]), width: pctX(lab.box[2]), height: pctY(lab.box[3]) }}
              >
                <span className="hotspot-label is-shown">{lab.text}</span>
              </span>
            ))}
          </div>

          <button
            className="rattan-ball-hit"
            style={{ left: pctX(ball.x) }}
            onClick={kickBall}
            aria-label="Rattan ball, kick it to play"
          >
            <span
              className="rattan-ball art"
              style={{ transform: `rotate(${ball.turns * 180}deg)`, transition: `transform ${ball.time}s ease-out` }}
              aria-hidden="true"
            >
              <PixelGraphic name="ball" />
            </span>
          </button>

          {/* yard mate (paused & autonomous in clear mid-right grass band) */}
          {mate && matePose && (
            <div
              className={`carabao yard-mate ${sleeping ? "is-sleeping" : ""}`}
              style={{
                left: pctX(mateState.x),
                bottom: pctY(SCENE_H - mateY),
                width: pctX(matePose.w),
                zIndex: groundY >= mateY ? 5 : 7,
                transition: "left 2.4s linear"
              }}
            >
              <span className="carabao-shadow" aria-hidden="true"></span>
              <div className="carabao-flip art" style={{ transform: mateState.facing === "right" ? "scaleX(-1)" : "none" }}>
                <CarabaoFigure
                  age={mateStage.age}
                  poseName={matePoseName}
                  coat={mate.look?.coat}
                  wearing={mate.wearing}
                  dirt={100 - mate.stats.clean}
                  foam={0}
                />
              </div>
              {sleeping && <span className="zzz" aria-hidden="true">Z<span>z</span><span>z</span></span>}
              {!sleeping && relEventReady && (
                <button
                  type="button"
                  className="mate-emote is-event"
                  onClick={onRelEvent}
                  title={`${mate.name} wants to talk about your herd!`}
                  aria-label={`${mate.name} has a relationship moment`}
                >
                  !
                </button>
              )}
              {!sleeping && !relEventReady && mateState.emote && (
                <span className="mate-emote" aria-hidden="true">
                  <img src={mateState.emote === "heart" ? "images/icons/heart.png" : "images/icons/note.png"} alt="" className="pixel" />
                </span>
              )}
            </div>
          )}

          {/* the active carabao */}
          <div
            ref={carabaoRef}
            className={carabaoClass}
            style={{
              left: pctX(carabao.x),
              bottom: pctY(SCENE_H - groundY),
              width: pctX(w),
              zIndex: (!mate || groundY >= mateY) ? 6 : 4,
              transition: walkTime ? `left ${walkTime}s linear` : "none"
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onContextMenu={e => { if (game.name) { e.preventDefault(); onOpen("closet") } }}
            onKeyDown={handleKey}
            tabIndex="0"
            role="button"
            aria-label={`${game.name || "Your new calf"}, ${mood.label.toLowerCase()}${visitor && visitor.id === "egret" ? "; Cattle egret on back, press Enter to say hi" : ". Press Enter to pet."}`}
          >
            {mate && game.name && <span className="carabao-tag">{game.name}</span>}
            <span className="carabao-shadow" aria-hidden="true"></span>
            <div className={bounce ? "carabao-bounce is-bouncing" : "carabao-bounce"} key={bounce}>
              <div className="carabao-move" style={{ "--tilt": carabao.facing === "right" ? "4deg" : "-4deg" }}>
                <div className="carabao-flip art" style={{ transform: flipped ? "scaleX(-1)" : "none" }}>
                  <CarabaoFigure age={stage.age} poseName={carabao.pose} coat={activeCoat} wearing={wearing} dirt={dirt} foam={foam} studying={studying && !sleeping}
                    perch={visitor && visitor.id === "egret" ? VISITORS[0] : null} />
                </div>
              </div>
            </div>
            {walkTime > 0 && <span className="dust" aria-hidden="true"><span></span><span></span><span></span></span>}
            {sleeping && <span className="zzz" aria-hidden="true">Z<span>z</span><span>z</span></span>}
            {tour === 1 && <span className="coach-arrow coach-carabao" aria-hidden="true"></span>}
          </div>

          {visitor && visitor.id !== "egret" && (() => {
            const info = VISITORS.find(v => v.id === visitor.id)
            return (
              <button
                key={visitor.key}
                type="button"
                className={`yard-visitor visitor-${info.id}`}
                style={{
                  left: pctX(visitor.x - info.w / 2),
                  top: pctY(visitor.y - info.h),
                  width: pctX(info.w),
                  transition: info.where === "walk" && !visitor.still ? "left 40s linear" : "none"
                }}
                onClick={meetVisitor}
                aria-label={`${info.name} is visiting. Say hi!`}
                title={`${info.name}: say hi!`}
              >
                <img src={info.img} alt="" className="pixel art" draggable="false" />
              </button>
            )
          })()}

          {sleeping && dreamPop && game.name && (
            <button
              type="button"
              className="dream-thought"
              style={{ left: pctX(carabao.x + 26), bottom: pctY(SCENE_H - groundY + 26) }}
              onClick={onDreamClick}
              aria-label={`Peek at ${name}'s dream`}
              title={`Peek at ${name}'s dream`}
            >
              <PixelGraphic name="dream" />
            </button>
          )}

          {particles.map(item => (
            <span key={item.id} className={`particle particle-${item.kind}`} style={{ left: pctX(item.x), top: pctY(item.y), animationDelay: `${item.delay}s` }} aria-hidden="true"></span>
          ))}

          {popups.map(pop => (
            <span key={pop.id} className="popup" style={{ left: pctX(pop.x), top: pctY(pop.y) }} aria-hidden="true">
              {pop.icon && <img src={pop.icon} alt="" className="pixel" />}{pop.text}
            </span>
          ))}

          {(isNight || sleeping) && FIREFLIES.map((fly, index) => (
            <span
              key={index}
              className={lit.includes(index) ? "firefly is-lit" : "firefly"}
              style={{ left: pctX(fly[0]), top: pctY(fly[1]), animationDelay: `${index * 0.7}s` }}
              onClick={() => tapFirefly(index)}
              aria-hidden="true"
            ></span>
          ))}

          <p
            className="speech"
            aria-live="polite"
            style={{
              left: pctX(headSpot),
              bottom: pctY(bubbleBottom),
              "--tail": tailPct + "%",
              transition: walkTime ? `left ${walkTime}s linear, bottom 0.25s ease-out` : "bottom 0.25s ease-out"
            }}
          >
            {speech}
          </p>
        </div>
      </div>

      {!adopting && <PaddyEdge game={game} onOpen={() => onOpen("field")} />}

      {!adopting && (
        <div className={`dock window ${decorating ? "is-decorating" : ""}`}>
          {decorating && (
            <div className="decorate-bar" role="toolbar" aria-label="Decorate the yard">
              <p className="decorate-help">
                <strong>Decorating.</strong> {decorPick ? `Tap the grass to place the ${DECOR.find(d => d.id === decorPick).name.toLowerCase()}. Tap a decoration to pick it back up.` : "Buy decorations in the store, or tap one in the yard to move it."}
              </p>
              <div className="decorate-row">
                {DECOR.filter(d => (game.decor?.owned?.[d.id] || 0) > 0).map(d => {
                  const left = decorLeft(game, d.id)
                  return (
                    <button key={d.id} type="button" className={`decorate-pick ${decorPick === d.id ? "is-on" : ""}`} disabled={left <= 0}
                      onClick={() => { setDecorPick(d.id); playSfx("click") }} aria-pressed={decorPick === d.id}
                      aria-label={`${d.name}, ${left} left to place`} title={d.name}>
                      <img src={d.img} alt="" className="pixel" />
                      <span>{left}</span>
                    </button>
                  )
                })}
                <span className="decorate-cozy">Cozy {cozyBonus(game)}/{MAX_COZY}</span>
                <button type="button" className="btn btn-small" onClick={() => onOpen("store", "decor")}>Shop</button>
                <button type="button" className="btn btn-small btn-yellow" onClick={toggleDecorating}>Done</button>
              </div>
            </div>
          )}
          <div className="dock-tools" role="toolbar" aria-label="Care tools">
            <button className={`tool-btn ${tool === "hand" ? "is-on" : ""}`} aria-pressed={tool === "hand"} onClick={() => { setTool("hand"); playSfx("click") }}>
              <img src="images/game/tool-hand.png" alt="" className="pixel" />Hand
            </button>
            <button className={`tool-btn ${tool === "brush" ? "is-on" : ""}`} aria-pressed={tool === "brush"} onClick={() => { setTool("brush"); playSfx("click") }}>
              <img src="images/game/tool-brush.png" alt="" className="pixel" />Brush
            </button>
            <span className="toolbar-line"></span>
            <button className="tool-btn" onClick={pet}><img src="images/icons/heart.png" alt="" className="pixel" />Pet</button>
            <button className={`tool-btn ${tour === 3 ? "is-coach" : ""}`} onClick={mudBath}><img src="images/icons/drop.png" alt="" className="pixel" />Mud bath</button>
            <button className={`tool-btn ${busy === "pump" ? "is-on" : ""}`} onClick={goPump}>
              <img src="images/game/pixel-pump.png" alt="" className="pixel" />{busy === "pump" ? "Pumping!" : "Rinse"}
            </button>
            <button className="tool-btn" onClick={scrubButton}><img src="images/game/tool-brush.png" alt="" className="pixel" />Scrub</button>
            <button className="tool-btn" onClick={kickBall}><PixelGraphic name="ball" className="mini-ball" />Play</button>
            <button className="tool-btn" onClick={() => { if (sleeping) return setBubble("zzz... (games tomorrow)"); onOpen("mangogame") }}><img src="images/game/pixel-food-mango.png" alt="" className="pixel" />Mangoes</button>
            <button className={`tool-btn ${decorating ? "is-on" : ""}`} aria-pressed={decorating} onClick={toggleDecorating}><img src="images/game/pixel-decor-santan.png" alt="" className="pixel" />Decorate</button>
            {sleeping && game.name && (
              <button className="tool-btn tool-sleep-btn" onClick={onWakeRequest} title={deepSleep ? `Peek at ${p.their} dream` : "Try to wake gently"}>
                <PixelGraphic name={deepSleep ? "dream" : "bell"} />{deepSleep ? "Dream" : "Wake up"}
              </button>
            )}
          </div>

          <div className="dock-food">
            <p className="food-bag-title">Food bag <span>(tap or drag onto {name})</span></p>
            <div className="food-items">
              {FOODS.filter(food => !food.seasonal || game.inventory[food.id] > 0 || getSeason(getNow()).pasko).map(food => (
                <button
                  key={food.id}
                  className={`food-item ${coachFood === food.id ? "is-coach" : ""} ${foodDrag && foodDrag.id === food.id ? "is-lifted" : ""}`}
                  disabled={game.inventory[food.id] <= 0}
                  onClick={() => foodClick(food)}
                  onPointerDown={event => foodDown(event, food)}
                  onPointerMove={foodMove}
                  onPointerUp={foodUp}
                  onPointerCancel={() => { foodPointer.current = { id: null }; setFoodDrag(null) }}
                  aria-label={`Feed ${food.name}, ${game.inventory[food.id]} left`}
                >
                  <img src={food.img} alt="" className="pixel" draggable="false" />
                  <span className="food-count">{game.inventory[food.id]}</span>
                  {coachFood === food.id && <span className="coach-arrow coach-food" aria-hidden="true"></span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {foodDrag && (
        <img
          src={FOODS.find(f => f.id === foodDrag.id).img}
          alt=""
          className={foodDrag.over ? "pixel food-ghost is-over" : "pixel food-ghost"}
          style={{ left: foodDrag.x, top: foodDrag.y }}
        />
      )}
    </div>
  )
}
