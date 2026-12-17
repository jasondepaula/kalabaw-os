// game.jsx = the rules. how needs go up and down over real time, and what happens on a new day.

// [AI ASSISTED BELOW] needs change based on how many real hours went by (even while the site is closed).
// hours can be a decimal, like 0.004 for 15 seconds.
function applyTime(game, hours, weather) {
  const night = weather ? !weather.isDaytime : false
  const raining = isRaining(weather)
  const feels = weather ? weather.feelsLikeTemperature?.degrees : 70
  const s = { ...game.stats }

  s.hunger = clamp(s.hunger - (night ? 1.5 : 4) * hours)
  s.clean = clamp(s.clean - 1.5 * hours)

  // heat: positive = cooling off, negative = getting hot. hotter days = needs mud faster
  let heat = 2
  if (night) heat = 6
  else if (raining) heat = 4
  else if (feels >= 85) heat = -12
  else if (feels >= 75) heat = -7
  else if (feels >= 60) heat = -3
  s.cool = clamp(s.cool + heat * hours)

  s.energy = clamp(s.energy + (night ? 12 : 4) * hours)

  // happiness slowly follows how well he's taken care of
  const target = (s.hunger + s.clean + s.cool) / 3
  s.happy = clamp(s.happy + (target - s.happy) * Math.min(1, 0.15 * hours))

  // rice takes 3 hours to grow, twice as fast in the rain
  const plots = game.plots.map(plot => {
    if (plot.state !== "planted") return plot
    return { ...plot, growth: Math.min(1, plot.growth + (hours / 3) * (raining ? 2 : 1)) }
  })

  return { ...game, stats: s, plots: plots }
}

// runs once on your first visit of each day. gives the streak reward + new tasks.
function startNewDay(game, today) {
  const first = game.lastDay === ""
  const streak = game.lastDay === yesterdayKey() ? game.streak + 1 : 1
  const coins = 10 + 5 * Math.min(streak, 6)
  const mango = streak % 7 === 0
  const daysCared = game.daysCared + 1
  const oldStage = getStage(game.daysCared).name
  const newStage = getStage(daysCared).name

  const next = {
    ...game,
    streak: streak,
    daysCared: daysCared,
    lastDay: today,
    tasks: pickTasks(today),
    counts: {},
    coins: game.coins + coins,
    inventory: { ...game.inventory, mango: game.inventory.mango + (mango ? 1 : 0) }
  }

  const news = {
    first: first,
    streak: streak,
    coins: coins,
    mango: mango,
    grewUp: !first && oldStage !== newStage ? newStage : ""
  }
  return { game: next, news: news }
}

// a list of what got low while you were away (for the welcome back popup)
function awayNews(before, after, name) {
  const needs = []
  if (after.stats.hunger < 40 && before.stats.hunger >= 40) needs.push(`${name} got hungry.`)
  if (after.stats.clean < 40 && before.stats.clean >= 40) needs.push(`${name} got dirty.`)
  if (after.stats.cool < 40 && before.stats.cool >= 40) needs.push(`${name} got really hot.`)
  const ready = after.plots.filter(p => p.state === "planted" && p.growth >= 1).length
  if (ready > 0) needs.push(`${ready} rice ${ready === 1 ? "plot is" : "plots are"} ready to harvest!`)
  return needs
}
// [END AI ASSISTED]
