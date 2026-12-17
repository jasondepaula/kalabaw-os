// game.jsx = the rules. how needs go up and down over real time, and what happens on a new day.

// [AI ASSISTED BELOW] needs change based on how many real hours went by (even while the site is closed).
// hours can be a decimal, like 0.004 for 15 seconds.
function applyTime(game, hours, weather) {
  const night = isNightTime(weather, game)
  const raining = isRaining(weather)
  const feels = weather ? weather.feelsLikeTemperature?.degrees : 70
  const s = { ...game.stats }
  const up = game.upgrades || {}
  const mult = getMultipliers(game)

  s.hunger = clamp(s.hunger - (night ? 1.5 : 4) * hours)
  s.clean = clamp(s.clean - 1.5 * hours)

  // heat: positive = cooling off, negative = getting hot. hotter days = needs mud faster
  let heat = 2
  if (night) heat = 6
  else if (raining) heat = 4
  else if (feels >= 85) heat = -12
  else if (feels >= 75) heat = -7
  else if (feels >= 60) heat = -3
  if (heat < 0 && game.wearing?.head === "salakot") heat = heat * 0.8
  if (heat < 0 && (up.pit || 1) >= 5) heat = heat * 0.75
  s.cool = clamp(s.cool + heat * hours)

  let restMult = (up.kubo || 1) >= 2 ? 1.2 : 1
  if (hasTrait(game, "sleepyhead")) restMult = restMult * 1.25
  s.energy = clamp(s.energy + (night ? 12 * restMult : 4) * hours)

  // happiness slowly follows how well they're taken care of
  const happyFloor = (up.yard || 1) >= 2 ? 6 : 0
  const target = clamp((s.hunger + s.clean + s.cool) / 3 + happyFloor)
  s.happy = clamp(s.happy + (target - s.happy) * Math.min(1, 0.15 * hours))

  // crops grow at their own pace; watered plots / rain = 2x, plus active growth boost & outfit perks!
  const maxPlots = getPlotCount(game)
  const plots = game.plots.map((plot, i) => {
    if (i >= maxPlots || plot.state !== "planted") return plot
    const crop = CROPS.find(c => c.id === (plot.crop || "rice")) || CROPS[3]
    const speed = (raining || plot.watered ? 2 : 1) * mult.growth
    return { ...plot, growth: Math.min(1, plot.growth + (hours / crop.hours) * speed) }
  })

  return { ...game, stats: s, plots: plots }
}

// study focus sessions give planted crops a little extra sunshine growth
function boostCrops(plots, hours, limit) {
  const max = limit || plots.length
  return plots.map((plot, i) => {
    if (i >= max || plot.state !== "planted") return plot
    const crop = CROPS.find(c => c.id === (plot.crop || "rice")) || CROPS[3]
    return { ...plot, growth: Math.min(1, plot.growth + hours / crop.hours) }
  })
}

// runs once on your first visit of each day. gives morning bonus + fresh daily gifts + mail surprise!
// dev menu: see DEV_ACTIONS entries in dev.jsx
function startNewDay(game, today) {
  const first = game.lastDay === ""
  const streak = game.lastDay === yesterdayKey() ? Math.max(1, game.streak + 1) : 1
  const coins = 6 + 3 * Math.min(streak, 6)
  const mango = streak % 7 === 0
  const daysCared = game.daysCared + 1
  const oldStage = getStage(game.daysCared).name
  const newStage = getStage(daysCared).name

  // every morning drops a surprise mystery mail crate on non-first days (mailbox caps at 5)
  const wantedCrate = !first ? (streak % 5 === 0 ? "balikbayan_crate" : "seed_crate") : ""
  const nextMail = [...(game.mail || [])]
  let mailCrate = ""
  let mailFull = false
  if (wantedCrate) {
    if (nextMail.length < 5) {
      nextMail.push({ id: Date.now() + Math.random(), crateId: wantedCrate, from: "Morning mail carabao" })
      mailCrate = wantedCrate
    } else {
      mailFull = true
    }
  }

  // ending yesterday happy OR sleeping on time without late-night wakes = morning rewards!
  const happyDay = !first && game.stats.happy >= 70
  const sleepBonus = !first && !game.sleepBySunset && (game.sleep?.wakes || 0) === 0 ? 5 : 0
  const friendAdd = (happyDay ? 3 : 0) + (sleepBonus > 0 ? 2 : 0)
  const friend = friendAdd > 0 ? friendPatch(game, friendAdd, true).friend : game.friend
  const nextHerd = (game.herd || []).map(m => ({ ...m, daysCared: (m.daysCared || 1) + 1 }))
  const hasMate = nextHerd.length > 0

  const next = {
    ...game,
    herd: nextHerd,
    friend: friend,
    streak: streak,
    daysCared: daysCared,
    lastDay: today,
    tasks: pickTasks(today),
    counts: {},
    dailyClaimDay: "",
    sleep: { day: today, wakes: 0, awakeUntil: 0, bedCheckDone: false, dreamCoinDay: "" },
    mail: nextMail.slice(-5),
    playGifts: { day: today, seconds: 0, claimed: [], round: 1 },
    coins: game.coins + coins + sleepBonus,
    inventory: { ...game.inventory, mango: game.inventory.mango + (mango ? 1 : 0) }
  }

  const news = {
    first: first,
    streak: streak,
    coins: coins,
    sleepBonus: sleepBonus,
    mango: mango,
    mailCrate: mailCrate,
    mailFull: mailFull,
    happyDay: happyDay,
    day2HerdHint: !first && !hasMate && daysCared === HERD_UNLOCK_DAY - 1,
    day3HerdUnlock: !first && !hasMate && daysCared >= HERD_UNLOCK_DAY,
    grewUp: !first && oldStage !== newStage ? newStage : ""
  }
  return { game: next, news: news }
}

// a list of what changed while you were away (for the morning postcard)
function awayNews(before, after, name) {
  const needs = []
  if (after.stats.hunger < 40 && before.stats.hunger >= 40) needs.push(`${name} got hungry.`)
  if (after.stats.clean < 40 && before.stats.clean >= 40) needs.push(`${name} got dirty.`)
  if (after.stats.cool < 40 && before.stats.cool >= 40) needs.push(`${name} got really hot.`)
  if (after.stats.energy >= 90 && before.stats.energy < 60) needs.push(`${name} got a good night's sleep.`)
  // something cute they did while you were away (only if you were gone for a bit)
  if (after.name && (Date.now() - before.lastTick) > 3600000) needs.push(awayFlavor(after))
  const ready = readyPlots(after)
  if (ready > 0) needs.push(`${ready} ${ready === 1 ? "crop is" : "crops are"} ready to harvest!`)
  return needs
}
// [END AI ASSISTED]
