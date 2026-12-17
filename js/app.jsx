// app.jsx = the whole desktop. holds the save file + weather and passes them to everything.
// APIs: class weather + geocode APIs, class OpenAI API (talk to your carabao),
// geolocation (browser), localStorage (browser), web audio (sound.jsx)

// [AI ASSISTED BELOW] testing helper: add ?sky=day, ?sky=hot, ?sky=rain, ?sky=night or ?sky=cloudy to the url
// to see the farm in that weather without waiting for it (URLSearchParams wasn't in class)
const TEST_SKY = new URLSearchParams(window.location.search).get("sky")

function applySkyMode(data, skyMode) {
  if (!data) return data
  const pick = TEST_SKY || (skyMode && skyMode !== "auto" ? skyMode : "")
  if (pick === "day") {
    return { ...data, isDaytime: true, _forcedSky: "day", temperature: { degrees: 76 }, feelsLikeTemperature: { degrees: 78 }, weatherCondition: { type: "CLEAR", description: { text: "Sunny" } }, precipitation: { probability: { percent: 0 } } }
  }
  if (pick === "hot") {
    return { ...data, isDaytime: true, _forcedSky: "hot", temperature: { degrees: 94 }, feelsLikeTemperature: { degrees: 101 }, weatherCondition: { type: "CLEAR", description: { text: "Sunny" } }, precipitation: { probability: { percent: 0 } } }
  }
  if (pick === "rain") {
    return { ...data, isDaytime: true, _forcedSky: "rain", temperature: { degrees: 72 }, feelsLikeTemperature: { degrees: 74 }, weatherCondition: { type: "RAIN", description: { text: "Rain" } }, precipitation: { probability: { percent: 90 } } }
  }
  if (pick === "cloudy") {
    return { ...data, isDaytime: true, _forcedSky: "cloudy", temperature: { degrees: 66 }, feelsLikeTemperature: { degrees: 66 }, weatherCondition: { type: "CLOUDY", description: { text: "Cloudy" } }, precipitation: { probability: { percent: 10 } } }
  }
  if (pick === "night") return { ...data, isDaytime: false, _forcedSky: "night" }
  return data
}
// [END AI ASSISTED]

// the sky behind everything. pixelated sun, moon, clouds and stars
function Sky({ kind }) {
  return (
    <div className="sky" aria-hidden="true">
      <span className="sky-stars"></span>
      <span className="sun"><PixelGraphic name="sun" /></span>
      <span className="moon"><PixelGraphic name="moon" /></span>
      <span className="cloud cloud-1"><PixelGraphic name="cloud" /></span>
      <span className="cloud cloud-2"><PixelGraphic name="cloud" /></span>
      <span className="cloud cloud-3"><PixelGraphic name="cloud" /></span>
      <span className="cloud cloud-4"><PixelGraphic name="cloud" /></span>
      <span className="sky-birds"><span></span><span></span></span>
    </div>
  )
}

// first day guide: what you have to do on each step + the coins you get
const TOUR = [
  null,
  { event: "pet", reward: 3 },
  { event: "feed", reward: 5 },
  { event: "mud", reward: 10 }
]

