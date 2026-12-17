// app.jsx = the whole desktop. holds the save file + weather and passes them to every window.
// APIs: class weather + geocode APIs, class OpenAI API (talk to your carabao),
// geolocation (browser), localStorage (browser)

function App() {
  // one save file for the whole game. older versions saved the name + diary separately
  const [game, setGame] = React.useState(() => {
    const saved = load("kalabawClassicGame", null)
    if (saved) return { ...newGame(), ...saved }
    const fresh = newGame()
    fresh.name = load("kalabawClassicName", "")
    fresh.diary = load("kalabawClassicDiary", [])
    return fresh
  })
  const [openWindows, setOpenWindows] = React.useState(() => ({ today: true, weather: true, diary: true, talk: true, chores: true, radio: false, ...load("kalabawClassicWindows2", {}) }))
  const [floating, setFloating] = React.useState("")   // "", "field" or "store"
  const [aboutOpen, setAboutOpen] = React.useState(false)
  const [booting, setBooting] = React.useState(true)
  const [news, setNews] = React.useState(null)
  const [place, setPlace] = React.useState(() => load("kalabawClassicPlace", DEFAULT_PLACE))
  const [weather, setWeather] = React.useState(null)
  const [status, setStatus] = React.useState("loading")
  const weatherRef = React.useRef(null)

  // save the game every time it changes
  React.useEffect(() => {
    save("kalabawClassicGame", game)
  }, [game])

  React.useEffect(() => {
    save("kalabawClassicWindows2", openWindows)
  }, [openWindows])

  // [AI ASSISTED BELOW] catch up on time that passed while the site was closed, and start a new day
  React.useEffect(() => {
    const now = Date.now()
    const hours = Math.min(72, (now - game.lastTick) / 3600000)
    let next = applyTime(game, hours, null)
    const needs = awayNews(game, next, game.name || "Your kalabaw")
    const today = dayKey(new Date())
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
        setWeather(data)
        weatherRef.current = data
        setStatus("ok")
      } catch (error) {
        console.log(error)
        setStatus("error")
      }
    }
    getWeather()
    save("kalabawClassicPlace", place)
  }, [place])

  // the carabao writes about the weather once a day
  React.useEffect(() => {
    if (!weather) return
    const today = dayKey(new Date())
    if (game.lastWeatherEntry === today) return
    const feels = Math.round(weather.feelsLikeTemperature?.degrees)
    const sky = (weather.weatherCondition?.description?.text || "").toLowerCase()
    let text = `${feels}° and ${sky} in ${place.name.toLowerCase()}.`
    if (feels >= 85) text += " way too hot. mud all day."
    else if (isRaining(weather)) text += " rain = free mud!!"
    else if (feels < 50) text += " brrr. no mud today."
    else text += " good day to plow."
    updateGame(g => ({
      lastWeatherEntry: today,
      diary: [{ date: new Date().toLocaleDateString([], { month: "short", day: "numeric" }), text: text }, ...g.diary].slice(0, 30)
    }))
  }, [weather])

  // night mode for the whole desktop
  const isNight = weather ? !weather.isDaytime : false
  React.useEffect(() => {
    document.body.classList.toggle("night", isNight)
  }, [isNight])

  // changes part of the save file. example: updateGame(g => ({ coins: g.coins + 5 }))
  function updateGame(change) {
    setGame(g => ({ ...g, ...change(g) }))
  }

  // adds to today's task counters (feeding, petting, plowing...)
  function countTask(id, amount) {
    setGame(g => ({ ...g, counts: { ...g.counts, [id]: (g.counts[id] || 0) + amount } }))
  }

  function claimTask(id) {
    const info = TASK_POOL.find(t => t.id === id)
    updateGame(g => ({
      coins: g.coins + info.reward,
      tasks: g.tasks.map(task => (task.id === id ? { ...task, claimed: true } : task))
    }))
  }

  function toggleWindow(id) {
    if (id === "field" || id === "store") {
      setFloating(floating === id ? "" : id)
      return
    }
    setOpenWindows({ ...openWindows, [id]: !openWindows[id] })
  }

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
      const response = await fetch(`${API_BASE}/geocode?address=${city}`)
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

  const mood = getMood(game, weather)
  const petName = game.name || "Your kalabaw"
  const nothingOpen = ["today", "weather", "diary", "talk", "chores", "radio"].every(id => !openWindows[id])
  const ready = game.plots.filter(p => p.state === "planted" && p.growth >= 1).length

  let tickerText = "★ Welcome to Kalabaw OS ★ Checking the sky... ★"
  if (weather) {
    tickerText = `★ ${petName} is feeling: ${mood.label.toLowerCase()} ★ It feels like ${Math.round(weather.feelsLikeTemperature?.degrees)}° in ${place.name} ★ ${ready > 0 ? `${ready} rice ${ready === 1 ? "plot is" : "plots are"} ready to harvest ★` : "Plow the rice field to earn coins ★"} Day ${game.streak} streak, come back tomorrow for more coins ★ Sign my guestbook (there isn't one yet) ★`
  }

  return (
    <>
      <Ticker text={tickerText} />

      <main className="desktop">
        <div className="col-main">
          <FarmWindow game={game} weather={weather} onUpdate={updateGame} onOpen={id => setFloating(id)} onCount={countTask} />

          <div className="win-row">
            {openWindows.talk && <Talk name={game.name} mood={mood} game={game} onTalk={() => countTask("talk", 1)} onClose={() => toggleWindow("talk")} />}
            {openWindows.chores && <Chores onClose={() => toggleWindow("chores")} />}
            {openWindows.radio && <Radio isNight={isNight} onClose={() => toggleWindow("radio")} />}
          </div>
        </div>

        <div className="col-side">
          {openWindows.today && <Today game={game} onClaim={claimTask} onClose={() => toggleWindow("today")} />}
          {openWindows.weather && <FieldReport weather={weather} status={status} place={place} name={game.name} onUseLocation={handleUseLocation} onSearch={searchCity} onClose={() => toggleWindow("weather")} />}
          {openWindows.diary && <Diary entries={game.diary} name={game.name} onClose={() => toggleWindow("diary")} />}
          {nothingOpen && <p className="empty-desktop">All the side windows are closed. Open them again from the taskbar.</p>}
        </div>
      </main>

      {floating === "field" && <RiceField game={game} weather={weather} onUpdate={updateGame} onCount={countTask} onClose={() => setFloating("")} />}
      {floating === "store" && <Store game={game} onUpdate={updateGame} onClose={() => setFloating("")} />}

      <Taskbar openWindows={{ ...openWindows, field: floating === "field", store: floating === "store" }} onToggle={toggleWindow} onStart={() => setAboutOpen(true)} weather={weather} />

      {aboutOpen && <About onClose={() => setAboutOpen(false)} />}
      {news && !booting && <WelcomeBack news={news} name={petName} onClose={() => setNews(null)} />}
      {booting && <BootScreen name={game.name} onDone={() => setBooting(false)} />}
    </>
  )
}

const container = document.getElementById("root")
const root = ReactDOM.createRoot(container)
root.render(<App />)
