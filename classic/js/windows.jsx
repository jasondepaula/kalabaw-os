// windows.jsx = the window frame, taskbar, boot screen and all the smaller windows
// (weather, to-do, radio, talk, diary, about). most of this is the same as v0.4.

// ---------- window frame (every window uses this) ----------

function Window({ id, title, icon, onClose, className, children }) {
  const [collapsed, setCollapsed] = React.useState(false)

  return (
    <section className={`window ${className || ""}`} aria-labelledby={`${id}-title`}>
      <div className="titlebar">
        <img src={icon} alt="" className="pixel title-icon" />
        <h2 id={`${id}-title`} className="title-text">{title}</h2>
        <button className="title-btn" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? `Show ${title}` : `Minimize ${title}`} aria-expanded={!collapsed}>
          {collapsed ? "□" : "_"}
        </button>
        <button className="title-btn" onClick={onClose} aria-label={`Close ${title}`}>×</button>
      </div>
      {!collapsed && <div className="window-body">{children}</div>}
    </section>
  )
}


// [AI ASSISTED BELOW] a bigger window that floats on top of the desktop (rice field + store).
// escape closes it.
function FloatWindow({ id, title, icon, onClose, children }) {
  React.useEffect(() => {
    function handleKey(event) {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [])

  return (
    <div className="float-layer">
      <section className={`window float-window float-${id}`} role="dialog" aria-labelledby={`${id}-title`}>
        <div className="titlebar">
          <img src={icon} alt="" className="pixel title-icon" />
          <h2 id={`${id}-title`} className="title-text">{title}</h2>
          <button className="title-btn" onClick={onClose} aria-label={`Close ${title}`} autoFocus>×</button>
        </div>
        <div className="window-body">{children}</div>
      </section>
    </div>
  )
}
// [END AI ASSISTED]


// ---------- scrolling news at the top (same trick as wallow weather) ----------

function Ticker({ text }) {
  return (
    <div className="ticker">
      <p className="ticker-text">{text}</p>
    </div>
  )
}


// ---------- taskbar on the bottom, like windows 98 ----------

function Taskbar({ openWindows, onToggle, onStart, weather }) {
  const [time, setTime] = React.useState(new Date())

  // update the clock every 30 seconds
  React.useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  const temp = weather ? Math.round(weather.temperature?.degrees) + "°F" : "--°F"

  return (
    <footer className="taskbar">
      <button className="start-btn" onClick={onStart}>
        <img src="images/favicon.png" alt="" className="pixel" />
        <span>Kalabaw</span>
      </button>

      <nav className="task-buttons" aria-label="Windows">
        {WINDOWS.map(win => (
          <button
            key={win.id}
            className={openWindows[win.id] ? "task-btn is-open" : "task-btn"}
            aria-pressed={openWindows[win.id]}
            onClick={() => onToggle(win.id)}
          >
            <img src={win.icon} alt="" className="pixel" />
            <span className="task-label">{win.title}</span>
          </button>
        ))}
      </nav>

      <div className="tray">
        <img src={getWeatherIcon(weather)} alt="" className="pixel" />
        <span>{temp}</span>
        <span className="tray-time">{time.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
      </div>
    </footer>
  )
}


// ---------- boot up screen ----------

function BootScreen({ name, onDone }) {
  const lines = [
    "KALABAW BIOS v0.4  (c) 2026 Jason Esclamada",
    "Checking mud levels ........ OK",
    "Counting blades of grass ... OK",
    "Warming up the rice field .. OK",
    "Tuning Kalabaw Radio ....... OK",
    `Waking up ${name || "your kalabaw"} ........ OK`
  ]
  const [shown, setShown] = React.useState(0)

  // show one line at a time, then close the boot screen
  React.useEffect(() => {
    if (shown < lines.length) {
      const timer = setTimeout(() => setShown(shown + 1), 350)
      return () => clearTimeout(timer)
    }
    const timer = setTimeout(onDone, 900)
    return () => clearTimeout(timer)
  }, [shown])

  const percent = Math.round((shown / lines.length) * 100)

  return (
    <div className="boot" onClick={onDone}>
      <div className="boot-text">
        {lines.slice(0, shown).map(line => (
          <p key={line}>{line}</p>
        ))}
      </div>

      <div className="boot-splash">
        <img src="images/favicon.png" alt="" className="pixel boot-logo" />
        <p className="boot-title">Kalabaw OS</p>
        <div className="boot-bar" role="progressbar" aria-label="Starting Kalabaw OS" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100">
          <span style={{ width: `${percent}%` }}></span>
        </div>
      </div>

      <button className="boot-skip" onClick={onDone} autoFocus>Skip</button>
    </div>
  )
}



// ---------- weather ----------

// a tip about what the weather means for your carabao
function weatherAdvice(weather, name) {
  const feels = weather.feelsLikeTemperature?.degrees
  if (!weather.isDaytime) return `It's night, so ${name} is asleep.`
  if (isRaining(weather)) return `Rain! Free mud for ${name}, and your rice grows 2x faster.`
  if (feels >= 85) return `Really hot. ${name} will need lots of mud baths today.`
  if (feels >= 75) return `Warm out. ${name} will want a mud bath soon.`
  if (feels < 50) return `Chilly. ${name} doesn't need mud today.`
  return `Nice weather for plowing.`
}

function FieldReport({ weather, status, place, name, onUseLocation, onSearch, onClose }) {
  const [city, setCity] = React.useState("")

  function handleSearch(event) {
    event.preventDefault()
    if (city.trim() === "") return
    onSearch(city.trim())
    setCity("")
  }

  return (
    <Window id="field" title={`Weather in ${place.name}`} icon="images/icons/sun.png" onClose={onClose} className="window-field">
      {weather ? (
        <>
          <div className="report-top">
            <img src={getWeatherIcon(weather)} alt="" className="pixel report-icon" />
            <p className="report-temp">{Math.round(weather.temperature?.degrees)}°</p>
          </div>
          <p className="report-text">
            Feels like {Math.round(weather.feelsLikeTemperature?.degrees)}° with {weather.relativeHumidity}% humidity
            and a {weather.precipitation?.probability?.percent || 0}% chance of rain. The sky is {(weather.weatherCondition?.description?.text || "unknown").toLowerCase()}.
          </p>
          <p className="verdict">{weatherAdvice(weather, name || "your kalabaw")}</p>
        </>
      ) : (
        <p className="report-loading">{status === "error" ? "The weather isn't loading." : "Checking the sky..."}</p>
      )}

      {status === "error" && <p className="error-msg">Couldn't load the weather. Try another city, or try again in a minute.</p>}
      {status === "notfound" && <p className="error-msg">Couldn't find that city. Check the spelling and try again.</p>}
      {status === "denied" && <p className="error-msg">Location is off. Type a city below instead.</p>}

      <div className="report-controls">
        <form className="input-row" onSubmit={handleSearch}>
          <label htmlFor="city-input" className="visually-hidden">City</label>
          <input id="city-input" value={city} onChange={event => setCity(event.target.value)} placeholder="Type a city" />
          <button className="btn">Go</button>
        </form>
        <button className="btn" onClick={onUseLocation}>Use my location</button>
      </div>
    </Window>
  )
}


// ---------- to do list ----------

function Chores({ onClose }) {
  const [chores, setChores] = React.useState(() => load("kalabawClassicChores", [
    { id: 1, text: "Check on my kalabaw", done: false },
    { id: 2, text: "Drink some water yourself", done: false },
    { id: 3, text: "Go outside for 10 minutes", done: false }
  ]))
  const [text, setText] = React.useState("")

  // save every time the list changes
  React.useEffect(() => {
    save("kalabawClassicChores", chores)
  }, [chores])

  function addChore(event) {
    event.preventDefault()
    if (text.trim() === "") return
    setChores([...chores, { id: Date.now(), text: text.trim(), done: false }])
    setText("")
  }

  function toggleChore(id) {
    setChores(chores.map(chore => (chore.id === id ? { ...chore, done: !chore.done } : chore)))
  }

  function deleteChore(id) {
    setChores(chores.filter(chore => chore.id !== id))
  }

  const left = chores.filter(chore => !chore.done).length

  return (
    <Window id="chores" title="Chores" icon="images/icons/check.png" onClose={onClose} className="window-chores">
      <div className="paper">
        <p className="chores-left">{left === 0 ? "All done! Go rest in the mud." : `${left} left today`}</p>
        <ul className="chore-list">
          {chores.map(chore => (
            <li key={chore.id} className={chore.done ? "is-done" : ""}>
              <input type="checkbox" id={`chore-${chore.id}`} checked={chore.done} onChange={() => toggleChore(chore.id)} />
              <label htmlFor={`chore-${chore.id}`}>{chore.text}</label>
              <button className="delete-btn" onClick={() => deleteChore(chore.id)} aria-label={`Delete ${chore.text}`}>×</button>
            </li>
          ))}
        </ul>
      </div>
      <form className="input-row" onSubmit={addChore}>
        <label htmlFor="chore-input" className="visually-hidden">New chore</label>
        <input id="chore-input" value={text} onChange={event => setText(event.target.value)} placeholder="Add a chore" />
        <button className="btn">Add</button>
      </form>
    </Window>
  )
}


// ---------- radio ----------

function Radio({ isNight, onClose }) {
  // at night the lullaby is picked by default
  const [selected, setSelected] = React.useState(isNight ? 4 : 1)
  const tape = TAPES.find(t => t.id === selected)

  return (
    <Window id="radio" title="Kalabaw Radio" icon="images/icons/note.png" onClose={onClose} className="window-radio">
      <div className="cassette">
        <div className="cassette-label">
          <span>Side {tape.side}</span>
          <strong>{tape.title}</strong>
        </div>
        <div className="reels">
          <span className="reel"></span>
          <span className="tape-window"></span>
          <span className="reel"></span>
        </div>
      </div>

      <p className="tape-note">{tape.note}</p>

      <ul className="tracklist">
        {TAPES.map(t => (
          <li key={t.id}>
            <button className={t.id === selected ? "is-selected" : ""} onClick={() => setSelected(t.id)}>
              <span className="track-num">{t.side}{t.id}</span>
              {t.title}
              <span className="track-length">{t.length}</span>
            </button>
          </li>
        ))}
      </ul>

      <button className="btn btn-wide" disabled>Play (sounds coming soon)</button>
    </Window>
  )
}


// ---------- talk to your carabao (openai api) ----------

function Talk({ name, mood, game, onTalk, onClose }) {
  const petName = name || "Kalabaw"
  // the hello message isnt saved in the list, so it always uses the newest name
  const [messages, setMessages] = React.useState([])
  const [text, setText] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const listRef = React.useRef(null)

  const ideas = ["Why do you love mud?", "What do you eat?", "What's your favorite song?"]

  // scroll to the newest message
  React.useEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, loading])

  async function sendMessage(newText) {
    if (newText.trim() === "" || loading) return

    const conversation = [...messages, { role: "user", content: newText }]
    setMessages(conversation)
    setText("")
    setLoading(true)
    onTalk()

    // the system message gives it a personality but doesnt show up as a bubble
    const system = {
      role: "system",
      content: `You are ${petName}, a friendly carabao (Filipino water buffalo) who lives on a retro website. Right now you are feeling: ${mood.label.toLowerCase()}. Your needs out of 100: hunger ${Math.round(game.stats.hunger)} (low = hungry), clean ${Math.round(game.stats.clean)}, cool ${Math.round(game.stats.cool)}, energy ${Math.round(game.stats.energy)}, happy ${Math.round(game.stats.happy)}. If a need is low, mention it. Answer in 1-3 short, lowercase, cozy sentences. You love mud, grass and naps. Answer in English.`
    }

    try {
      const response = await fetch(`${API_BASE}/openai/responses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({ input: [system, ...conversation] })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)

      setMessages([...conversation, { role: "assistant", content: data.text }])
    } catch (error) {
      setMessages([...conversation, { role: "assistant", content: "*confused moo* i couldnt hear you. try again in a bit?" }])
    }

    setLoading(false)
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage(text)
  }

  return (
    <Window id="talk" title={`Talk to ${petName}`} icon="images/icons/bubble.png" onClose={onClose} className="window-talk">
      <div className="chat" ref={listRef}>
        <p className="chat-msg assistant">
          <span className="chat-name">{petName}:</span> <span className="chat-text">hi it's {petName}. ask me anything (i know a lot about mud)</span>
        </p>
        {messages.map((message, index) => (
          <p key={index} className={`chat-msg ${message.role}`}>
            <span className="chat-name">{message.role === "user" ? "You" : petName}:</span> <span className="chat-text">{message.content}</span>
          </p>
        ))}
        {loading && <p className="chat-typing">{petName} is typing...</p>}
      </div>

      {messages.length === 0 && (
        <div className="ideas">
          {ideas.map(idea => (
            <button key={idea} className="btn btn-small" onClick={() => sendMessage(idea)}>{idea}</button>
          ))}
        </div>
      )}

      <form className="input-row" onSubmit={handleSubmit}>
        <label htmlFor="talk-input" className="visually-hidden">Message</label>
        <input id="talk-input" value={text} onChange={event => setText(event.target.value)} placeholder={loading ? `${petName} is thinking...` : `Say hi to ${petName}`} />
        <button className="btn btn-yellow" disabled={loading}>Send</button>
      </form>
    </Window>
  )
}


// ---------- diary (your carabao writes one entry a day) ----------

function Diary({ entries, name, onClose }) {
  return (
    <Window id="diary" title={`${name || "Kalabaw"}'s Diary`} icon="images/icons/book.png" onClose={onClose} className="window-diary">
      <div className="diary-page">
        {entries.length === 0 && <p className="diary-empty">nothing yet. come back after the weather loads!</p>}
        {entries.slice(0, 10).map((entry, index) => (
          <p key={index} className="diary-entry">
            <strong>{entry.date}</strong> {entry.text}
          </p>
        ))}
      </div>
      <p className="diary-note">{name || "Your kalabaw"} writes about the weather each day you visit, plus big moments.</p>
    </Window>
  )
}



// ---------- about popup ----------

function About({ onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose} onKeyDown={event => { if (event.key === "Escape") onClose() }}>
      <div className="window modal" role="dialog" aria-modal="true" aria-labelledby="about-title" onClick={event => event.stopPropagation()}>
        <div className="titlebar">
          <img src="images/favicon.png" alt="" className="pixel title-icon" />
          <h2 id="about-title" className="title-text">About Kalabaw OS</h2>
          <button className="title-btn" onClick={onClose} aria-label="Close About" autoFocus>×</button>
        </div>
        <div className="window-body about">
          <img src="images/game/farm-bg.png" alt="Pixel art of a golden rice field in front of a mountain" className="pixel about-img" />
          <p><strong>Kalabaw OS v0.5</strong> is a little computer where your carabao (kalabaw, the Filipino water buffalo) lives. Check on it every day: it gets hungry, dirty and hot while you're away, and it grows up the more days you take care of it.</p>
          <p>Carabaos don't have many sweat glands, so on hot days they cool off by wallowing in mud. Yours gets hot based on <em>your</em> real weather, and it sleeps when it's night where you are.</p>
          <h3>How to play</h3>
          <ul>
            <li>Click him to pet him. Drag him into the mud pit for a mud bath, or to the pump to rinse off.</li>
            <li>Pick the Brush and rub him to scrub off the mud.</li>
            <li>Tap or drag food from the food bag to feed him.</li>
            <li>Plow the rice field for coins, plant seedlings, and harvest them a few hours later.</li>
            <li>Come back every day for your streak bonus, new daily tasks and the store's daily deal.</li>
          </ul>
          <h3>Coming soon</h3>
          <ul>
            <li>My own pixel art and animations (these photos are placeholders)</li>
            <li>My own sound design for Kalabaw Radio and the farm</li>
          </ul>
          <h3>Credits</h3>
          <p className="credits">Made by Jason Esclamada for CSE 2004. Weather, geocoding and chat use the CSE 2004 class APIs. Placeholder photos from Wikimedia Commons, cut out and pixelated: "Bubalus bubalis - Water buffalo 05" and "06" by Zeynel Cebeci (CC BY-SA 4.0), "Carabao at Rest" by Mhlayson (CC BY-SA 4.0), "Bahay Kubo - Ifugao house" by Lien Bryan (CC BY 2.0), "Sari-Sari Store Cavite" by Glen from United States (CC BY 2.0), "Rice Paddy Near Bhumeshwar Hill" by Ritu2002 (CC0), "Mango Carabao" by Asit K. Ghosh (CC BY-SA 3.0), "Harvested - Kangkong" by Alpha from Melbourne (CC BY-SA 2.0), "Lakatan banana bunch (Philippines) 02" by Obsidian Soul (CC0), "Straw bale wall" by Trociny-atakujo (CC0), "Salakot Philippines 03" by FBenjr123 (CC BY-SA 4.0).</p>
          <button className="btn" onClick={onClose}>Back to my kalabaw</button>
        </div>
      </div>
    </div>
  )
}



// ---------- today: streak + daily tasks ----------

function Today({ game, onClaim, onClose }) {
  const name = game.name || "your kalabaw"
  const stage = getStage(game.daysCared)
  const week = [1, 2, 3, 4, 5, 6, 7]
  const streakInWeek = ((game.streak - 1) % 7) + 1

  return (
    <Window id="today" title="Today" icon="images/icons/check.png" onClose={onClose} className="window-today">
      <p className="streak"><strong>{game.streak}</strong> day streak</p>
      <div className="week" aria-label={`Day ${streakInWeek} of 7. Day 7 gives a free mango.`}>
        {week.map(day => (
          <span key={day} className={day <= streakInWeek ? "week-day is-done" : "week-day"}>
            {day === 7 ? <img src="images/game/food-mango.png" alt="" className="pixel" /> : day}
          </span>
        ))}
      </div>
      <p className="today-note">Visit every day for more coins. Day 7 = free mango.</p>

      <h3 className="today-heading">Daily tasks</h3>
      <ul className="tasks">
        {game.tasks.map(task => {
          const info = TASK_POOL.find(t => t.id === task.id)
          const progress = Math.min(game.counts[task.id] || 0, info.goal)
          const done = progress >= info.goal
          return (
            <li key={task.id} className={task.claimed ? "is-claimed" : ""}>
              <span className="task-text">{info.text.replace("{name}", name)}</span>
              <span className="task-progress">{progress}/{info.goal}</span>
              {task.claimed ? (
                <span className="task-claimed">Done</span>
              ) : (
                <button className="btn btn-small btn-yellow" disabled={!done} onClick={() => onClaim(task.id)}>
                  +{info.reward}
                </button>
              )}
            </li>
          )
        })}
      </ul>

      <p className="grow-note">
        <strong>{stage.name}</strong>
        <span>{stage.next ? `${stage.next - game.daysCared} more ${stage.next - game.daysCared === 1 ? "day" : "days"} of care until ${stage.nextName}.` : "Fully grown!"}</span>
      </p>
    </Window>
  )
}


// ---------- popup when you come back on a new day ----------

function WelcomeBack({ news, name, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose} onKeyDown={event => { if (event.key === "Escape") onClose() }}>
      <div className="window modal welcome" role="dialog" aria-modal="true" aria-labelledby="welcome-title" onClick={event => event.stopPropagation()}>
        <div className="titlebar">
          <img src="images/icons/sun.png" alt="" className="pixel title-icon" />
          <h2 id="welcome-title" className="title-text">{news.first ? "Welcome to Kalabaw OS" : "Welcome back!"}</h2>
          <button className="title-btn" onClick={onClose} aria-label="Close" autoFocus>×</button>
        </div>
        <div className="window-body">
          {news.first ? (
            <p>This is your carabao's farm. Name him in the farm window, then pet him, feed him, and keep him cool and clean. Come back every day!</p>
          ) : (
            <p className="welcome-streak">Day <strong>{news.streak}</strong> in a row!</p>
          )}
          <p className="welcome-reward">
            <img src="images/icons/coin.png" alt="" className="pixel" />+{news.coins} coins
            {news.mango && <> and a free <img src="images/game/food-mango.png" alt="" className="pixel" />mango</>}
          </p>
          {news.grewUp && <p className="welcome-grew">{name} grew up! Now a {news.grewUp.toLowerCase()}.</p>}
          {news.needs.length > 0 && (
            <>
              <p>While you were gone:</p>
              <ul className="welcome-needs">
                {news.needs.map(need => <li key={need}>{need}</li>)}
              </ul>
            </>
          )}
          <p>3 new daily tasks are waiting in Today.</p>
          <button className="btn btn-yellow" onClick={onClose}>Let's go</button>
        </div>
      </div>
    </div>
  )
}