function App() {
  // one save file for the whole game. older versions saved the name + diary separately
  const [game, setGame] = React.useState(() => {
    const saved = load("kalabawGame", null)
    if (saved) return normalizeGame(saved)
    const fresh = newGame()
    fresh.name = load("kalabawName", "")
    fresh.diary = load("kalabawDiary", [])
    return fresh
  })
  const [settings, setSettings] = React.useState(() => ({ ...DEFAULT_SETTINGS, ...load("kalabawSettings", {}) }))
  // first visit = the full boot screen. after that, a quick fade (unless fast boot is off)
  const [booting, setBooting] = React.useState(() => {
    const saved = load("kalabawGame", null)
    const savedSettings = { ...DEFAULT_SETTINGS, ...load("kalabawSettings", {}) }
    if (!saved || !saved.name || !savedSettings.fastBoot) return "full"
    return "quick"
  })
  const [view, setView] = React.useState("yard")          // "yard" or "field"
  const [activeApp, setActiveApp] = React.useState("")    // "", "notebook", "store", "study", "gifts", "talk", "guestbook"
  const [notebookTab, setNotebookTab] = React.useState("today")
  const [giftsTab, setGiftsTab] = React.useState("free")
  const [spinning, setSpinning] = React.useState(null)
  const [spinResult, setSpinResult] = React.useState(null)
  const [tray, setTray] = React.useState("")              // "", "weather" or "radio"
  const [startOpen, setStartOpen] = React.useState(false)
  const [aboutOpen, setAboutOpen] = React.useState(false)
  const [controlsOpen, setControlsOpen] = React.useState(false)
  const [resetOpen, setResetOpen] = React.useState(false)
  const [news, setNews] = React.useState(null)
  const [place, setPlace] = React.useState(() => load("kalabawPlace", DEFAULT_PLACE))
  const [rawWeather, setRawWeather] = React.useState(() => load("kalabawLastWeather", null))
  const [weather, setWeather] = React.useState(() => {
    const cached = load("kalabawLastWeather", null)
    const savedSettings = { ...DEFAULT_SETTINGS, ...load("kalabawSettings", {}) }
    if (cached) return applySkyMode(cached, savedSettings.skyMode)
    // if ?sky= is set before weather arrives, build a quick placeholder sky so there's no flash
    if (TEST_SKY || (savedSettings.skyMode && savedSettings.skyMode !== "auto")) {
      return applySkyMode({ isDaytime: true, temperature: { degrees: 75 }, feelsLikeTemperature: { degrees: 76 }, weatherCondition: { type: "CLEAR", description: { text: "Sunny" } }, precipitation: { probability: { percent: 0 } } }, savedSettings.skyMode)
    }
    return null
  })
  const [status, setStatus] = React.useState("loading")
  const [say, setSay] = React.useState(null)              // something the carabao said in the talk window
  const [tryOn, setTryOn] = React.useState(null)          // outfit you're trying on in the store
  const [radio, setRadio] = React.useState(null)          // which tape is playing
  const [stampToast, setStampToast] = React.useState(null)
  const [study, setStudy] = React.useState({ active: false, running: false, minutes: 25, totalSec: 1500, leftSec: 1500, withRadio: true })
  const [reminders, setReminders] = React.useState(() => load("kalabawReminders", []))
  const [chores, setChores] = React.useState(() => load("kalabawChores", [
    { id: 1, text: "Check on my kalabaw", done: false },
    { id: 2, text: "Drink some water yourself", done: false },
    { id: 3, text: "Go outside for 10 minutes", done: false }
  ]))
  const [wakeGameOpen, setWakeGameOpen] = React.useState(false)
  const [bedtimeOpen, setBedtimeOpen] = React.useState(false)
  const [sleepModalOpen, setSleepModalOpen] = React.useState(false)
  const [adoptMateOpen, setAdoptMateOpen] = React.useState(false)
  const [relEventOpen, setRelEventOpen] = React.useState(false)
  const [dreamOpen, setDreamOpen] = React.useState(null)
  // dev menu state (off by default unless ?dev=1 or unlocked with password from Start menu)
  const [devEnabled, setDevEnabled] = React.useState(() => isDevMode())
  const [devOpen, setDevOpen] = React.useState(() => isDevMode() && new URLSearchParams(window.location.search).get("dev") === "1")
  const [devAuthOpen, setDevAuthOpen] = React.useState(false)
  const [graderOpen, setGraderOpen] = React.useState("")   // "" | "password" | "note"
  const [devTick, setDevTick] = React.useState(0)
  const [devVisitorCmd, setDevVisitorCmd] = React.useState(null)
  const backedUpRef = React.useRef(false)
  const [minigame, setMinigame] = React.useState("")      // "", "pump" or "mango"
  const [trickCmd, setTrickCmd] = React.useState(null)    // tells the yard to do a trick: { id, key }
  const [decorateCmd, setDecorateCmd] = React.useState(null)  // tells the yard to start decorating: { item, key }
  const [storeTab, setStoreTab] = React.useState("food")
  const remindersRef = React.useRef(reminders)
  remindersRef.current = reminders
  const weatherRef = React.useRef(weather)
  const plowingRef = React.useRef(false)
  const tourOpenTimer = React.useRef(null)
  const spinTimer = React.useRef(null)
  const gameRef = React.useRef(game)
  gameRef.current = game
  const stampedRef = React.useRef(new Set(game.stamps || []))
  const resettingRef = React.useRef(false)   // true while reset farm is erasing the save
  const heartsRef = React.useRef(getHearts(game))

  function getNightSleep(g) {
    const todayKey = dayKey(getNow())
    const sl = g.sleep || { day: "", wakes: 0, awakeUntil: 0, bedCheckDone: false, dreamCoinDay: "" }
    if (sl.day !== todayKey) return { day: todayKey, wakes: 0, awakeUntil: 0, bedCheckDone: false, dreamCoinDay: "" }
    return sl
  }

  const mood = getMood(game, weather)
  const petName = game.name || "Your kalabaw"
  const ready = readyPlots(game)
  const today = dayKey(getNow())
  const adopting = !booting && !game.name
  const touring = !booting && game.name !== "" && game.tour > 0
  // during the first-day tour, let the brand-new calf stay awake so the player isn't stuck at night
  const asleep = mood.key === "sleeping" && !touring
  const showPostcard = news && !news.first && !booting && game.name !== ""
  const nightSleep = getNightSleep(game)
  const deepSleep = asleep && nightSleep.wakes >= MAX_NIGHT_WAKES
  const nowClock = getNow().getTime()
  const nightAwakeSec = !asleep && isNightTime(weather, game) && nightSleep.awakeUntil > nowClock
    ? Math.max(0, Math.ceil((nightSleep.awakeUntil - nowClock) / 1000))
    : 0

  React.useEffect(() => () => {
    clearTimeout(tourOpenTimer.current)
    clearTimeout(spinTimer.current)
  }, [])
  React.useEffect(() => {
    stampedRef.current = new Set(game.stamps || [])
  }, [game.stamps])

  // save the game every time it changes
  React.useEffect(() => {
    // don't save again while resetting, or the old farm comes back after the reload
    if (resettingRef.current) return
    save("kalabawGame", game)
  }, [game])

  // save settings + tell sound.jsx about sound on/off and volume
  React.useEffect(() => {
    save("kalabawSettings", settings)
    setSoundSettings(settings.muted, settings.volume)
  }, [settings])

  // [AI ASSISTED BELOW] catch up on time that passed while the site was closed, and start a new day
  React.useEffect(() => {
    const now = Date.now()
    const hours = Math.min(72, (now - game.lastTick) / 3600000)
    let next = applyTime(game, hours, null)
    const needs = awayNews(game, next, game.name || "Your kalabaw")
    const today = dayKey(getNow())
    if (next.lastDay !== today) {
      const result = startNewDay(next, today)
      next = result.game
      setNews({ ...result.news, needs: needs })
    }
    next.lastTick = now
    setGame(next)
  }, [])

  // keep the needs going down while the page is open (every 15 seconds)
  React.useEffect(() => {
    const timer = setInterval(() => {
      setGame(g => {
        const now = Date.now()
        const next = applyTime(g, (now - g.lastTick) / 3600000, weatherRef.current)
        return { ...next, lastTick: now }
      })
    }, 15000)
    return () => clearInterval(timer)
  }, [])
  // [END AI ASSISTED]

  // get the weather whenever the place changes
  React.useEffect(() => {
    async function getWeather() {
      setStatus("loading")
      try {
        const response = await fetch(`${API_BASE}/weather?latitude=${place.lat}&longitude=${place.lng}`)
        const data = await response.json()
        if (!response.ok || data.error) throw new Error("weather error")
        save("kalabawLastWeather", data)
        setRawWeather(data)
        const sky = applySkyMode(data, settings.skyMode)
        setWeather(sky)
        weatherRef.current = sky
        setStatus("ok")
      } catch (error) {
        console.log(error)
        setStatus("error")
      }
    }
    getWeather()
    save("kalabawPlace", place)
  }, [place])

  // update the visible weather right away when the user picks a sky preview mode
  React.useEffect(() => {
    const base = rawWeather || { isDaytime: true, temperature: { degrees: 75 }, feelsLikeTemperature: { degrees: 76 }, weatherCondition: { type: "CLEAR", description: { text: "Sunny" } }, precipitation: { probability: { percent: 0 } } }
    if (!rawWeather && !TEST_SKY && settings.skyMode === "auto") return
    const sky = applySkyMode(base, settings.skyMode)
    setWeather(sky)
    weatherRef.current = sky
  }, [settings.skyMode])

  // the carabao writes about the weather once a day (only for real weather)
  React.useEffect(() => {
    if (!weather || TEST_SKY || settings.skyMode !== "auto" || !game.name) return
    const today = dayKey(getNow())
    if (game.lastWeatherEntry === today) return
    const feels = Math.round(weather.feelsLikeTemperature?.degrees)
    const sky = (weather.weatherCondition?.description?.text || "").toLowerCase()
    let text = `${feels}° and ${sky} in ${place.name.toLowerCase()}.`
    if (feels >= 85) text += " way too hot. mud all day."
    else if (isRaining(weather)) text += " rain = free mud!!"
    else if (feels < 50) text += " brrr. no mud today."
    else text += " good day to plow."
    updateGame(g => ({ lastWeatherEntry: today, diary: addDiary(g, text) }))
  }, [weather, game.name])

  // check passive stamps (rainy visit + 3 day streak)
  React.useEffect(() => {
    if (!game.name) return
    if (weather && isRaining(weather)) awardStamp("rain_dance")
    if (game.streak >= 3) awardStamp("streak_3")
  }, [weather, game.streak, game.name])

  React.useEffect(() => {
    if (!stampToast) return
    const timer = setTimeout(() => setStampToast(null), 3500)
    return () => clearTimeout(timer)
  }, [stampToast])

  // save reminders & chores
  React.useEffect(() => {
    save("kalabawReminders", reminders)
  }, [reminders])
  React.useEffect(() => {
    save("kalabawChores", chores)
  }, [chores])

  // [AI ASSISTED BELOW] study countdown + live document title + reminder bell checker
  React.useEffect(() => {
    if (!study.running) {
      document.title = "Kalabaw OS | your pocket carabao"
      return
    }
    document.title = `${formatTimer(study.leftSec)} • Kalabaw OS`
    const timer = setInterval(() => {
      setStudy(s => {
        if (!s.running) return s
        if (s.leftSec <= 1) return { ...s, running: false, active: false, leftSec: 0 }
        return { ...s, leftSec: s.leftSec - 1 }
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [study.running, study.leftSec])

  React.useEffect(() => {
    if (study.leftSec !== 0 || study.active) return
    // finished a full study session -> coins, crop growth, seed/crate drop, and 2x coins rush (10m+ for loot/boosts)
    const snap = gameRef.current
    const mult = getMultipliers(snap)
    const quickSprint = study.minutes < 10
    const reward = quickSprint
      ? Math.max(2, Math.round(study.minutes * 0.8 * mult.coins * mult.study))
      : Math.max(10, Math.round(study.minutes * mult.coins * mult.study))
    const growthHrs = quickSprint ? Math.max(0.08, study.minutes / 30) : Math.max(0.35, study.minutes / 30)
    const boostMins = quickSprint ? 0 : (study.minutes >= 45 ? 6 : 4)
    let crateDrop = null
    let extraSeed = null
    if (study.minutes >= 45) crateDrop = "hat_crate"
    else if (study.minutes >= 25) crateDrop = "seed_crate"
    else if (study.minutes >= 10) extraSeed = rollSeedOfTier(Math.random() < 0.35 ? "rare" : "uncommon")

    updateGame(g => {
      const inv = { ...g.inventory }
      if (extraSeed) inv[extraSeed.seedKey] = (inv[extraSeed.seedKey] || 0) + 2
      const crates = { ...g.crates }
      if (crateDrop) crates[crateDrop] = (crates[crateDrop] || 0) + 1
      const now = Date.now()
      return {
        coins: g.coins + reward,
        inventory: inv,
        crates: crates,
        boosts: boostMins > 0
          ? { ...g.boosts, coinsUntil: Math.max(now, g.boosts?.coinsUntil || 0) + boostMins * 60000 }
          : g.boosts,
        stats: { ...g.stats, happy: addHappy(g, quickSprint ? 3 : 10) },
        plots: boostCrops(g.plots, growthHrs, getPlotCount(g)),
        study: { sessions: (g.study?.sessions || 0) + 1, minutes: (g.study?.minutes || 0) + study.minutes },
        diary: addDiary(g, `studied for ${study.minutes} min! got +${reward} coins${crateDrop ? ", a mystery crate & 2x coins!" : (extraSeed ? ", seeds & 2x coins!" : ".")}`)
      }
    })
    countTask("study", 1)
    awardStamp("study_1")
    playSfx(crateDrop ? "jackpot" : "win")
    setSay({
      text: quickSprint
        ? `nice focus sprint!! +${reward} coins! (study 10m+ for seeds & 2x coins)`
        : `focus done!! +${reward} coins, 2x coins (${boostMins}m) & ${crateDrop ? "a free mystery crate!!" : `+2 ${extraSeed.name.toLowerCase()} seeds!`}`,
      id: Date.now(),
      sparkle: !quickSprint
    })
    setStudy(s => ({ ...s, leftSec: s.minutes * 60, totalSec: s.minutes * 60 }))
  }, [study.leftSec, study.active])

  // playtime gift clock (1s tick) + periodic surprise mystery mail deliveries
  React.useEffect(() => {
    if (adopting || booting) return
    const timer = setInterval(() => {
      const today = dayKey(getNow())
      const now = Date.now()
      let arrivedMail = false
      let backToSleep = false

      setGame(g => {
        const pg = g.playGifts || { day: today, seconds: 0, claimed: [], round: 1 }
        const resetDay = pg.day !== today
        const curSec = resetDay ? 0 : (pg.seconds || 0)
        const nextSec = curSec < 1680 ? curSec + 1 : curSec
        let mail = g.mail || []
        const meta = g.statsMeta || {}
        let nextMailAt = meta.nextMailAt || (now + 480000)

        const sl = g.sleep || { day: today, wakes: 0, awakeUntil: 0, bedCheckDone: false, dreamCoinDay: "" }
        let nextSleep = sl.day !== today
          ? { day: today, wakes: 0, awakeUntil: 0, bedCheckDone: false, dreamCoinDay: "" }
          : sl
        const clockMs = getNow().getTime()
        if (nextSleep.awakeUntil > 0 && clockMs >= nextSleep.awakeUntil) {
          nextSleep = { ...nextSleep, awakeUntil: 0 }
          backToSleep = true
        }

        if (g.name && now >= nextMailAt && mail.length < 3) {
          const r = Math.random()
          const crateId = r < 0.62 ? "seed_crate" : (r < 0.91 ? "hat_crate" : "balikbayan_crate")
          mail = [...mail, { id: now + Math.random(), crateId, from: "Yard post carabao" }]
          const gap = (g.upgrades?.yard || 1) >= 3 ? 300000 : 480000
          nextMailAt = now + gap
          arrivedMail = true
        }

        return {
          ...g,
          mail,
          sleep: nextSleep,
          statsMeta: { ...meta, nextMailAt },
          playGifts: resetDay
            ? { day: today, seconds: 1, claimed: [], round: 1 }
            : { ...pg, day: today, seconds: nextSec }
        }
      })

      if (arrivedMail) {
        playSfx("bell")
        setSay({ text: "ding dong! mystery crate in your mailbox!!", id: Date.now(), sparkle: true })
      }
      if (backToSleep) {
        setSay({ text: "*yawn* getting sleepy again... zzz", id: Date.now() })
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [adopting, booting])

  React.useEffect(() => {
    function checkDue() {
      const now = Date.now()
      const due = remindersRef.current.filter(r => !r.triggered && now >= r.dueAt)
      if (due.length === 0) return
      const dueIds = due.map(r => r.id)
      setReminders(list => list.map(r => (dueIds.includes(r.id) ? { ...r, triggered: true } : r)))
      playSfx("bell")
      playSfx("win")
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(`${game.name || "Kalabaw"} reminds you:`, { body: due[0].text })
      }
    }
    checkDue()
    const timer = setInterval(checkDue, 2000)
    return () => clearInterval(timer)
  }, [game.name])
  // [END AI ASSISTED]

  // night mode for the whole desktop. uses the weather's day/night, except:
  // - dev fake clock is on, or the weather fetch failed (old saved weather could be from last night),
  //   then it goes by the clock instead (night = 7pm to 6am)
  // ("denied" and "notfound" are just location messages, the weather itself is still fine then)
  const fakeClockActive = devEnabled && (DEV_CLOCK.fixedMs != null || DEV_CLOCK.offsetMs !== 0)
  const weatherFailed = status === "error" || !weather
  const curHour = getNow().getHours()
  const clockNight = curHour >= 19 || curHour < 6
  const isNight = weather?._forcedSky
    ? weather._forcedSky === "night"
    : (fakeClockActive || weatherFailed ? clockNight : !weather.isDaytime)
  const effectiveWeather = (weather && !weather._forcedSky && (fakeClockActive || weatherFailed))
    ? { ...weather, isDaytime: !isNight }
    : weather
  React.useEffect(() => {
    document.body.classList.toggle("night", isNight)
  }, [isNight])

  // changes part of the save file. example: updateGame(g => ({ coins: g.coins + 5 }))
  function updateGame(change) {
    setGame(g => ({ ...g, ...change(g) }))
  }

  // adds to today's task counters (feeding, petting, plowing...)
  // also checks today's wishes. arg is the specific thing, like which food or which song
  function countTask(id, amount, arg) {
    const check = progressWishes(gameRef.current.wishes, id, arg, amount)
    setGame(g => {
      const result = progressWishes(g.wishes, id, arg, amount)
      let next = { ...g, counts: { ...g.counts, [id]: (g.counts[id] || 0) + amount }, wishes: result.wishes }
      // each wish = coins + friendship. all of them = a bonus too
      result.finished.forEach(() => {
        next = { ...next, coins: next.coins + scaleCoins(5, next), ...friendPatch(next, 3) }
      })
      const allDone = next.wishes.list.length > 0 && next.wishes.list.every(w => w.done)
      if (allDone && !next.wishes.bonus) {
        next = { ...next, coins: next.coins + scaleCoins(12, next), wishes: { ...next.wishes, bonus: true }, ...friendPatch(next, 2) }
        next = { ...next, diary: addDiary(next, "every single one of my wishes came true today!!") }
      }
      return next
    })
    if (check.finished.length > 0) {
      const all = check.wishes.list.every(w => w.done)
      // wait a moment so it doesn't talk over what they just said about the food/song
      setTimeout(() => {
        playSfx(all ? "jackpot" : "win")
        setSay({
          text: all ? "ALL my wishes came true today!! ur the best (+12 bonus)" : "my wish came true!! thank u (+5 coins, +friendship)",
          id: Date.now(),
          sparkle: true
        })
      }, 2200)
    }
  }

  // new wishes every day (also gives old saves their first wishes)
  React.useEffect(() => {
    if (!game.name) return
    const today = dayKey(getNow())
    if (game.wishes?.day === today) return
    updateGame(g => ({ wishes: pickWishes(g) }))
  }, [game.name, game.lastDay, devTick])

  // [AI ASSISTED BELOW] filipino holidays: a free parol tree every december, and bibingka for each night of simbang gabi
  React.useEffect(() => {
    if (!game.name) return
    const now = getNow()
    const season = getSeason(now)
    const today = dayKey(now)
    const year = now.getFullYear()
    if (season.pasko && game.season?.parolYear !== year) {
      updateGame(g => ({
        season: { ...g.season, parolYear: year },
        decor: { ...g.decor, owned: { ...g.decor.owned, parol_tree: Math.max(1, g.decor.owned?.parol_tree || 0) } },
        diary: addDiary(g, "maligayang pasko!! we got a parol tree. it glows at night.")
      }))
      setTimeout(() => setSay({ text: "merry christmas!! we got a parol tree. put it in the yard! (Decorate)", id: Date.now(), sparkle: true }), 3000)
    }
    const nights = (game.season?.simbang || []).filter(d => d.startsWith(String(year)))
    if (season.simbang && !nights.includes(today)) {
      const total = nights.length + 1
      updateGame(g => ({
        season: { ...g.season, simbang: [...nights, today] },
        inventory: { ...g.inventory, bibingka: (g.inventory.bibingka || 0) + 1 },
        diary: addDiary(g, `simbang gabi night ${total} of 9. we got bibingka!!`)
      }))
      setTimeout(() => setSay({ text: `simbang gabi night ${total}/9!! here's a warm bibingka`, id: Date.now(), sparkle: true }), 5000)
      if (total >= 9) awardStamp("simbang_gabi")
    }
  }, [game.name, game.lastDay, devTick])
  // [END AI ASSISTED]

  // friendship heart level ups = reward + a happy moment
  React.useEffect(() => {
    const hearts = getHearts(game)
    if (hearts <= heartsRef.current) {
      heartsRef.current = hearts
      return
    }
    const gained = HEART_REWARDS.filter(r => r.hearts > heartsRef.current && r.hearts <= hearts)
    heartsRef.current = hearts
    updateGame(g => {
      let coins = g.coins
      const crates = { ...g.crates }
      gained.forEach(r => {
        coins = coins + (r.coins || 0)
        if (r.crateId) crates[r.crateId] = (crates[r.crateId] || 0) + 1
      })
      return { coins, crates, diary: addDiary(g, `we're at ${hearts} friendship ${hearts === 1 ? "heart" : "hearts"} now!!`) }
    })
    playSfx("jackpot")
    const last = gained[gained.length - 1]
    setSay({ text: `friendship ${hearts}/${MAX_HEARTS} hearts!! ${last ? heartRewardText(last, game).toLowerCase() : ""}`, id: Date.now(), sparkle: true })
  }, [game.friend?.xp])

  function claimTask(id) {
    const info = TASK_POOL.find(t => t.id === id)
    updateGame(g => ({
      coins: g.coins + info.reward,
      tasks: g.tasks.map(task => (task.id === id ? { ...task, claimed: true } : task))
    }))
  }

  function awardStamp(id) {
    const info = STAMPS.find(s => s.id === id)
    if (!info || stampedRef.current.has(id)) return
    stampedRef.current.add(id)
    updateGame(g => {
      const current = g.stamps || []
      if (current.includes(id)) return {}
      return {
        stamps: [...current, id],
        coins: g.coins + info.reward,
        diary: addDiary(g, `got the "${info.name.toLowerCase()}" stamp today!!`)
      }
    })
    playSfx("win")
    setStampToast({ name: info.name, reward: info.reward, icon: info.icon, id: Date.now() })
  }

  // ---------- onboarding ----------

  function adopt(name, pronoun, bedtime, coat) {
    const pickBed = bedtime || "22:00"
    const coatInfo = getCoatInfo(coat || "classic")
    updateGame(g => ({
      name: name,
      pronoun: pronoun,
      look: { coat: coatInfo.id, pitch: coatInfo.pitch },
      daysCared: TEST_DAY > 0 ? Math.max(g.daysCared || 1, TEST_DAY) : g.daysCared,
      bedtime: pickBed,
      sleepBySunset: false,
      tour: 1,
      diary: addDiary(g, `my new human named me ${name.toLowerCase()}. bedtime goal is ${formatBedtime(pickBed).toLowerCase()} so we can study in the evening!`)
    }))
    playSfx("win")
  }

  function adoptMate(name, pronoun, coat) {
    const coatInfo = getCoatInfo(coat || "caramel")
    const mate = {
      id: "c2",
      name: name,
      pronoun: pronoun,
      look: { coat: coatInfo.id, pitch: coatInfo.pitch },
      daysCared: 1,
      stats: { hunger: 80, clean: 85, cool: 80, energy: 95, happy: 80 },
      wearing: { head: null, neck: null, face: null, back: null },
      buddy: rollBuddy(),
      tricks: {},
      sleep: { day: "", wakes: 0, awakeUntil: 0, bedCheckDone: false, dreamCoinDay: "" }
    }
    updateGame(g => ({
      herd: [mate],
      rel: { ...defaultRelationship(), pendingEvent: "gift_help" },
      diary: addDiary(g, `${name.toLowerCase()} (${coatInfo.name.toLowerCase()}) joined our farm today!!`)
    }))
    setAdoptMateOpen(false)
    awardStamp("herd_2")
    playSfx("jackpot")
    setSay({ text: `yay!! welcome to the farm, ${name.toLowerCase()}!!`, id: Date.now(), sparkle: true })
  }

  function switchCarabao(targetId) {
    setTryOn(null)
    updateGame(g => swapActiveCarabao(g, targetId))
    const nextMate = gameRef.current.herd?.find(m => m.id === targetId)
    playSfx("pet", { pitch: nextMate?.look?.pitch || 1 })
    if (nextMate) setSay({ text: `hi!! it's ${nextMate.name.toLowerCase()}!`, id: Date.now() })
  }

  function resolveRelEvent(kind, choice) {
    const g0 = gameRef.current
    const mate = g0.herd?.[0]
    if (!mate) return
    const coinsAdd = choice.coins || 0
    updateGame(g => {
      const cur = { ...defaultRelationship(), ...(g.rel || {}) }
      const nextScore = Math.min(100, (cur.score || 0) + (choice.bond || 0))
      const isBig = kind === "big_question"
      const stats = { ...g.stats, happy: addHappy(g, choice.happy || 0) }
      return {
        coins: g.coins + coinsAdd,
        stats,
        rel: {
          ...cur,
          score: nextScore,
          pendingEvent: null,
          eventDay: dayKey(getNow()),
          spatUntil: 0,
          sweethearts: isBig ? !!choice.sweethearts : cur.sweethearts,
          milestoneChosen: isBig ? true : cur.milestoneChosen
        },
        diary: choice.diary ? addDiary(g, choice.diary) : g.diary
      }
    })
    setRelEventOpen(false)
    if (kind === "big_question") {
      awardStamp("best_pair")
      playSfx("jackpot")
    } else {
      playSfx("sparkle")
    }
    setSay({
      text: kind === "big_question"
        ? (choice.sweethearts ? `awww!! ${mate.name.toLowerCase()} & i are sweethearts now!! (+${coinsAdd} coins)` : `besties forever with ${mate.name.toLowerCase()}!! (+${coinsAdd} coins)`)
        : choice.diary,
      id: Date.now(),
      sparkle: true
    })
  }

  // the farm tells us when you pet / feed / mud bath, and the guide moves on
  function handleTour(event) {
    const step = game.tour
    if (!step) return
    const done = TOUR[step].event === event || (step === 3 && event === "plow")
    if (!done) return
    const next = step === 3 ? 0 : step + 1
    updateGame(g => ({
      tour: next,
      coins: g.coins + TOUR[step].reward,
      // make sure there's food for step 2
      inventory: next === 2 ? { ...g.inventory, kangkong: Math.max(1, g.inventory.kangkong) } : g.inventory
    }))
    if (next === 0) {
      playSfx("win")
      setSay({ text: "yay!! best first day ever. thank u!!", id: Date.now(), sparkle: true })
      clearTimeout(tourOpenTimer.current)
      tourOpenTimer.current = setTimeout(() => {
        setNotebookTab("today")
        setActiveApp("notebook")
      }, 1650)
    }
  }

  // ---------- opening and closing things ----------

  function selectGiftsTab(t) {
    const next = t || "free"
    setGiftsTab(next)
    setSpinResult(null)
    if (next === "crates" && (gameRef.current.mail?.length || 0) > 0) {
      updateGame(g => {
        const crates = { ...g.crates }
        ;(g.mail || []).forEach(m => { crates[m.crateId] = (crates[m.crateId] || 0) + 1 })
        return { crates, mail: [] }
      })
    }
  }

  function openApp(id, tab) {
    setStartOpen(false)
    setTray("")
    playSfx("click")
    if (id === "pumpgame" || id === "mangogame") {
      setMinigame(id === "pumpgame" ? "pump" : "mango")
      setActiveApp("")
      return
    }
    if (id === "field") {
      setView("field")
      setActiveApp("")
      setTryOn(null)
      return
    }
    if (id === "notebook" && tab) setNotebookTab(tab)
    if (id === "store") setStoreTab(tab || "food")
    if (id === "gifts") selectGiftsTab(tab || "free")
    if (id === "store") updateGame(() => ({ storeDay: dayKey(getNow()) }))
    else setTryOn(null)
    setActiveApp(id)
  }

  function closeApp() {
    setActiveApp("")
    setTryOn(null)
  }

  // taskbar buttons open the app, or close it if it's already open
  function toggleApp(id) {
    if (id === "field") {
      if (view === "field") setView("yard")
      else openApp("field")
      return
    }
    if (activeApp === id) closeApp()
    else openApp(id)
  }

  function toggleTray(id) {
    setStartOpen(false)
    setTray(tray === id ? "" : id)
    playSfx("click")
  }

  function changeSetting(key, value) {
    setSettings(s => ({ ...s, [key]: value }))
  }

  function startAction(action) {
    setStartOpen(false)
    if (action === "help" || action === "about") setAboutOpen(true)
    if (action === "controls") setControlsOpen(true)
    if (action === "guide") {
      updateGame(() => ({ tour: 1 }))
      setActiveApp("")
      setView("yard")
    }
    if (action === "boot") setBooting("full")
    if (action === "sleep") setSleepModalOpen(true)
    if (action === "guestbook") openApp("guestbook")
    if (action === "devUnlock") setDevAuthOpen(true)
    if (action === "dev") setDevOpen(true)
    if (action === "devOff") turnOffDev()
    if (action === "grader") setGraderOpen("password")
    // our own dialog instead of window.confirm (vs code's preview browser blocks confirm, so reset never ran)
    if (action === "reset") setResetOpen(true)
  }

  function resetFarm() {
    resettingRef.current = true
    stopTape()
    const keys = ["kalabawGame", "kalabawChat", "kalabawChat_c1", "kalabawChat_c2", "kalabawReminders", "kalabawChores", "kalabawName", "kalabawDiary"]
    keys.forEach(key => localStorage.removeItem(key))
    window.location.reload()
  }

  // [AI ASSISTED BELOW] developer / debug menu helpers (auto-backup once per load + real code paths)
  // dev menu: see DEV_ACTIONS entries in dev.jsx
  function ensureAutoBackup() {
    if (backedUpRef.current) return
    if (typeof writeDevBackup === "function") writeDevBackup()
    backedUpRef.current = true
  }

  function applyDevPatch(fn) {
    ensureAutoBackup()
    setGame(prev => {
      const patch = fn(prev) || {}
      return normalizeGame({ ...prev, ...patch, devTouched: true })
    })
    setDevTick(t => t + 1)
  }

  function skipDaysDev(days, keepStreak) {
    ensureAutoBackup()
    const count = Math.max(1, Math.min(30, days || 1))
    const todayNow = dayKey(getNow())
    let cur = { ...gameRef.current }
    let lastNews = null
    for (let i = 0; i < count; i++) {
      // use real yesterday/2-days-ago key so startNewDay executes its exact streak logic
      cur = { ...cur, lastDay: (keepStreak && (i === 0 ? true : true)) ? yesterdayKey() : daysAgoKey(2) }
      if (!keepStreak && i === 0) cur.lastDay = daysAgoKey(2)
      const res = startNewDay(cur, todayNow)
      cur = res.game
      lastNews = res.news
    }
    // a skipped day gets fresh wishes too (the real date didn't change, so the daily wish check won't do it)
    cur = { ...cur, wishes: pickWishes(cur) }
    const next = normalizeGame({ ...cur, lastTick: Date.now(), devTouched: true })
    setGame(next)
    setDevTick(t => t + 1)
    if (lastNews && !lastNews.first) setNews({ ...lastNews, needs: [] })
    const mailNote = lastNews?.mailCrate ? `, ${lastNews.mailCrate} in mail` : ""
    return `Skipped ${count} ${count === 1 ? "day" : "days"} (${keepStreak ? `streak ${next.streak}` : "streak broken"}): +${lastNews ? lastNews.coins + (lastNews.sleepBonus || 0) : 0} coins${mailNote}.`
  }

  function passHoursDev(hours) {
    ensureAutoBackup()
    const capped = Math.min(72, Math.max(0, Number(hours) || 0))
    const before = { ...gameRef.current, lastTick: Date.now() - capped * 3600000 }
    const next = applyTime(before, capped, weatherRef.current)
    const needs = awayNews(before, next, before.name || "Your kalabaw")
    const readyNow = readyPlots(next)
    setGame(normalizeGame({ ...next, lastTick: Date.now(), devTouched: true }))
    setDevTick(t => t + 1)
    if (capped >= 6 && needs.length > 0 && before.name) {
      setNews({ first: false, streak: next.streak, coins: 0, sleepBonus: 0, mango: false, mailCrate: "", grewUp: "", needs })
    }
    return `Passed ${capped}h (72h cap respected). Ready plots: ${readyNow}, away notes: ${needs.length}.`
  }

  function unlockDevWithPassword(pw) {
    if (pw !== undefined && (pw || "").trim() !== DEV_PASSWORD) return false
    setDevMode(true)
    setDevEnabled(true)
    setDevAuthOpen(false)
    setDevOpen(true)
    playSfx("jackpot")
    return true
  }

  function turnOffDev() {
    setDevMode(false)
    saveDevClock({ offsetMs: 0, fixedMs: null, seasonForce: "", hitboxes: false, animSpeed: 1 })
    setDevOpen(false)
    setDevAuthOpen(false)
    setDevEnabled(false)
    setDevTick(t => t + 1)
    playSfx("click")
  }

  const devTools = devEnabled ? {
    game,
    weather,
    mood,
    settings,
    applyDevPatch,
    status: () => {},
    skipDays: skipDaysDev,
    passHours: passHoursDev,
    setClock: patch => { saveDevClock(patch); setDevTick(t => t + 1) },
    spawnVisitor: id => { setView("yard"); setActiveApp(""); setDevVisitorCmd({ id, key: Date.now() }) },
    setSky: mode => changeSetting("skyMode", mode),
    openModal: (which, arg) => {
      if (which === "wake") setWakeGameOpen(true)
      else if (which === "bedtime") setBedtimeOpen(true)
      else if (which === "dream") {
        if (!arg) openRandomDream(dreamOpen?.id)
        else {
          const picked = DREAM_SCENES.find(d => d.id === arg) || DREAM_SCENES[0]
          setDreamOpen({ ...picked, coinBonus: 0, hint: "(dev preview)", spin: Date.now() })
        }
      } else if (which === "sleep") setSleepModalOpen(true)
      else if (which === "adoptMate") setAdoptMateOpen(true)
      else if (which === "relEvent") setRelEventOpen(true)
      else if (which === "controls") setControlsOpen(true)
      else if (which === "about") setAboutOpen(true)
      else if (which === "reset") setResetOpen(true)
      else if (which) openApp(which, arg)
    },
    setPendingRelEvent: (nextRel, openNow) => {
      const cleanRel = nextRel?.rel || nextRel
      applyDevPatch(() => ({ rel: cleanRel }))
      if (openNow) {
        setView("yard")
        setActiveApp("")
        setRelEventOpen(true)
      }
    },
    showPostcard: fakeNews => setNews(fakeNews),
    previewMoment: kind => {
      if (kind === "growup") {
        setNews({ first: false, streak: gameRef.current.streak || 1, coins: 9, sleepBonus: 0, mango: false, mailCrate: "", grewUp: "Grown", day2HerdHint: false, day3HerdUnlock: false, needs: ["(dev preview — save unchanged)"] })
      } else if (kind === "heart") {
        playSfx("jackpot")
        setSay({ text: `friendship heart up preview!! +10 coins & a crate (save unchanged)`, id: Date.now(), sparkle: true })
      } else if (kind === "stamp") {
        const st = STAMPS[0]
        playSfx("win")
        setStampToast({ name: `${st.name} (preview)`, reward: st.reward, icon: st.icon, id: Date.now() })
      }
    },
    finishStudyNow: () => {
      setStudy(s => ({ ...s, active: true, running: true, leftSec: 2, totalSec: Math.max(s.totalSec || 60, 2) }))
      playSfx("click")
    },
    triggerReminderNow: () => {
      setReminders(list => [...list, { id: Date.now() + Math.random(), text: "Dev test reminder", dueAt: Date.now() + 2000, triggered: false }])
      playSfx("click")
    },
    turnOffDev
  } : null
  // [END AI ASSISTED]

  function playRadio(id) {
    playTape(id)
    setRadio(id)
    const g = gameRef.current
    if (!g.name || asleep) return
    countTask("song", 1, id)
    // their secret favorite song makes them dance (once a day for the bonus)
    if (g.buddy?.favTape === id) {
      const firstTime = !(g.buddy.found || []).includes("favTape")
      updateGame(gg => {
        let patch = {
          buddy: firstTime ? { ...gg.buddy, found: [...gg.buddy.found, "favTape"] } : gg.buddy,
          diary: firstTime ? addDiary(gg, "my human found my favorite song!! i danced so hard") : gg.diary
        }
        if (!getDaily(gg).songDanced) {
          const fp = friendPatch(gg, 2)
          patch = { ...patch, stats: { ...gg.stats, happy: addHappy(gg, 8) }, friend: fp.friend, daily: { ...fp.daily, songDanced: true } }
        }
        return patch
      })
      playSfx("sparkle")
      setSay({ text: firstTime ? "WAIT. THIS IS MY SONG!!! *dances* (favorite found!)" : "my song!!! *dances*", id: Date.now(), sparkle: true })
    }
  }

  function stopRadio() {
    stopTape()
    setRadio(null)
  }

  function startStudy() {
    if (study.withRadio && radio === null) playRadio(isNight ? 4 : 1)
    setStudy(s => ({ ...s, active: true, running: true, totalSec: s.minutes * 60, leftSec: s.minutes * 60 }))
    playSfx("click")
  }

  function toggleStudy() {
    setStudy(s => ({ ...s, running: !s.running }))
    playSfx("click")
  }

  function stopStudy() {
    setStudy(s => ({ ...s, active: false, running: false, totalSec: s.minutes * 60, leftSec: s.minutes * 60 }))
    playSfx("click")
  }

  function setStudyLength(mins) {
    setStudy(s => ({ ...s, minutes: mins, totalSec: mins * 60, leftSec: mins * 60 }))
  }

  function addReminder(text, dueAt) {
    setReminders(list => [...list, { id: Date.now() + Math.random(), text, dueAt, triggered: false }].sort((a, b) => a.dueAt - b.dueAt))
    const today = dayKey(getNow())
    const meta = gameRef.current.statsMeta || {}
    const used = meta.remRewardDay === today ? (meta.remRewardsToday || 0) : 0
    if (used < 3) {
      updateGame(g => ({
        coins: g.coins + 2,
        statsMeta: { ...g.statsMeta, remRewardDay: today, remRewardsToday: used + 1 }
      }))
    }
    playSfx("click")
  }

  function deleteReminder(id) {
    setReminders(list => list.filter(r => r.id !== id))
  }

  function dismissReminder(id) {
    setReminders(list => list.filter(r => r.id !== id))
    const snap = gameRef.current
    const todayKey = dayKey(getNow())
    const meta = snap.statsMeta || {}
    const doneToday = meta.remDoneDay === todayKey ? (meta.remDoneToday || 0) : 0
    if (doneToday >= 5) {
      playSfx("click")
      setSay({ text: "checked off! (that's 5 reminder rewards for today)", id: Date.now() })
      return
    }
    const pay = scaleCoins(5, snap)
    const tierRoll = Math.random()
    const seed = rollSeedOfTier(tierRoll < 0.55 ? "common" : (tierRoll < 0.87 ? "uncommon" : "rare"))
    const nextTotal = (meta.remTotalDone || 0) + 1
    const gotCrate = nextTotal % 3 === 0

    updateGame(g => ({
      coins: g.coins + pay,
      inventory: { ...g.inventory, [seed.seedKey]: (g.inventory[seed.seedKey] || 0) + 1 },
      crates: gotCrate ? { ...g.crates, seed_crate: (g.crates?.seed_crate || 0) + 1 } : g.crates,
      stats: { ...g.stats, happy: addHappy(g, 4) },
      statsMeta: { ...g.statsMeta, remTotalDone: nextTotal, remDoneDay: todayKey, remDoneToday: doneToday + 1 }
    }))
    playSfx(gotCrate ? "jackpot" : "coin")
    setSay({
      text: gotCrate
        ? `3 reminders done!! +${pay}c, ${seed.name.toLowerCase()} seed & a free Seed Crate!!`
        : `good job!! +${pay} coins & +1 ${seed.name.toLowerCase()} seed!`,
      id: Date.now(),
      sparkle: gotCrate
    })
  }

  function snoozeReminder(id) {
    setReminders(list => list.map(r => (r.id === id ? { ...r, dueAt: Date.now() + 5 * 60000, triggered: false } : r)))
    playSfx("click")
  }

  function addChore(text) {
    setChores(list => [...list, { id: Date.now(), text, done: false }])
    playSfx("click")
  }

  function toggleChore(id) {
    setChores(list => list.map(c => (c.id === id ? { ...c, done: !c.done } : c)))
    playSfx("click")
  }

  function deleteChore(id) {
    setChores(list => list.filter(c => c.id !== id))
  }

  // ---------- night wake-up minigame, bedtime check & randomized dreams ----------

  function handleWakeRequest() {
    const sl = getNightSleep(gameRef.current)
    if (sl.wakes < MAX_NIGHT_WAKES) {
      setWakeGameOpen(true)
    } else if (!sl.bedCheckDone) {
      setBedtimeOpen(true)
    } else {
      openRandomDream()
    }
  }

  function finishWake(gentle) {
    const todayKey = dayKey(getNow())
    const sl = getNightSleep(gameRef.current)
    const until = getNow().getTime() + NIGHT_WAKE_MS
    setWakeGameOpen(false)
    updateGame(g => ({
      sleep: { ...sl, day: todayKey, wakes: sl.wakes + 1, awakeUntil: until },
      stats: gentle ? g.stats : { ...g.stats, happy: clamp(g.stats.happy - 10) },
      diary: addDiary(
        g,
        gentle
          ? "woke up gently past bedtime (0 grumpy feelings!)."
          : "got startled awake past bedtime (-10 happy)..."
      )
    }))
    if (gentle) {
      awardStamp("gentle_waker")
      playSfx("sparkle")
      setSay({ text: "*yawn* okay i'm up!! u woke me so nicely", id: Date.now(), sparkle: true })
    } else {
      playSfx("oops")
      setSay({ text: "BWAH!! why'd u wake me like that?! (-10 happy)", id: Date.now() })
    }
  }

  function tuckIn() {
    updateGame(g => ({
      sleep: { ...getNightSleep(g), awakeUntil: 0 }
    }))
    playSfx("bell")
    setSay({ text: "nighty night... zzz", id: Date.now() })
  }

  function openRandomDream(avoidId) {
    const pool = DREAM_SCENES.filter(d => d.id !== avoidId)
    const pick = pool[Math.floor(Math.random() * pool.length)] || DREAM_SCENES[0]
    const todayKey = dayKey(getNow())
    const sl = getNightSleep(gameRef.current)
    const coinBonus = sl.dreamCoinDay !== todayKey ? 2 : 0

    updateGame(g => ({
      coins: g.coins + coinBonus,
      sleep: { ...getNightSleep(g), day: todayKey, dreamCoinDay: todayKey },
      diary: addDiary(g, pick.diary)
    }))
    awardStamp("dream_walker")
    playSfx("bell")
    // sometimes they sleep-talk a hint about a secret favorite you haven't found yet
    const g = gameRef.current
    const found = g.buddy?.found || []
    let hint = ""
    if (Math.random() < 0.5 && !found.includes("favFood")) hint = `mmm... ${FOOD_HINTS[g.buddy.favFood]}...`
    else if (Math.random() < 0.5 && !found.includes("favTape")) hint = `*hums a song from side ${TAPES.find(t => t.id === g.buddy.favTape).side} of the radio*`
    setDreamOpen({ ...pick, coinBonus, hint, spin: Date.now() })
  }

  function saveSleepSchedule(bedtime, sleepBySunset) {
    updateGame(g => ({
      bedtime: bedtime || "22:00",
      sleepBySunset: !!sleepBySunset,
      sleep: { ...getNightSleep(g), awakeUntil: 0 }
    }))
    setSleepModalOpen(false)
    playSfx("click")
    setSay({
      text: sleepBySunset
        ? "okay! i'll follow sunset and sleep when it gets dark."
        : `got it! i'll keep u company until ${formatBedtime(bedtime || "22:00")}!`,
      id: Date.now()
    })
  }

  function confirmBedtimeAndDream() {
    const todayKey = dayKey(getNow())
    updateGame(g => ({
      sleep: { ...getNightSleep(g), day: todayKey, bedCheckDone: true }
    }))
    setBedtimeOpen(false)
    openRandomDream()
  }

  function goToSleepNow() {
    const todayKey = dayKey(getNow())
    updateGame(g => ({
      sleep: { ...getNightSleep(g), day: todayKey, bedCheckDone: true, awakeUntil: 0 }
    }))
    setBedtimeOpen(false)
    playSfx("bell")
    setSay({ text: "sweet dreams... see u in the morning!", id: Date.now() })
  }

  // ---------- roblox-style gifts, daily login, mystery crates & upgrades ----------

  function applyGiftReward(g, gift) {
    const now = Date.now()
    const inv = { ...g.inventory }
    const crates = { ...g.crates }
    const boosts = { ...g.boosts }

    if (gift.seedId) {
      const crop = CROPS.find(c => c.id === gift.seedId)
      if (crop) inv[crop.seedKey] = (inv[crop.seedKey] || 0) + (gift.seedQty || 1)
    }
    if (gift.mango) inv.mango = (inv.mango || 0) + gift.mango
    if (gift.crateId) crates[gift.crateId] = (crates[gift.crateId] || 0) + (gift.crateQty || 1)
    if (gift.bonusCrate) crates[gift.bonusCrate] = (crates[gift.bonusCrate] || 0) + 1
    if (gift.boost === "coins") boosts.coinsUntil = Math.max(now, boosts.coinsUntil || 0) + gift.boostMin * 60000
    if (gift.boost === "growth_luck") {
      boosts.growthUntil = Math.max(now, boosts.growthUntil || 0) + gift.boostMin * 60000
      boosts.luckUntil = Math.max(now, boosts.luckUntil || 0) + gift.boostMin * 60000
    }

    return {
      coins: g.coins + (gift.coins || 0),
      inventory: inv,
      crates,
      boosts
    }
  }

  function claimPlayGift(gift) {
    updateGame(g => {
      const pg = g.playGifts || { day: dayKey(getNow()), seconds: 0, claimed: [], round: 1 }
      if (pg.claimed.includes(gift.id) || pg.seconds < gift.sec) return {}
      return {
        ...applyGiftReward(g, gift),
        playGifts: { ...pg, claimed: [...pg.claimed, gift.id] }
      }
    })
    playSfx("jackpot")
    setSay({ text: `claimed free gift: ${gift.label.toLowerCase()}!!`, id: Date.now(), sparkle: true })
  }

  function resetPlayRound() {
    updateGame(g => ({
      playGifts: { day: dayKey(getNow()), seconds: 0, claimed: [], round: (g.playGifts?.round || 1) + 1 }
    }))
    playSfx("click")
  }

  function claimDailyReward(streakDay) {
    const today = dayKey(getNow())
    const reward = DAILY_REWARDS[streakDay - 1] || DAILY_REWARDS[0]
    updateGame(g => {
      if (g.dailyClaimDay === today) return {}
      return {
        ...applyGiftReward(g, reward),
        dailyClaimDay: today,
        diary: addDiary(g, `claimed day ${streakDay} daily reward (${reward.title.toLowerCase()})!`)
      }
    })
    playSfx("jackpot")
    setSay({ text: `day ${streakDay} daily reward claimed!!`, id: Date.now(), sparkle: true })
  }

  function buyCrate(crateId) {
    const crate = CRATES.find(c => c.id === crateId)
    if (!crate || gameRef.current.coins < crate.price) return
    updateGame(g => ({
      coins: g.coins - crate.price,
      crates: { ...g.crates, [crateId]: (g.crates?.[crateId] || 0) + 1 }
    }))
    playSfx("buy")
  }

  function equipOutfitItem(outfit) {
    updateGame(g => {
      const isOn = g.wearing?.[outfit.slot] === outfit.id
      return { wearing: { ...g.wearing, [outfit.slot]: isOn ? null : outfit.id } }
    })
    if (gameRef.current.wearing?.[outfit.slot] !== outfit.id) countTask("dress", 1)
    awardStamp("dressed_up")
    playSfx("click")
  }

  function clearOutfits() {
    updateGame(() => ({ wearing: { head: null, neck: null, face: null, back: null } }))
    playSfx("click")
  }

  // [AI ASSISTED BELOW] gacha crate roulette strip + guaranteed pity & dupe coin refund
  function openCrate(crateId) {
    const snap = gameRef.current
    const crate = CRATES.find(c => c.id === crateId)
    if (!crate || (snap.crates?.[crateId] || 0) <= 0 || spinning) return

    const mult = getMultipliers(snap)
    const tier = rollCrateTier(crate.weights, mult.luck, snap.pity, crate.minRarity)

    let dropItems = []
    let winCard = null
    let equipOutfit = null
    let isDupe = false
    let refundCoins = 0
    let bonusCoins = 0

    if (crate.kind === "seeds" || crate.kind === "combo") {
      const seedCount = crate.kind === "combo" ? 2 : crate.dropsCount
      for (let i = 0; i < seedCount; i++) {
        const sTier = i === 0 ? tier : rollCrateTier(crate.weights, mult.luck, null, crate.minRarity)
        const crop = rollSeedOfTier(sTier)
        const qty = sTier === "legendary" ? 1 : (sTier === "epic" ? 1 : 2)
        // two packets of the same seed show as one card ("4x kamote slips") instead of two matching cards
        const same = dropItems.find(d => d.crop && d.crop.id === crop.id)
        if (same) {
          same.qty = same.qty + qty
          same.label = `${same.qty}x ${crop.seedName}`
        } else {
          dropItems.push({ crop, qty, img: crop.img, rarity: crop.rarity, label: `${qty}x ${crop.seedName}`, sub: `${RARITIES[crop.rarity].label} crop (+${crop.coins}c harvest!)` })
        }
        if (!winCard) winCard = { img: crop.img, rarity: crop.rarity, label: crop.name }
      }
    }

    if (crate.kind === "outfits" || crate.kind === "combo") {
      const outfit = rollOutfitOfTier(tier)
      isDupe = (snap.owned || []).includes(outfit.id)
      const refundMap = { common: 12, uncommon: 20, rare: 35, epic: 55, legendary: 75 }
      refundCoins = isDupe ? (refundMap[outfit.rarity] || 20) : 0
      if (!isDupe) equipOutfit = outfit
      dropItems.unshift({
        outfit,
        rarity: outfit.rarity,
        label: outfit.name,
        sub: isDupe ? `Already owned! Refunded +${refundCoins} coins` : `${RARITIES[outfit.rarity].label} [${outfit.slot}] • ${outfit.perk}`
      })
      winCard = { outfit, rarity: outfit.rarity, label: outfit.name }
    }

    if (crate.kind === "combo") {
      bonusCoins = 15 + Math.floor(Math.random() * 16)
      dropItems.push({ img: "images/icons/coin.png", rarity: tier, label: `+${bonusCoins} coins`, sub: "Balikbayan bonus!" })
    }

    const strip = []
    for (let i = 0; i < 15; i++) {
      if (i === 12) {
        strip.push(winCard)
      } else {
        const decoys = crate.kind === "seeds" ? CROPS : OUTFITS
        const d = decoys[Math.floor(Math.random() * decoys.length)]
        strip.push(crate.kind === "seeds" ? { img: d.img, rarity: d.rarity, label: d.name } : { outfit: d, rarity: d.rarity, label: d.name })
      }
    }

    setSpinResult(null)
    updateGame(g => ({
      crates: { ...g.crates, [crateId]: Math.max(0, (g.crates?.[crateId] || 1) - 1) }
    }))
    setSpinning({ crateName: crate.name, targetRarity: tier, strip })

    // the drum roll file plays once over the whole spin. the code version is 5 little ticks
    if (SOUND_FILES.crate) playSfx("crate")
    else [0, 180, 380, 620, 920].forEach(delay => setTimeout(() => playSfx("crate"), delay))

    clearTimeout(spinTimer.current)
    spinTimer.current = setTimeout(() => {
      updateGame(g => {
        const inv = { ...g.inventory }
        const nextOwned = [...(g.owned || [])]
        dropItems.forEach(d => {
          if (d.crop) inv[d.crop.seedKey] = (inv[d.crop.seedKey] || 0) + d.qty
          if (d.outfit && !nextOwned.includes(d.outfit.id)) nextOwned.push(d.outfit.id)
        })
        const rareHit = (RARITIES[tier]?.rank || 1) >= 3
        const legHit = tier === "legendary"
        const headline = dropItems[0]?.label || crate.name
        return {
          coins: g.coins + refundCoins + bonusCoins,
          inventory: inv,
          owned: nextOwned,
          pity: {
            rare: rareHit ? 0 : (g.pity?.rare || 0) + 1,
            legendary: legHit ? 0 : (g.pity?.legendary || 0) + 1
          },
          diary: addDiary(g, `unboxed ${headline.toLowerCase()} (${RARITIES[tier].label.toLowerCase()}) from a ${crate.name.toLowerCase()}!`)
        }
      })
      countTask("crate", 1)
      if ((RARITIES[tier]?.rank || 1) >= 3) awardStamp("lucky_roll")
      playSfx((RARITIES[tier]?.rank || 1) >= 4 ? "jackpot" : "win")
      setSpinning(null)
      setSpinResult({
        rarity: tier,
        headline: dropItems[0]?.label || crate.name,
        items: dropItems,
        equipOutfit,
        subnote: isDupe ? "Duplicate protection gave you bonus coins!" : "Saved right to your bag!"
      })
    }, 1500)
  }
  // [END AI ASSISTED]

  function upgradeSpot(upgradeId) {
    const up = UPGRADES.find(u => u.id === upgradeId)
    if (!up) return
    const cur = gameRef.current.upgrades?.[upgradeId] || 1
    const next = up.levels.find(l => l.level === cur + 1)
    if (!next || gameRef.current.coins < next.cost) return
    updateGame(g => ({
      coins: g.coins - next.cost,
      upgrades: { ...g.upgrades, [upgradeId]: next.level },
      diary: addDiary(g, `upgraded ${up.name.toLowerCase()} to ${next.name.toLowerCase()}!`)
    }))
    awardStamp("builder")
    playSfx("jackpot")
    setSay({ text: `WHOA!! upgraded to ${next.name.toLowerCase()}!!`, id: Date.now(), sparkle: true })
  }

  function collectMail() {
    const list = gameRef.current.mail || []
    if (list.length > 0) {
      updateGame(g => {
        const crates = { ...g.crates }
        ;(g.mail || []).forEach(m => { crates[m.crateId] = (crates[m.crateId] || 0) + 1 })
        return { crates, mail: [] }
      })
      playSfx("jackpot")
      openApp("gifts", "crates")
      setSay({ text: `collected ${list.length} mystery ${list.length === 1 ? "crate" : "crates"} from the mail!`, id: Date.now(), sparkle: true })
    } else {
      openApp("gifts", "free")
    }
  }

  // ---------- minigames + tricks ----------

  // Pump.exe finished: cleaner the better you pumped; good pumps pay coins and dark-green perfects pay 2x (first 3 runs/day pay bonus coins & happy)
  function finishPumpGame(result) {
    const g0 = gameRef.current
    const d0 = getDaily(g0)
    if (result.score <= 0) {
      updateGame(g => ({
        stats: {
          ...g.stats,
          clean: clamp(g.stats.clean + 10),
          cool: clamp(g.stats.cool + 4)
        }
      }))
      setMinigame("")
      playSfx("oops")
      setSay({ text: "just a tiny trickle... aim for the green bar!", id: Date.now() })
      return
    }
    const paid = (d0.pumps || 0) < 3
    const neat = hasTrait(g0, "neat_freak")
    const coins = paid ? scaleCoins(result.score, g0) : 0
    const happyAdd = paid ? (2 + result.perfects * 2 + (result.perfects === 0 ? 1 : 0) + (neat ? 4 : 0)) : 0
    const allPerfect = result.perfects === result.strokes
    const pct = Math.round((result.score / result.maxScore) * 100)
    updateGame(g => {
      const d = getDaily(g)
      const stats = {
        ...g.stats,
        clean: clamp(g.stats.clean + 25 + Math.round((result.score / result.maxScore) * 70)),
        cool: clamp(g.stats.cool + 6 + result.score * 2)
      }
      return {
        coins: g.coins + coins,
        stats: { ...stats, happy: addHappy({ ...g, stats }, happyAdd) },
        daily: { ...d, pumps: (d.pumps || 0) + 1 },
        bests: {
          ...g.bests,
          pump: Math.max(g.bests?.pump || 0, result.score),
          pumpPct: Math.max(g.bests?.pumpPct || 0, pct)
        }
      }
    })
    setMinigame("")
    countTask("rinse", 1)
    if (allPerfect) awardStamp("pump_pro")
    playSfx(allPerfect ? "jackpot" : "splash")
    setSay({
      text: allPerfect
        ? (coins > 0 ? `PERFECT SPLASH!! i'm sparkling!! (+${coins} coins)` : "PERFECT SPLASH!! squeaky clean! (daily pump bonus already claimed)")
        : (coins > 0 ? `brrr!! so fresh. (+${coins} coins)` : "brrr!! so fresh. thank u!!"),
      id: Date.now(),
      sparkle: allPerfect
    })
  }

  function quickRinse() {
    const snap = gameRef.current
    const alreadyClean = snap.stats.clean >= 99
    const paid = !alreadyClean && (getDaily(snap).pumps || 0) < 3
    updateGame(g => {
      const d = getDaily(g)
      const canHappy = g.stats.clean < 99 && (d.pumps || 0) < 3
      const stats = { ...g.stats, clean: clamp(g.stats.clean + 45), cool: clamp(g.stats.cool + 10) }
      return {
        stats: { ...stats, happy: addHappy({ ...g, stats }, canHappy ? 2 : 0) },
        ...(canHappy ? { daily: { ...d, pumps: (d.pumps || 0) + 1 } } : {})
      }
    })
    setMinigame("")
    if (!alreadyClean) countTask("rinse", 1)
    playSfx("splash")
    setSay({ text: paid ? "cold cold cold!! ok i'm clean" : "already squeaky clean! refreshing splash though", id: Date.now() })
  }

  // Mango catch finished: coins for the score (reduced after 2 games a day), +1 mango on a good game
  function finishMangoGame(result) {
    const g0 = gameRef.current
    const daily = getDaily(g0)
    const games = daily.mangoGames || 0
    const base = games < 2 ? Math.floor(result.score * 0.6) : Math.floor(result.score * 0.25)
    const coins = base > 0 ? scaleCoins(base, g0) : 0
    const bonusMango = result.score >= 15 && !daily.mangoBonus
    updateGame(g => {
      const d = getDaily(g)
      const stats = { ...g.stats, energy: clamp(g.stats.energy - 15) }
      let patch = {
        coins: g.coins + coins,
        stats: { ...stats, happy: addHappy({ ...g, stats }, games < 2 ? 4 : 1) },
        bests: { ...g.bests, mango: Math.max(g.bests?.mango || 0, result.score) },
        daily: { ...d, mangoGames: (d.mangoGames || 0) + 1, mangoBonus: d.mangoBonus || bonusMango },
        inventory: bonusMango ? { ...g.inventory, mango: g.inventory.mango + 1 } : g.inventory
      }
      if (games === 0) {
        const fp = friendPatch({ ...g, daily: patch.daily }, 1)
        patch = { ...patch, friend: fp.friend, daily: fp.daily }
      }
      return patch
    })
    setMinigame("")
    if (result.caught >= 20) awardStamp("mango_catcher")
    playSfx("coin")
    setSay({ text: `${result.caught} mangoes!! +${coins} coins${bonusMango ? " and i saved one for later!" : ""}`, id: Date.now(), sparkle: result.score >= 15 })
  }

  // practice a trick (once a day, 3 days to learn) or show off one you know
  function doTrick(id) {
    const g = gameRef.current
    const today = dayKey(getNow())
    const st = trickState(g, id)
    const learned = st.practice >= PRACTICE_DAYS
    if (!learned && st.lastDay === today) return
    setActiveApp("")
    setTrickCmd({ id, key: Date.now() })
    countTask("trick", 1)
    // carabao festival (may 14-15): kneeling makes them extra proud
    if (id === "kneel" && getSeason(getNow()).festival) updateGame(gg => friendPatch(gg, 3))
    if (learned) {
      awardStamp("trick_star")
      // showing off: a little happy, 5 times a day
      updateGame(gg => {
        const d = getDaily(gg)
        if (d.shows >= 5) return {}
        return { stats: { ...gg.stats, happy: addHappy(gg, 3) }, daily: { ...d, shows: d.shows + 1 } }
      })
      return
    }
    const practice = st.practice + 1
    const info = TRICKS.find(t => t.id === id)
    updateGame(gg => {
      const fp = friendPatch(gg, 2)
      const patch = { tricks: { ...gg.tricks, [id]: { practice, lastDay: today } }, friend: fp.friend, daily: fp.daily }
      if (practice >= PRACTICE_DAYS) patch.diary = addDiary(gg, `i learned how to ${info.name.toLowerCase()}!! practice pays off.`)
      return patch
    })
    if (practice >= PRACTICE_DAYS) {
      awardStamp("trick_star")
      setTimeout(() => setSay({ text: `I LEARNED ${info.name.toUpperCase()}!! watch me do it anytime`, id: Date.now(), sparkle: true }), 2000)
    } else {
      setTimeout(() => setSay({ text: `almost got it! (${practice}/${PRACTICE_DAYS} practice days)`, id: Date.now() }), 2000)
    }
  }

  // first chat of the day makes them a little happier
  function handleTalk() {
    if ((game.counts.talk || 0) === 0) updateGame(g => ({ stats: { ...g.stats, happy: addHappy(g, 2) }, ...friendPatch(g, 1) }))
    countTask("talk", 1)
  }

  // [AI ASSISTED BELOW] escape key closes whatever is on top, and "?" toggles the controls guide
  // the listener is added once and always calls the newest version through a ref
  const escapeRef = React.useRef(null)
  escapeRef.current = () => {
    if (startOpen) setStartOpen(false)
    else if (tray) setTray("")
    else if (devAuthOpen) setDevAuthOpen(false)
    else if (graderOpen) setGraderOpen("")
    else if (devOpen) setDevOpen(false)
    else if (minigame) setMinigame("")
    else if (dreamOpen) setDreamOpen(null)
    else if (relEventOpen) setRelEventOpen(false)
    else if (adoptMateOpen) setAdoptMateOpen(false)
    else if (sleepModalOpen) setSleepModalOpen(false)
    else if (bedtimeOpen) setBedtimeOpen(false)
    else if (wakeGameOpen) setWakeGameOpen(false)
    else if (controlsOpen) setControlsOpen(false)
    else if (resetOpen) setResetOpen(false)
    else if (aboutOpen) setAboutOpen(false)
    else if (news) setNews(null)
    else if (activeApp) closeApp()
    else if (view === "field" && !plowingRef.current) setView("yard")
  }
  const helpRef = React.useRef(null)
  helpRef.current = () => {
    if (booting || adopting) return
    playSfx("click")
    setControlsOpen(v => !v)
  }
  React.useEffect(() => {
    function handleKey(event) {
      if (event.key === "Escape") escapeRef.current()
      else if (event.key === "?") {
        if (event.target && event.target.closest && event.target.closest("input, textarea, select")) return
        event.preventDefault()
        helpRef.current()
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [])
  // [END AI ASSISTED]

  function handleUseLocation() {
    if (!navigator.geolocation) {
      setStatus("denied")
      return
    }
    navigator.geolocation.getCurrentPosition(
      async position => {
        const { latitude, longitude } = position.coords
        let label = "your location"
        try {
          const response = await fetch(`${API_BASE}/geocode?latlng=${latitude},${longitude}`)
          const data = await response.json()
          const parts = data.results?.[0]?.address_components || []
          const city = parts.find(part => part.types.includes("locality"))
          const state = parts.find(part => part.types.includes("administrative_area_level_1"))
          if (city) label = state ? `${city.long_name}, ${state.short_name}` : city.long_name
        } catch (error) {
          console.log(error)
        }
        setPlace({ lat: latitude, lng: longitude, name: label })
      },
      () => setStatus("denied")
    )
  }

  async function searchCity(city) {
    try {
      // [AI ASSISTED BELOW] encodeURIComponent so cities with spaces, accents or & still work
      const response = await fetch(`${API_BASE}/geocode?address=${encodeURIComponent(city)}`)
      // [END AI ASSISTED]
      const data = await response.json()
      if (data.status === "ZERO_RESULTS") {
        setStatus("notfound")
        return
      }
      if (data.status !== "OK") throw new Error("geocode error")
      const result = data.results[0]
      setPlace({ lat: result.geometry.location.lat, lng: result.geometry.location.lng, name: result.formatted_address.split(",").slice(0, 2).join(",") })
    } catch (error) {
      console.log(error)
      setStatus("error")
    }
  }

  // ---------- what to show ----------

  // what the sky looks like
  const raining = isRaining(weather)
  const feels = weather ? weather.feelsLikeTemperature?.degrees : 70
  let skyKind = "day"
  if (isNight) skyKind = "night"
  else if (raining) skyKind = "rain"
  else if (feels >= 85) skyKind = "hot"
  else if (isCloudy(weather)) skyKind = "cloudy"

  // little badges on the taskbar so you know where to look
  const boosts = getMultipliers(game)
  const playSec = game.playGifts?.seconds || 0
  const playClaimed = game.playGifts?.claimed || []
  const nextPlayGift = PLAYTIME_GIFTS.find(pg => !playClaimed.includes(pg.id)) || null
  const playGiftLeft = nextPlayGift ? Math.max(0, nextPlayGift.sec - playSec) : null
  const playGiftReady = PLAYTIME_GIFTS.some(pg => !playClaimed.includes(pg.id) && playSec >= pg.sec)
  const totalCrates = getTotalCrates(game)
  const dailyDone = game.dailyClaimDay === today
  const mailCount = game.mail?.length || 0

  const activeReminder = reminders.find(r => r.triggered) || null
  const taskReady = game.tasks.some(task => {
    const info = TASK_POOL.find(t => t.id === task.id)
    return info && !task.claimed && (game.counts[task.id] || 0) >= info.goal
  })
  const badges = {}
  if (taskReady) badges.notebook = { short: "!", long: "a task is ready to claim" }
  if (ready > 0) badges.field = { short: String(ready), long: `${ready} ready to harvest` }
  if (game.storeDay !== today) badges.store = { short: "Deal", long: "today's deal is waiting" }
  if (study.active) badges.study = { short: formatTimer(study.leftSec), long: "study timer running" }
  else if (activeReminder) badges.study = { short: "!", long: "reminder waiting" }
  if (playGiftReady || !dailyDone || totalCrates > 0 || mailCount > 0) {
    const count = totalCrates + mailCount
    badges.gifts = { short: count > 0 ? String(count) : "!", long: "gifts or crates waiting" }
  }

  let tickerText = "★ Welcome to Kalabaw OS ★ Pick a name and adopt your carabao! ★"
  if (weather && game.name) {
    tickerText = `★ ${petName} is feeling: ${mood.label.toLowerCase()} ★ It feels like ${Math.round(weather.feelsLikeTemperature?.degrees)}° in ${place.name} ★ ${ready > 0 ? `${ready} rice ${ready === 1 ? "plot is" : "plots are"} ready to harvest ★` : "Plow the rice field to earn coins ★"} Day ${game.streak} streak, come back tomorrow for more coins ★ Sign my guestbook (it's in the Start menu now) ★`
    const minsToBed = !weather._forcedSky ? minutesUntilBedtime(game) : null
    if (minsToBed !== null && minsToBed > 0 && minsToBed <= 30 && !asleep) {
      tickerText += ` Wind-down: bedtime goal at ${formatBedtime(game.bedtime || "22:00")} soon ★`
    }
    if ((game.herd || []).length === 0) {
      const daysLeft = Math.max(0, HERD_UNLOCK_DAY - (game.daysCared || 1))
      if (daysLeft > 0) tickerText += ` Herd hint: a 2nd stray carabao unlocks on Day ${HERD_UNLOCK_DAY} (${daysLeft} more ${daysLeft === 1 ? "day" : "days"}) ★`
      else tickerText += ` Day ${HERD_UNLOCK_DAY} surprise: adopt your 2nd carabao in Notebook → Buddy! ★`
    }
    const season = getSeason(getNow())
    if (season.simbang) tickerText += " Simbang gabi: visit all 9 nights (Dec 16-24) for bibingka and a stamp ★"
    else if (season.pasko) tickerText += " Maligayang pasko! Put your free parol tree in the yard ★"
    if (season.festival) tickerText += " Carabao festival today! Kneeling earns extra friendship ★"
  }

  const devHitboxClass = devEnabled && DEV_CLOCK.hitboxes ? "dev-hitboxes" : ""
  const devSpeedClass = devEnabled && DEV_CLOCK.animSpeed === 0.4 ? "dev-speed-slow" : (devEnabled && DEV_CLOCK.animSpeed === 2 ? "dev-speed-fast" : "")

  return (
    <div className={`shell ${adopting ? "is-adopting" : ""} ${settings.reduceMotion ? "reduce-motion" : ""} ${devHitboxClass} ${devSpeedClass}`}>
      <h1 className="visually-hidden">Kalabaw OS{game.name ? `: ${game.name}'s farm` : ""}</h1>
      {settings.showTicker && <Ticker text={tickerText} />}

      <main className={`world sky-${skyKind}`}>
        <Sky kind={skyKind} />

        {!adopting && !booting && view === "yard" && (
          <div className="yard-top">
            <Hud
              game={game}
              mood={mood}
              onHelp={() => { playSfx("click"); setControlsOpen(true) }}
              onBuddy={() => openApp("notebook", "buddy")}
              onSwitchCarabao={switchCarabao}
              onAdoptMate={() => setAdoptMateOpen(true)}
            />
            <div className="yard-right">
              <ActionsBar
                boosts={boosts}
                playGiftLeft={playGiftLeft}
                playGiftReady={playGiftReady}
                boxCount={totalCrates + mailCount}
                nightAwakeSec={nightAwakeSec}
                onTuckIn={tuckIn}
                onOpenGifts={t => openApp("gifts", t || "free")}
                onOpenCloset={() => openApp("closet")}
              />
              {study.active && activeApp !== "study" && (
                <StudyBadge study={study} onOpen={() => openApp("study")} onToggle={toggleStudy} />
              )}
            </div>
            {touring && <TourNote step={game.tour} game={game} asleep={asleep} onSkip={() => updateGame(() => ({ tour: 0 }))} />}
          </div>
        )}

        {activeReminder && !adopting && (
          <ReminderAlert reminder={activeReminder} name={petName} onDone={dismissReminder} onSnooze={snoozeReminder} />
        )}

        {view === "yard" && (game.name || !booting) && (
          <FarmStage
            game={game}
            weather={weather}
            isNight={isNight}
            tour={touring ? game.tour : 0}
            adopting={adopting}
            tryOn={tryOn}
            say={say}
            radioOn={radio !== null}
            studying={study.running}
            activeReminder={activeReminder}
            deepSleep={deepSleep}
            minigame={minigame}
            trickCmd={trickCmd}
            decorateCmd={decorateCmd}
            devVisitorCmd={devVisitorCmd}
            onWakeRequest={handleWakeRequest}
            onDreamClick={() => openRandomDream(dreamOpen?.id)}
            onRelEvent={() => setRelEventOpen(true)}
            onUpdate={updateGame}
            onCount={countTask}
            onTour={handleTour}
            onStamp={awardStamp}
            onOpen={openApp}
            onCollectMail={collectMail}
            onHelp={() => { playSfx("click"); setControlsOpen(v => !v) }}
          />
        )}

        {view === "field" && (
          <FieldView
            game={game}
            weather={weather}
            studyBadge={study.active && activeApp !== "study" && !adopting ? <StudyBadge study={study} onOpen={() => openApp("study")} onToggle={toggleStudy} inField /> : null}
            onUpdate={updateGame}
            onCount={countTask}
            onTour={handleTour}
            onStamp={awardStamp}
            onUpgrade={upgradeSpot}
            onPlaying={playing => { plowingRef.current = playing }}
            onBack={() => setView("yard")}
          />
        )}

        {raining && <span className="rain-fx" aria-hidden="true"></span>}

        {stampToast && (
          <div className="stamp-toast window" role="status" aria-live="polite" onClick={() => openApp("notebook", "passport")}>
            <img src={stampToast.icon} alt="" className="pixel" />
            <span>Stamp unlocked: <strong>{stampToast.name}</strong> (+{stampToast.reward} coins)</span>
          </div>
        )}

        {adopting && (
          <Adoption
            place={place}
            status={status}
            onAdopt={adopt}
            onUseLocation={handleUseLocation}
            onSearch={searchCity}
            onDefaultPlace={() => setPlace(DEFAULT_PLACE)}
          />
        )}

        {activeApp === "notebook" && (
          <Notebook
            game={game}
            tab={notebookTab}
            onTab={setNotebookTab}
            onClaim={claimTask}
            chores={chores}
            onAddChore={addChore}
            onToggleChore={toggleChore}
            onDeleteChore={deleteChore}
            onTrick={doTrick}
            onSleepSchedule={() => { closeApp(); setSleepModalOpen(true) }}
            onSwitchCarabao={switchCarabao}
            onAdoptMate={() => { closeApp(); setAdoptMateOpen(true) }}
            onRelEvent={() => { closeApp(); setRelEventOpen(true) }}
            asleep={asleep}
            onClose={closeApp}
          />
        )}
        {activeApp === "store" && <Store game={game} startTab={storeTab} onPlaceDecor={item => { closeApp(); setView("yard"); setDecorateCmd({ item, key: Date.now() }) }} tryOn={tryOn} onTryOn={setTryOn} onUpdate={updateGame} onStamp={awardStamp} onUpgrade={upgradeSpot} onOpenGifts={t => openApp("gifts", t)} onOpenCloset={() => openApp("closet")} onClose={closeApp} />}
        {activeApp === "closet" && (
          <ClosetModal
            game={game}
            onToggleOutfit={equipOutfitItem}
            onClearAll={clearOutfits}
            onOpenBoxes={() => openApp("gifts", "crates")}
            onOpenStore={() => openApp("store")}
            onClose={closeApp}
          />
        )}
        {activeApp === "gifts" && (
          <GiftsModal
            game={game}
            tab={giftsTab}
            onTab={selectGiftsTab}
            spinning={spinning}
            spinResult={spinResult}
            onClaimPlayGift={claimPlayGift}
            onResetPlayRound={resetPlayRound}
            onClaimDaily={claimDailyReward}
            onBuyCrate={buyCrate}
            onOpenCrate={openCrate}
            onEquipOutfit={equipOutfitItem}
            onClose={closeApp}
          />
        )}
        {activeApp === "study" && (
          <StudyPanel
            game={game}
            study={study}
            reminders={reminders}
            onStudyStart={startStudy}
            onStudyToggle={toggleStudy}
            onStudyStop={stopStudy}
            onStudyLength={setStudyLength}
            onStudyRadio={val => setStudy(s => ({ ...s, withRadio: val }))}
            onAddReminder={addReminder}
            onDeleteReminder={deleteReminder}
            onClose={closeApp}
          />
        )}
        {activeApp === "talk" && <TalkDrawer game={game} mood={mood} weather={weather} place={place} studying={study.running} reminders={reminders} onTalk={handleTalk} onReply={text => setSay({ text: text, id: Date.now() })} onClose={closeApp} />}
        {activeApp === "guestbook" && <Guestbook onClose={closeApp} />}
      </main>

      {(startOpen || tray) && <div className="menu-catcher" onClick={() => { setStartOpen(false); setTray("") }}></div>}
      {startOpen && <StartMenu game={game} settings={settings} devEnabled={devEnabled} onSetting={changeSetting} onAction={startAction} />}
      {tray === "weather" && (
        <WeatherPopover weather={effectiveWeather} status={status} place={place} name={game.name} game={game} skyMode={settings.skyMode} onSkyMode={mode => changeSetting("skyMode", mode)} onUseLocation={handleUseLocation} onSearch={searchCity} onClose={() => setTray("")} />
      )}
      {tray === "radio" && (
        <RadioPopover isNight={isNight} playing={radio} settings={settings} onSetting={changeSetting} onPlay={playRadio} onStop={stopRadio} onClose={() => setTray("")} />
      )}

      <Taskbar
        active={view === "field" ? "field" : activeApp}
        onApp={toggleApp}
        startOpen={startOpen}
        onStart={() => { setTray(""); setStartOpen(!startOpen); playSfx("click") }}
        tray={tray}
        onTray={toggleTray}
        weather={effectiveWeather}
        badges={badges}
        hideApps={adopting || (touring && !asleep)}
        radioOn={radio !== null}
        muted={settings.muted}
        onMute={() => { changeSetting("muted", !settings.muted); playSfx("click") }}
        devEnabled={devEnabled}
        devOpen={devOpen}
        devTick={devTick}
        onToggleDev={() => setDevOpen(v => !v)}
      />

      {controlsOpen && <ControlsModal devEnabled={devEnabled} onClose={() => setControlsOpen(false)} />}
      {devAuthOpen && <DevPasswordModal onUnlock={unlockDevWithPassword} onClose={() => setDevAuthOpen(false)} />}
      {graderOpen === "password" && <GraderPasswordModal onUnlock={() => setGraderOpen("note")} onClose={() => setGraderOpen("")} />}
      {graderOpen === "note" && <GraderNote onClose={() => setGraderOpen("")} />}
      {devEnabled && devTools && (
        <DevLayer
          devEnabled={devEnabled}
          devOpen={devOpen}
          onToggleDev={val => setDevOpen(v => (typeof val === "boolean" ? val : !v))}
          onOpenDev={() => setDevOpen(true)}
          tools={devTools}
        />
      )}
      {minigame === "pump" && <PumpGame game={game} onFinish={finishPumpGame} onQuick={quickRinse} onCancel={() => setMinigame("")} />}
      {minigame === "mango" && <MangoGame game={game} onFinish={finishMangoGame} onCancel={() => setMinigame("")} />}
      {wakeGameOpen && (
        <WakeMinigameModal
          game={game}
          wakesUsed={nightSleep.wakes}
          maxWakes={MAX_NIGHT_WAKES}
          onWin={() => finishWake(true)}
          onFail={() => finishWake(false)}
          onCancel={() => setWakeGameOpen(false)}
        />
      )}
      {bedtimeOpen && (
        <BedtimeCheckModal
          game={game}
          maxWakes={MAX_NIGHT_WAKES}
          reminders={reminders}
          chores={chores}
          onToggleChore={toggleChore}
          onAddReminder={addReminder}
          onDismissReminder={dismissReminder}
          onPeekDream={confirmBedtimeAndDream}
          onGoSleep={goToSleepNow}
        />
      )}
      {dreamOpen && (
        <DreamModal
          game={game}
          dream={dreamOpen}
          deepSleep={deepSleep}
          canNewDream={true}
          onAnotherDream={() => openRandomDream(dreamOpen.id)}
          onWakeInstead={() => { setDreamOpen(null); handleWakeRequest() }}
          onClose={() => setDreamOpen(null)}
        />
      )}
      {sleepModalOpen && (
        <SleepScheduleModal
          game={game}
          weather={weather}
          onSave={saveSleepSchedule}
          onClose={() => setSleepModalOpen(false)}
        />
      )}
      {adoptMateOpen && (
        <AdoptMateModal
          game={game}
          onAdoptMate={adoptMate}
          onClose={() => setAdoptMateOpen(false)}
        />
      )}
      {relEventOpen && (
        <RelEventModal
          key={game.rel?.pendingEvent || "auto"}
          game={game}
          onResolve={resolveRelEvent}
          onClose={() => setRelEventOpen(false)}
        />
      )}
      {aboutOpen && <About onClose={() => setAboutOpen(false)} />}
      {resetOpen && (
        <Modal id="reset" title="Reset farm" icon="images/icons/drop.png" className="reset-modal" onClose={() => setResetOpen(false)}>
          <p>Reset the farm? This erases {game.name || "your kalabaw"} and all of your progress on this computer.</p>
          <p><strong>It can't be undone.</strong></p>
          <div className="postcard-actions">
            <button className="btn" onClick={() => setResetOpen(false)} autoFocus>Keep my farm</button>
            <button className="btn btn-danger" onClick={resetFarm}>Reset everything</button>
          </div>
        </Modal>
      )}
      {showPostcard && !adopting && (
        <MorningPostcard news={news} game={game} onOpen={id => { setNews(null); openApp(id, "today") }} onClose={() => setNews(null)} />
      )}
      {booting && <BootScreen name={game.name} mode={booting} first={!game.name} onDone={() => setBooting("")} />}
    </div>
  )
}

const container = document.getElementById("root")
const root = ReactDOM.createRoot(container)
root.render(<App />)
