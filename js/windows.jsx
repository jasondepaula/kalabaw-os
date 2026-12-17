// windows.jsx = the window frame, taskbar, start menu, boot screen, the apps
// (notebook, talk, guestbook), the tray popups (weather, radio) and the onboarding windows.

// ---------- window frame (every window uses this) ----------

// buttons = "both" (minimize + close), "close" or "none"
function Window({ id, title, icon, onClose, className, buttons, children }) {
  const [collapsed, setCollapsed] = React.useState(false)
  const show = buttons || "both"

  return (
    <section className={`window ${className || ""} ${collapsed ? "is-collapsed" : ""}`} aria-labelledby={`${id}-title`}>
      <div className="titlebar">
        <img src={icon} alt="" className="pixel title-icon" />
        <h2 id={`${id}-title`} className="title-text">{title}</h2>
        {show === "both" && (
          <button className="title-btn" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? `Show ${title}` : `Minimize ${title}`} aria-expanded={!collapsed}>
            {collapsed ? "□" : "_"}
          </button>
        )}
        {show !== "none" && <button className="title-btn" onClick={onClose} aria-label={`Close ${title}`}>×</button>}
      </div>
      {!collapsed && <div className="window-body">{children}</div>}
    </section>
  )
}

// a window in the middle of the screen with a dark backdrop (about, morning postcard)
function Modal({ id, title, icon, onClose, className, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className={`window modal ${className || ""}`} role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} onClick={event => event.stopPropagation()}>
        <div className="titlebar">
          <img src={icon} alt="" className="pixel title-icon" />
          <h2 id={`${id}-title`} className="title-text">{title}</h2>
          <button className="title-btn" onClick={onClose} aria-label={`Close ${title}`}>×</button>
        </div>
        <div className="window-body">{children}</div>
      </section>
    </div>
  )
}

// raised folder tabs like the windows 98 settings windows
function Tabs({ tabs, active, onChange, label }) {
  return (
    <div className="win-tabs" role="tablist" aria-label={label}>
      {tabs.map(tab => (
        <button
          key={tab.id}
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={active === tab.id}
          aria-controls={`page-${tab.id}`}
          className={active === tab.id ? "win-tab is-active" : "win-tab"}
          onClick={() => { playSfx("click"); onChange(tab.id) }}
          title={tab.label}
        >
          {tab.icon && <img src={tab.icon} alt="" className="pixel" />}
          <span className="win-tab-label">{tab.label}</span>
        </button>
      ))}
    </div>
  )
}


// ---------- scrolling news at the top (same trick as wallow weather) ----------

function Ticker({ text }) {
  return (
    <div className="ticker">
      <div className="ticker-track">
        <p className="ticker-text">{text}</p>
        <p className="ticker-text" aria-hidden="true">{text}</p>
      </div>
    </div>
  )
}


// ---------- taskbar on the bottom, like windows 98 ----------

function Taskbar({ active, onApp, startOpen, onStart, tray, onTray, weather, badges, hideApps, radioOn, muted, onMute, devEnabled, devOpen, devTick, onToggleDev }) {
  const [time, setTime] = React.useState(getNow())

  // update the clock every 30 seconds (and whenever fake clock updates in dev mode)
  React.useEffect(() => {
    setTime(getNow())
    const timer = setInterval(() => setTime(getNow()), 30000)
    return () => clearInterval(timer)
  }, [devTick])

  const temp = weather ? Math.round(weather.temperature?.degrees) + "°F" : "--°F"

  return (
    <footer className="taskbar">
      <button className={startOpen ? "start-btn is-open" : "start-btn"} onClick={onStart} aria-expanded={startOpen} aria-haspopup="true">
        <img src="images/favicon.png" alt="" className="pixel" />
        <span>Kalabaw</span>
      </button>

      <nav className="task-buttons" aria-label="Apps">
        {!hideApps && WINDOWS.map(win => {
          const badge = badges[win.id]
          return (
            <button
              key={win.id}
              className={`${active === win.id ? "task-btn is-open" : "task-btn"} task-${win.id}`}
              aria-pressed={active === win.id}
              aria-label={badge ? `${win.title}, ${badge.long}` : win.title}
              onClick={() => onApp(win.id)}
            >
              <span className="task-icon">
                {win.pixelIcon ? <PixelGraphic name={win.pixelIcon} /> : <img src={win.icon} alt="" className="pixel" />}
              </span>
              <span className="task-label">{win.title}</span>
              {badge && <span className={`task-badge badge-${win.id}`} aria-hidden="true">{badge.short}</span>}
            </button>
          )
        })}
      </nav>

      <div className="tray">
        {devEnabled && (
          <button
            type="button"
            className={`tray-btn tray-dev ${devOpen ? "is-open" : ""}`}
            onClick={onToggleDev}
            aria-pressed={devOpen}
            title="Developer menu (Ctrl+Shift+D)"
          >
            Dev
          </button>
        )}
        <button
          className={`tray-btn tray-mute ${muted ? "is-muted" : ""}`}
          onClick={onMute}
          aria-pressed={muted}
          aria-label={muted ? "Unmute sound" : "Mute sound"}
          title={muted ? "Unmute sound" : "Mute sound"}
        >
          <span className="speaker" aria-hidden="true"><span></span></span>
        </button>
        <button
          className={`tray-btn ${tray === "radio" ? "is-open" : ""} ${radioOn ? "is-playing" : ""}`}
          onClick={() => onTray("radio")}
          aria-expanded={tray === "radio"}
          aria-label={radioOn ? "Kalabaw Radio, playing" : "Kalabaw Radio"}
        >
          <img src="images/icons/note.png" alt="" className="pixel" />
        </button>
        <button
          className={`tray-btn tray-weather ${tray === "weather" ? "is-open" : ""}`}
          onClick={() => onTray("weather")}
          aria-expanded={tray === "weather"}
          aria-label={`Weather, ${temp}`}
        >
          <img src={getWeatherIcon(weather)} alt="" className="pixel" />
          <span>{temp}</span>
        </button>
        <span className="tray-time">{time.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
      </div>
    </footer>
  )
}


// ---------- start menu ----------

// a start menu item that does something
function StartItem({ icon, label, first, onClick }) {
  return (
    <li role="none">
      <button role="menuitem" onClick={onClick} autoFocus={first}>
        <img src={icon} alt="" className="pixel" />
        {label}
      </button>
    </li>
  )
}

// a start menu item with a check mark when it's on
function StartToggle({ label, on, onClick }) {
  return (
    <li role="none">
      <button role="menuitemcheckbox" aria-checked={on} onClick={onClick}>
        <span className={on ? "start-check is-on" : "start-check"}>{on && <img src="images/icons/check.png" alt="" className="pixel" />}</span>
        {label}
      </button>
    </li>
  )
}

function StartMenu({ game, settings, devEnabled, onSetting, onAction }) {
  const bedLabel = game?.sleepBySunset ? "Sunset" : formatBedtime(game?.bedtime || "22:00")
  return (
    <div className="start-menu window">
      <div className="start-side" aria-hidden="true">Kalabaw <strong>OS</strong></div>
      <ul className="start-list" role="menu" aria-label="Start menu">
        <StartItem icon="images/icons/bubble.png" label="How to play" first={true} onClick={() => onAction("help")} />
        <StartItem icon="images/game/tool-hand.png" label="Keyboard controls (?)" onClick={() => onAction("controls")} />
        <StartItem icon="images/icons/check.png" label="Replay first day guide" onClick={() => onAction("guide")} />
        <StartItem icon="images/favicon.png" label="Replay boot screen" onClick={() => onAction("boot")} />
        <li className="start-line" role="separator"></li>
        <StartItem icon="images/icons/moon.png" label={`Sleep schedule (${bedLabel})...`} onClick={() => onAction("sleep")} />
        <StartToggle label="Show news ticker" on={settings.showTicker} onClick={() => onSetting("showTicker", !settings.showTicker)} />
        <StartToggle label="Fast boot" on={settings.fastBoot} onClick={() => onSetting("fastBoot", !settings.fastBoot)} />
        <StartToggle label="Sound" on={!settings.muted} onClick={() => onSetting("muted", !settings.muted)} />
        <StartToggle label="Reduce motion" on={!!settings.reduceMotion} onClick={() => onSetting("reduceMotion", !settings.reduceMotion)} />
        <li className="start-line" role="separator"></li>
        <StartItem icon="images/icons/book.png" label="Guestbook" onClick={() => onAction("guestbook")} />
        <StartItem icon="images/favicon.png" label="About and credits" onClick={() => onAction("about")} />
        {!devEnabled && <StartItem icon="images/icons/check.png" label="Dev mode..." onClick={() => onAction("devUnlock")} />}
        {devEnabled && <StartItem icon="images/icons/check.png" label="Open Dev menu" onClick={() => onAction("dev")} />}
        {devEnabled && <StartItem icon="images/icons/moon.png" label="Turn off dev mode" onClick={() => onAction("devOff")} />}
        <StartItem icon="images/icons/book.png" label="Note for grader..." onClick={() => onAction("grader")} />
        <li className="start-line" role="separator"></li>
        <StartItem icon="images/icons/drop.png" label="Reset farm..." onClick={() => onAction("reset")} />
      </ul>
    </div>
  )
}


// ---------- boot up screen ----------

// mode "full" = the old bios screen, "quick" = a short fade for daily visits
function BootScreen({ name, mode, first, onDone }) {
  const lines = [
    `KALABAW BIOS ${VERSION}  (c) 2026 Jason Esclamada`,
    "Checking mud levels ........ OK",
    "Counting blades of grass ... OK",
    "Warming up the rice field .. OK",
    "Tuning Kalabaw Radio ....... OK",
    `Waking up ${name || "your kalabaw"} ........ OK`
  ]
  const [shown, setShown] = React.useState(0)

  // show one line at a time
  React.useEffect(() => {
    if (mode === "quick") {
      const timer = setTimeout(onDone, 360)
      return () => clearTimeout(timer)
    }
    if (shown < lines.length) {
      const timer = setTimeout(() => setShown(shown + 1), 320)
      return () => clearTimeout(timer)
    }
  }, [shown, mode])

  function wakeUp() {
    playSfx("boot")
    onDone()
  }

  if (mode === "quick") {
    return <div className="boot-quick" aria-hidden="true"></div>
  }

  const percent = Math.round((shown / lines.length) * 100)
  const done = shown >= lines.length

  return (
    <div className="boot">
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
        {done && (
          <button className="btn btn-yellow boot-wake" onClick={wakeUp} autoFocus>
            {first ? "Wake up the farm" : "Back to the farm"}
          </button>
        )}
      </div>

      {!done ? <button className="boot-skip" onClick={onDone} autoFocus>Skip</button> : <span></span>}
    </div>
  )
}


// ---------- weather (tray popup) ----------

// a tip about what the weather means for your carabao
function weatherAdvice(weather, name, game) {
  const feels = weather.feelsLikeTemperature?.degrees
  const bedLabel = formatBedtime(game?.bedtime || "22:00")
  if (isCarabaoSleeping(game, weather)) {
    return game?.sleepBySunset
      ? `It's night, so ${name} is asleep.`
      : `Past bedtime (${bedLabel}), so ${name} is asleep until 7:00 AM.`
  }
  if (!weather.isDaytime) return `The sun set, so ${name} is keeping you company until your ${bedLabel} bedtime.`
  if (isRaining(weather)) return `Rain! Free mud for ${name}, and your rice grows 2x faster.`
  if (feels >= 85) return `Really hot. ${name} will need lots of mud baths today.`
  if (feels >= 75) return `Warm out. ${name} will want a mud bath soon.`
  if (feels < 50) return `Chilly. ${name} doesn't need mud today.`
  return `Nice weather for plowing.`
}

// the city search box + location button (used in the weather popup and the adoption form)
function PlaceMessages({ status }) {
  return (
    <>
      {status === "error" && <p className="error-msg">Couldn't load the weather. Try another city, or try again in a minute.</p>}
      {status === "notfound" && <p className="error-msg">Couldn't find that city. Check the spelling and try again.</p>}
      {status === "denied" && <p className="error-msg">Location is off. Type a city instead.</p>}
    </>
  )
}

const SKY_MODES = [
  { id: "auto", label: "Real" },
  { id: "day", label: "Sunny" },
  { id: "hot", label: "Hot" },
  { id: "rain", label: "Rain" },
  { id: "night", label: "Night" }
]

function WeatherPopover({ weather, status, place, name, game, skyMode, onSkyMode, onUseLocation, onSearch, onClose }) {
  const [city, setCity] = React.useState("")

  function handleSearch(event) {
    event.preventDefault()
    if (city.trim() === "") return
    onSearch(city.trim())
    setCity("")
  }

  return (
    <Window id="weather" title={`Weather in ${place.name}`} icon={getWeatherIcon(weather)} onClose={onClose} className="popover popover-weather" buttons="close">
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
          <p className="verdict">{weatherAdvice(weather, name || "your kalabaw", game)}</p>
        </>
      ) : (
        <p className="report-loading">{status === "error" ? "The weather isn't loading." : "Checking the sky..."}</p>
      )}

      <PlaceMessages status={status} />

      <div className="report-controls">
        <form className="input-row" onSubmit={handleSearch}>
          <label htmlFor="city-input" className="visually-hidden">City</label>
          <input id="city-input" value={city} onChange={event => setCity(event.target.value)} placeholder="Type a city" />
          <button className="btn">Go</button>
        </form>
        <button className="btn" onClick={onUseLocation}>Use my location</button>
      </div>

      <div className="sky-switcher">
        <span className="sky-switch-label">Sky preview</span>
        <div className="sky-switch-row" role="group" aria-label="Sky preview">
          {SKY_MODES.map(mode => (
            <button
              key={mode.id}
              type="button"
              className={`btn btn-small ${skyMode === mode.id ? "btn-yellow" : ""}`}
              aria-pressed={skyMode === mode.id}
              onClick={() => { playSfx("click"); onSkyMode(mode.id) }}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>
    </Window>
  )
}


// ---------- radio (tray popup). sounds come from sound.jsx ----------

function RadioPopover({ isNight, playing, settings, onSetting, onPlay, onStop, onClose }) {
  // at night the lullaby is picked by default
  const [selected, setSelected] = React.useState(playing || (isNight ? 4 : 1))
  const tape = TAPES.find(t => t.id === selected)

  function pick(id) {
    setSelected(id)
    if (playing) onPlay(id)
  }

  function next() {
    const id = (selected % TAPES.length) + 1
    setSelected(id)
    onPlay(id)
  }

  return (
    <Window id="radio" title="Kalabaw Radio" icon="images/icons/note.png" onClose={onClose} className="popover popover-radio" buttons="close">
      <div className={playing ? "cassette is-playing" : "cassette"}>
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
            <button className={t.id === selected ? "is-selected" : ""} onClick={() => pick(t.id)} aria-pressed={t.id === selected}>
              <span className="track-num">{t.side}{t.id}</span>
              {t.title}
              <span className="track-length">{playing === t.id ? "playing" : ""}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="radio-buttons">
        {playing ? (
          <button className="btn" onClick={onStop}>Pause</button>
        ) : (
          <button className="btn btn-yellow" onClick={() => onPlay(selected)} autoFocus>Play</button>
        )}
        <button className="btn" onClick={next}>Next tape</button>
      </div>

      <div className="radio-volume">
        <label htmlFor="volume-input">Volume</label>
        <input id="volume-input" type="range" min="0" max="1" step="0.05" value={settings.volume} onChange={event => onSetting("volume", Number(event.target.value))} />
        <label className="radio-mute">
          <input type="checkbox" checked={settings.muted} onChange={() => onSetting("muted", !settings.muted)} />
          Mute
        </label>
      </div>
      <p className="radio-note">These songs are made with code for now. My own recordings are coming soon.</p>
    </Window>
  )
}


// ---------- notebook pages: today, diary, chores ----------

function TodayPage({ game, onClaim, onSleepSchedule, onAdoptMate }) {
  const name = game.name || "your kalabaw"
  const stage = getStage(game.daysCared)
  const week = [1, 2, 3, 4, 5, 6, 7]
  // day 1-7 of this week's streak (a 0 streak still counts as day 1)
  const streakInWeek = ((Math.max(1, game.streak) - 1) % 7) + 1
  const bedText = game.sleepBySunset ? "Sunset to sunrise" : `${formatBedtime(game.bedtime || "22:00")} to 7:00 AM`
  const mate = game.herd?.[0] || null
  const daysLeft = Math.max(0, HERD_UNLOCK_DAY - (game.daysCared || 1))
  const rel = mate ? getRelInfo(game) : null

  return (
    <>
      <p className="streak"><strong>{game.streak}</strong> day streak</p>
      <div className="week" aria-label={`Day ${streakInWeek} of 7. Day 7 gives a free mango.`}>
        {week.map(day => (
          <span key={day} className={day <= streakInWeek ? "week-day is-done" : "week-day"}>
            {day === 7 ? <img src="images/game/pixel-food-mango.png" alt="" className="pixel" /> : day}
          </span>
        ))}
      </div>
      <p className="today-note">Visit every day for more coins. Day 7 = free mango.</p>
      {/* what tomorrow's visit pays (same numbers startNewDay uses), so there's always a reason to come back */}
      <p className="today-tomorrow">
        <img src="images/icons/sun.png" alt="" className="pixel" />
        Tomorrow: +{6 + 3 * Math.min(game.streak + 1, 6)} coins,
        {(game.streak + 1) % 5 === 0 ? " a balikbayan box" : " a mystery crate"} in the mail
        {(game.streak + 1) % 7 === 0 ? ", a free mango" : ""} and new wishes.
      </p>

      <WishList game={game} />

      <h3 className="today-heading">Daily tasks</h3>
      <ul className="tasks">
        {game.tasks.map(task => {
          const info = TASK_POOL.find(t => t.id === task.id)
          const progress = Math.min(game.counts[task.id] || 0, info.goal)
          const done = progress >= info.goal
          return (
            <li key={task.id} className={`${task.claimed ? "is-claimed" : ""} ${done && !task.claimed ? "is-ready" : ""}`}>
              <span className="task-text">{info.text.replace("{name}", name)}</span>
              <span className="task-progress">{progress}/{info.goal}</span>
              {task.claimed ? (
                <span className="task-claimed">Done</span>
              ) : (
                <button className="btn btn-small btn-yellow task-claim" disabled={!done} onClick={() => onClaim(task.id)}>
                  <img src="images/icons/coin.png" alt="" className="pixel" />+{info.reward}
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
      <div className="today-sleep">
        <span><strong>Sleep buddy goal:</strong> {bedText}</span>
        {onSleepSchedule && <button type="button" className="btn btn-small" onClick={onSleepSchedule}>Change</button>}
      </div>
      <div className="today-sleep today-herd">
        {mate ? (
          <span><strong>Herd bond:</strong> {name} &amp; {mate.name} are {rel.label.toLowerCase()} ({rel.score}/100)</span>
        ) : (daysLeft > 0 ? (
          <span><strong>Herd hint:</strong> A 2nd carabao unlocks on Day {HERD_UNLOCK_DAY} ({daysLeft} more {daysLeft === 1 ? "day" : "days"} of care!)</span>
        ) : (
          <>
            <span><strong>Day {HERD_UNLOCK_DAY} unlocked!</strong> Ready to adopt a 2nd carabao!</span>
            {onAdoptMate && <button type="button" className="btn btn-small btn-yellow" onClick={onAdoptMate}>Adopt 2nd!</button>}
          </>
        ))}
      </div>
    </>
  )
}

// today's wishes, in the carabao's own words
function WishList({ game }) {
  const name = game.name || "your kalabaw"
  const wishes = game.wishes?.list || []
  if (wishes.length === 0) return null
  return (
    <>
      <h3 className="today-heading">{name}'s wishes</h3>
      <ul className="tasks wishes">
        {wishes.map(w => (
          <li key={w.id} className={w.done ? "is-claimed" : ""}>
            <span className="task-text wish-text">"{wishText(w, game)}"</span>
            {w.goal > 1 && !w.done && <span className="task-progress">{w.have}/{w.goal}</span>}
            {w.done ? <span className="task-claimed">Came true</span> : <span className="wish-reward">+5 coins, +3 friendship</span>}
          </li>
        ))}
      </ul>
      <p className="today-note">{game.wishes.bonus ? "Every wish came true today!" : "Make every wish come true for a +12 coin bonus."}</p>
    </>
  )
}

// friendship hearts, personality and secret favorites
function BuddyPage({ game, asleep, onTrick, onSwitchCarabao, onAdoptMate, onRelEvent }) {
  const name = game.name || "your kalabaw"
  const hearts = getHearts(game)
  const xp = game.friend?.xp || 0
  const intoHeart = hearts >= MAX_HEARTS ? HEART_XP : xp - hearts * HEART_XP
  const today = getDaily(game).friendXp
  const next = HEART_REWARDS.find(r => r.hearts > hearts)
  const found = game.buddy?.found || []
  const favFood = FOODS.find(f => f.id === game.buddy?.favFood)
  const hateFood = FOODS.find(f => f.id === game.buddy?.hateFood)
  const favTape = TAPES.find(t => t.id === game.buddy?.favTape)
  const traits = (game.buddy?.traits || []).map(id => TRAITS.find(t => t.id === id)).filter(t => t)
  const row = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  const mate = game.herd?.[0] || null
  const daysLeft = Math.max(0, HERD_UNLOCK_DAY - (game.daysCared || 1))
  const rel = mate ? getRelInfo(game) : null
  const compat = mate ? getPairCompat(game.buddy, mate.buddy) : null
  const canAskBig = !!(mate && rel.score >= 100 && !game.rel?.milestoneChosen)
  const hungOutToday = game.rel?.eventDay === dayKey(getNow())
  const canStartRel = !!(canAskBig || game.rel?.pendingEvent || !hungOutToday)
  const activeCoat = game.look?.coat || "classic"

  return (
    <>
      <h3 className="today-heading">Herd &amp; Bond</h3>
      {!mate ? (
        <div className="herd-card">
          {daysLeft > 0 ? (
            <>
              <p><strong>2nd carabao slot (unlocks on Day {HERD_UNLOCK_DAY})</strong></p>
              <p className="today-note">
                Take care of {name} for {daysLeft} more {daysLeft === 1 ? "day" : "days"} and another stray calf will wander onto your farm—with its own coat, personality, and friendship story!
              </p>
            </>
          ) : (
            <>
              <p><strong>Day {HERD_UNLOCK_DAY} unlocked!</strong> Another stray calf wants to join your yard!</p>
              <button type="button" className="btn btn-yellow" onClick={onAdoptMate}>Adopt 2nd carabao</button>
            </>
          )}
        </div>
      ) : (
        <div className="herd-card">
          <div className="herd-pair-row">
            <div className="herd-mini">
              <img src={getPose("stand", getStage(game.daysCared).age, activeCoat).img} alt="" className="pixel" />
              <span><strong>{name}</strong> (active)</span>
            </div>
            <span className="herd-link">
              {rel.id === "sweethearts"
                ? <img src="images/icons/heart.png" alt="" className="pixel" />
                : "&"}
            </span>
            <div className="herd-mini">
              <img src={getPose("stand", getStage(mate.daysCared).age, mate.look?.coat).img} alt="" className="pixel" />
              <span><strong>{mate.name}</strong></span>
            </div>
          </div>
          <p className="herd-rel-title">
            <strong>{rel.label}</strong> &bull; {rel.score}/100 bond
          </p>
          <div className="need buddy-progress">
            <span className="need-label">Bond</span>
            <span className="need-bar" role="progressbar" aria-label="Herd bond" aria-valuenow={rel.score} aria-valuemin="0" aria-valuemax="100">
              <span style={{ width: `${rel.score}%` }}></span>
            </span>
            <span className="need-number">{rel.score}/100</span>
          </div>
          <p className="today-note">{compat.reason}. {rel.note}</p>
          <div className="herd-actions">
            <button type="button" className="btn btn-small" onClick={() => onSwitchCarabao(mate.id)}>Switch to {mate.name}</button>
            <button type="button" className={`btn btn-small ${canAskBig || game.rel?.pendingEvent ? "btn-yellow" : ""}`} disabled={!canStartRel} onClick={onRelEvent}>
              {canAskBig ? "Big milestone!" : (game.rel?.pendingEvent ? "Answer !" : (hungOutToday ? "Hung out today" : "Hangout event"))}
            </button>
          </div>
        </div>
      )}

      <h3 className="today-heading">Friendship</h3>
      <div className="heart-row" aria-label={`${hearts} of ${MAX_HEARTS} friendship hearts`}>
        {row.map(n => (
          <img key={n} src="images/icons/heart.png" alt="" className={`pixel ${n <= hearts ? "is-full" : ""}`} />
        ))}
      </div>
      {hearts < MAX_HEARTS && (
        <div className="need buddy-progress">
          <span className="need-label">Next heart</span>
          <span className="need-bar" role="progressbar" aria-label="Next heart" aria-valuenow={intoHeart} aria-valuemin="0" aria-valuemax={HEART_XP}>
            <span style={{ width: `${(intoHeart / HEART_XP) * 100}%` }}></span>
          </span>
          <span className="need-number">{intoHeart}/{HEART_XP}</span>
        </div>
      )}
      <p className="today-note">
        Today: {today}/{DAILY_FRIEND_XP} friendship points.
        {next ? ` At ${next.hearts} ${next.hearts === 1 ? "heart" : "hearts"}: ${heartRewardText(next, game)}` : " You're best friends!"}
      </p>
      <p className="today-note">Earn points from wishes, {pronounsFor(game).their} favorite food, the first pet of the day, visitors and tricks. Ending a day at 70+ happy gives 3 more.</p>

      <h3 className="today-heading">Personality</h3>
      <ul className="trait-list">
        {traits.map(t => (
          <li key={t.id}>
            <img src={t.icon} alt="" className="pixel" />
            <span><strong>{t.name}</strong>{t.note.replace("{them}", pronounsFor(game).them)}</span>
          </li>
        ))}
      </ul>

      <h3 className="today-heading">Secrets</h3>
      <ul className="secret-list">
        <li className={found.includes("favFood") ? "is-found" : ""}>
          <span className="secret-label">Favorite food</span>
          {found.includes("favFood")
            ? <span className="secret-value"><img src={favFood.img} alt="" className="pixel" />{favFood.name}</span>
            : <span className="secret-value">??? <small>Try feeding different foods.</small></span>}
        </li>
        <li className={found.includes("hateFood") ? "is-found" : ""}>
          <span className="secret-label">Doesn't like</span>
          {found.includes("hateFood")
            ? <span className="secret-value"><img src={hateFood.img} alt="" className="pixel" />{hateFood.name}</span>
            : <span className="secret-value">??? <small>You'll know.</small></span>}
        </li>
        <li className={found.includes("favTape") ? "is-found" : ""}>
          <span className="secret-label">Favorite song</span>
          {found.includes("favTape")
            ? <span className="secret-value">{favTape.title}</span>
            : <span className="secret-value">??? <small>Play the radio while {name} is awake.</small></span>}
        </li>
      </ul>

      <h3 className="today-heading">Tricks</h3>
      <TricksList game={game} asleep={asleep} onTrick={onTrick} />
      {asleep && <p className="today-note">{name} is asleep. Tricks in the morning!</p>}

      <h3 className="today-heading">Yard visitors</h3>
      <ul className="visitor-log">
        {VISITORS.map(v => {
          const met = game.visitors?.seen?.[v.id] || 0
          return (
            <li key={v.id} className={met ? "is-met" : ""} title={met ? v.note : "Not met yet"}>
              <img src={v.img} alt="" className="pixel" />
              <span>{met ? v.name : "???"}</span>
              {met > 0 && <small>x{met}</small>}
            </li>
          )
        })}
      </ul>
    </>
  )
}

function DiaryPage({ entries, name }) {
  return (
    <>
      <div className="diary-page">
        {entries.length === 0 && <p className="diary-empty">nothing yet. come back after the weather loads!</p>}
        {entries.slice(0, 15).map((entry, index) => (
          <p key={index} className="diary-entry">
            <strong>{entry.date}</strong> {entry.text}
          </p>
        ))}
      </div>
      <p className="diary-note">{name || "Your kalabaw"} writes about the weather each day you visit, plus big moments.</p>
    </>
  )
}

function ChoresPage({ chores, onAddChore, onToggleChore, onDeleteChore }) {
  const [text, setText] = React.useState("")

  function addChore(event) {
    event.preventDefault()
    if (text.trim() === "") return
    onAddChore(text.trim())
    setText("")
  }

  const list = chores || []
  const left = list.filter(chore => !chore.done).length

  return (
    <>
      <div className="paper">
        <p className="chores-left">{left === 0 ? "All done! Go rest in the mud." : `${left} left today`}</p>
        <ul className="chore-list">
          {list.map(chore => (
            <li key={chore.id} className={chore.done ? "is-done" : ""}>
              <input type="checkbox" id={`chore-${chore.id}`} checked={chore.done} onChange={() => onToggleChore(chore.id)} />
              <label htmlFor={`chore-${chore.id}`}>{chore.text}</label>
              <button className="delete-btn" onClick={() => onDeleteChore(chore.id)} aria-label={`Delete ${chore.text}`}>×</button>
            </li>
          ))}
        </ul>
      </div>
      <form className="input-row" onSubmit={addChore}>
        <label htmlFor="chore-input" className="visually-hidden">New chore</label>
        <input id="chore-input" value={text} onChange={event => setText(event.target.value)} placeholder="Add a chore or homework" />
        <button className="btn">Add</button>
      </form>
    </>
  )
}

function PassportPage({ stamps }) {
  const got = stamps || []
  const percent = Math.round((got.length / STAMPS.length) * 100)

  return (
    <>
      <div className="passport-top">
        <p><strong>{got.length} / {STAMPS.length}</strong> farm stamps</p>
        <span className="xp-bar passport-bar" role="progressbar" aria-label="Farm stamps" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100">
          <span style={{ width: `${percent}%` }}></span>
        </span>
      </div>
      <ul className="stamps-grid">
        {STAMPS.map(stamp => {
          const unlocked = got.includes(stamp.id)
          return (
            <li key={stamp.id} className={`stamp-card ${unlocked ? "is-unlocked" : "is-locked"} shape-${stamp.shape}`}>
              <div className="stamp-slot">
                {unlocked ? (
                  <>
                    <img src={stamp.icon} alt="" className="pixel" />
                    <span className="stamp-seal">OK!</span>
                  </>
                ) : (
                  <span className="stamp-ghost" aria-hidden="true">?</span>
                )}
              </div>
              <strong className="stamp-name">{unlocked ? stamp.name : "???"}</strong>
              <span className="stamp-hint">{stamp.hint}</span>
            </li>
          )
        })}
      </ul>
    </>
  )
}

// today + diary + chores + passport in one window with tabs
function Notebook({ game, tab, onTab, onClaim, chores, onAddChore, onToggleChore, onDeleteChore, onTrick, onSleepSchedule, onSwitchCarabao, onAdoptMate, onRelEvent, asleep, onClose }) {
  const tabs = [
    // icons match what's inside: sun = today, heart = friendship, book = diary, check = to-do list, coin = stamps pay coins
    { id: "today", label: "Today", icon: "images/icons/sun.png" },
    { id: "buddy", label: "Buddy", icon: "images/icons/heart.png" },
    { id: "diary", label: "Diary", icon: "images/icons/book.png" },
    { id: "chores", label: "Chores", icon: "images/icons/check.png" },
    { id: "passport", label: "Passport", icon: "images/icons/coin.png" }
  ]

  return (
    <Window id="notebook" title="Notebook" icon="images/icons/book.png" onClose={onClose} className="panel panel-notebook">
      <Tabs tabs={tabs} active={tab} onChange={onTab} label="Notebook pages" />
      <div className="tab-page" role="tabpanel" id={`page-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "today" && <TodayPage game={game} onClaim={onClaim} onSleepSchedule={onSleepSchedule} onAdoptMate={onAdoptMate} />}
        {tab === "buddy" && <BuddyPage game={game} asleep={asleep} onTrick={onTrick} onSwitchCarabao={onSwitchCarabao} onAdoptMate={onAdoptMate} onRelEvent={onRelEvent} />}
        {tab === "diary" && <DiaryPage entries={game.diary} name={game.name} />}
        {tab === "chores" && <ChoresPage chores={chores} onAddChore={onAddChore} onToggleChore={onToggleChore} onDeleteChore={onDeleteChore} />}
        {tab === "passport" && <PassportPage stamps={game.stamps} />}
      </div>
    </Window>
  )
}


// ---------- study buddy + carabao reminders ----------

function formatTimer(totalSec) {
  const sec = Math.max(0, Math.round(totalSec))
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${s < 10 ? "0" + s : s}`
}

// [AI ASSISTED BELOW] turns an "HH:MM" time input into a real timestamp (today, or tomorrow if already passed)
function timeToDueAt(hhmm) {
  const parts = hhmm.split(":")
  const target = new Date()
  target.setHours(Number(parts[0]), Number(parts[1]), 0, 0)
  if (target.getTime() <= Date.now()) target.setDate(target.getDate() + 1)
  return target.getTime()
}

function formatDue(dueAt) {
  const diffMin = Math.max(1, Math.round((dueAt - Date.now()) / 60000))
  const clock = new Date(dueAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
  if (diffMin < 60) return `in ${diffMin}m (${clock})`
  return `at ${clock}`
}
// [END AI ASSISTED]

function StudyPanel({ game, study, reminders, onStudyStart, onStudyToggle, onStudyStop, onStudyLength, onStudyRadio, onAddReminder, onDeleteReminder, onClose }) {
  const name = game.name || "your kalabaw"
  const [customMin, setCustomMin] = React.useState(study.minutes)
  const [remText, setRemText] = React.useState("")
  const [remTime, setRemTime] = React.useState("18:00")
  const [notifState, setNotifState] = React.useState(() => ("Notification" in window ? Notification.permission : "unsupported"))

  const mult = getMultipliers(game)
  const percent = study.active ? Math.round(((study.totalSec - study.leftSec) / study.totalSec) * 100) : 0
  const quickSprint = study.minutes < 10
  const rewardCoins = quickSprint
    ? Math.max(2, Math.round(study.minutes * 0.8 * mult.coins * mult.study))
    : Math.max(10, Math.round(study.minutes * mult.coins * mult.study))
  const growthMins = quickSprint ? Math.max(5, study.minutes * 2) : Math.max(21, study.minutes * 2)
  const remCount = game.statsMeta?.remTotalDone || 0
  const boostMins = study.minutes >= 45 ? 6 : 4
  const lootNote = study.minutes >= 45
    ? `+1 Kaban Wardrobe Crate & 2x Coins rush (${boostMins}m)!`
    : (study.minutes >= 25
      ? `+1 Seed Pouch Crate & 2x Coins rush (${boostMins}m)!`
      : (study.minutes >= 10 ? `+2 Bonus Seeds & 2x Coins rush (${boostMins}m)!` : "study 10m+ for bonus seeds & 2x Coins!"))

  function handleCustom(event) {
    event.preventDefault()
    const mins = Math.min(120, Math.max(1, Number(customMin) || 25))
    setCustomMin(mins)
    onStudyLength(mins)
  }

  function addDelay(mins) {
    if (remText.trim() === "") return
    onAddReminder(remText.trim(), Date.now() + mins * 60000)
    setRemText("")
  }

  function addClock(event) {
    event.preventDefault()
    if (remText.trim() === "" || !remTime) return
    onAddReminder(remText.trim(), timeToDueAt(remTime))
    setRemText("")
  }

  // [AI ASSISTED BELOW] browser Notification permission request (only when user clicks)
  function askNotifications() {
    if (!("Notification" in window)) return
    Notification.requestPermission().then(res => setNotifState(res))
  }
  // [END AI ASSISTED]

  return (
    <Window id="study" title={`Study with ${name}`} icon="images/game/pixel-study.png" onClose={onClose} className="panel panel-study">
      <div className="study-box">
        <div className="study-head">
          <div className="study-avatar">
            <CarabaoFigure age={getStage(game.daysCared).age} coat={game.look?.coat} poseName={study.running ? "lie" : "stand"} wearing={game.wearing} dirt={0} foam={0} />
          </div>
          <div className="study-clock-wrap">
            <p className="study-status">{study.running ? `${name} is focusing with u` : (study.active ? "Paused" : "Ready to study together")}</p>
            <p className="study-clock">{formatTimer(study.leftSec)}</p>
          </div>
        </div>

        {study.active && (
          <div className="xp-bar study-bar" role="progressbar" aria-label="Study session" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100">
            <span style={{ width: `${percent}%` }}></span>
          </div>
        )}

        {!study.active ? (
          <>
            <div className="study-presets">
              {[15, 25, 45].map(m => (
                <button
                  key={m}
                  type="button"
                  className={`btn btn-small ${study.minutes === m ? "btn-yellow" : ""}`}
                  onClick={() => { setCustomMin(m); onStudyLength(m); playSfx("click") }}
                >
                  {m}m
                </button>
              ))}
              <form className="study-custom" onSubmit={handleCustom}>
                <label htmlFor="study-min" className="visually-hidden">Custom minutes</label>
                <input id="study-min" type="number" min="1" max="120" value={customMin} onChange={e => setCustomMin(e.target.value)} />
                <button className="btn btn-small">Set</button>
              </form>
            </div>

            <label className="study-radio-opt">
              <input type="checkbox" checked={study.withRadio} onChange={e => onStudyRadio(e.target.checked)} />
              Play lo-fi Kalabaw Radio while studying
            </label>

            <button className="btn btn-yellow btn-wide" onClick={onStudyStart}>Start focus ({study.minutes} min)</button>
          </>
        ) : (
          <div className="study-controls">
            <button className="btn btn-yellow" onClick={onStudyToggle}>{study.running ? "Pause" : "Resume"}</button>
            <button className="btn" onClick={onStudyStop}>End early</button>
          </div>
        )}

        <p className="study-reward">
          Focus reward: <strong>+{rewardCoins} coins</strong>, <strong>+{growthMins}m crop growth</strong>, and <strong>{lootNote}</strong>
        </p>
        <p className="study-total">Studied together: <strong>{game.study?.sessions || 0}</strong> sessions ({game.study?.minutes || 0} min)</p>
      </div>

      <h3 className="today-heading">Reminders from {name}</h3>
      <div className="rem-box">
        <p className="rem-perk-note">
          Rewards: +2 coins when set (3x/day), +5 coins + random seed when Done (up to 5x/day), and a free Seed Crate every 3 done! ({remCount % 3}/3)
        </p>
        <label htmlFor="rem-input" className="visually-hidden">What to remind you about</label>
        <input
          id="rem-input"
          className="rem-input"
          value={remText}
          onChange={e => setRemText(e.target.value)}
          placeholder={`e.g. Submit essay, drink water...`}
          maxLength="80"
        />
        <div className="rem-quick">
          <span>Remind in:</span>
          {[5, 15, 30, 60].map(m => (
            <button key={m} type="button" className="btn btn-small" disabled={remText.trim() === ""} onClick={() => addDelay(m)}>
              {m === 60 ? "1h" : `${m}m`}
            </button>
          ))}
        </div>
        <form className="rem-clock" onSubmit={addClock}>
          <label htmlFor="rem-time">Or at time:</label>
          <input id="rem-time" type="time" value={remTime} onChange={e => setRemTime(e.target.value)} />
          <button className="btn btn-small btn-yellow" disabled={remText.trim() === ""}>Set reminder</button>
        </form>

        {notifState === "default" && (
          <button type="button" className="link-btn rem-notif" onClick={askNotifications}>
            Allow desktop alert popups (so {name} can ping you on other tabs)
          </button>
        )}

        <ul className="rem-list">
          {reminders.length === 0 && <li className="rem-empty">No reminders yet. Set one above and {name} will wave when it's time!</li>}
          {reminders.map(r => (
            <li key={r.id}>
              <span className="rem-text">
                <strong>{r.text}</strong>
                <span>{r.triggered ? "Ringing now!" : formatDue(r.dueAt)}</span>
              </span>
              <button className="delete-btn" onClick={() => onDeleteReminder(r.id)} aria-label={`Delete reminder ${r.text}`}>×</button>
            </li>
          ))}
        </ul>
      </div>
    </Window>
  )
}

function StudyBadge({ study, onOpen, onToggle, inField }) {
  return (
    <div className={`study-pill window ${inField ? "in-field" : ""}`} role="status" aria-live="off">
      <button className="study-pill-open" onClick={onOpen} title="Open Study Buddy">
        <img src="images/game/pixel-study.png" alt="" className="pixel" />
        <span>{study.running ? "Focusing" : "Paused"}: <strong>{formatTimer(study.leftSec)}</strong></span>
      </button>
      <button className="btn btn-small" onClick={onToggle}>{study.running ? "Pause" : "Go"}</button>
    </div>
  )
}

function ReminderAlert({ reminder, name, onDone, onSnooze }) {
  return (
    <div className="reminder-alert window" role="alert">
      <div className="titlebar">
        <img src="images/icons/heart.png" alt="" className="pixel title-icon" />
        <h2 className="title-text">Reminder from {name}!</h2>
      </div>
      <div className="window-body">
        <p className="reminder-msg">"{reminder.text}"</p>
        <div className="reminder-btns">
          <button className="btn btn-small" onClick={() => onSnooze(reminder.id)}>Snooze 5m</button>
          <button className="btn btn-small btn-yellow" onClick={() => onDone(reminder.id)} autoFocus>Done! (+coins &amp; seed)</button>
        </div>
      </div>
    </div>
  )
}


// ---------- talk to your carabao (openai api) ----------

// quick reply buttons change with the mood
function talkIdeas(mood) {
  const byMood = {
    hungry: "Want a mango?",
    hot: "Want to go to the mud pit?",
    dirty: "Bath time?",
    tired: "Need a nap?",
    rain: "Having fun in the rain?",
    sleeping: "Sweet dreams!",
    happy: "What made you so happy?",
    warm: "Too hot today?"
  }
  const ideas = ["Why do you love mud?", "What's your favorite food?"]
  if (byMood[mood.key]) ideas.unshift(byMood[mood.key])
  return ideas
}

function TalkDrawer({ game, mood, weather, place, studying, reminders, onTalk, onReply, onClose }) {
  const petName = game.name || "Kalabaw"
  const charId = game.id || "c1"
  const chatKey = `kalabawChat_${charId}`
  const p = pronounsFor(game)
  const today = dayKey(getNow())
  const mate = game.herd?.[0] || null
  const rel = mate ? getRelInfo(game) : null
  // today's chat is saved per carabao, so each carabao keeps their own memory
  const [messages, setMessages] = React.useState(() => {
    const saved = load(chatKey, charId === "c1" ? load("kalabawChat", null) : null)
    return saved && saved.day === today ? saved.messages : []
  })
  const [text, setText] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const listRef = React.useRef(null)

  React.useEffect(() => {
    const saved = load(chatKey, charId === "c1" ? load("kalabawChat", null) : null)
    setMessages(saved && saved.day === today ? saved.messages : [])
  }, [charId])

  React.useEffect(() => {
    save(chatKey, { day: today, messages: messages.slice(-30) })
  }, [messages, chatKey])

  // scroll to the newest message
  React.useEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, loading])

  // the system message gives it a personality but doesnt show up as a bubble
  function systemMessage() {
    const night = isCarabaoSleeping(game, weather)
    const wearing = ["head", "face", "neck", "back"]
      .map(slot => game.wearing?.[slot])
      .filter(Boolean)
      .map(id => OUTFITS.find(o => o.id === id))
      .filter(Boolean)
      .map(o => o.name.toLowerCase())
    const stage = getStage(game.daysCared).name.toLowerCase()
    const sky = weather ? `${Math.round(weather.feelsLikeTemperature?.degrees)}°F and ${(weather.weatherCondition?.description?.text || "").toLowerCase()} in ${place.name}` : "unknown"
    const growing = game.plots.filter(plot => plot.state === "planted" && plot.growth < 1).length
    const s = game.stats

    let content = `You are ${petName}, a friendly carabao (Filipino water buffalo) who lives on a retro website called Kalabaw OS. Your pronouns are ${p.they}/${p.them}. You are a ${stage}. Right now you are feeling: ${mood.label.toLowerCase()}. Your needs out of 100: hunger ${Math.round(s.hunger)} (low = hungry), clean ${Math.round(s.clean)}, cool ${Math.round(s.cool)}, energy ${Math.round(s.energy)}, happy ${Math.round(s.happy)}. The weather where you live: ${sky}. ${wearing.length > 0 ? `You are wearing a ${wearing.join(" and a ")}.` : "You aren't wearing any outfits."}${mate ? ` You share the yard with another carabao named ${mate.name} and you two are ${rel.label.toLowerCase()}.` : ""} Your farm has ${readyPlots(game)} crops ready to harvest and ${growing} still growing.${studying ? " Right now you and your human are in a quiet focus study session together." : ""}${reminders && reminders.length > 0 ? ` You are keeping track of ${reminders.length} reminder(s) for them.` : ""} If a need is low, mention it. Answer in 1-3 short, lowercase, cozy sentences. You love mud, grass and naps. Answer in English.`
    if (night) content += " It's night and you are very sleepy. Start with *yawns* and ask to talk more in the morning."
    return { role: "system", content: content }
  }

  async function sendMessage(newText) {
    if (newText.trim() === "" || loading) return

    const conversation = [...messages, { role: "user", content: newText }]
    setMessages(conversation)
    setText("")
    setLoading(true)
    onTalk()

    try {
      const response = await fetch(`${API_BASE}/openai/responses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({ input: [systemMessage(), ...conversation.slice(-12)] })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)

      setMessages([...conversation, { role: "assistant", content: data.text }])
      onReply(data.text)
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
    <Window id="talk" title={`Talk to ${petName}`} icon="images/icons/bubble.png" onClose={onClose} className="panel panel-talk">
      <div className="talk-buddy">
        <div className="talk-avatar">
          <CarabaoFigure age={getStage(game.daysCared).age} coat={game.look?.coat} poseName="stand" wearing={game.wearing} dirt={100 - game.stats.clean} foam={0} />
        </div>
        <div className="talk-status">
          <strong>{petName}</strong>
          <span>{mood.label} &bull; {getStage(game.daysCared).name}</span>
        </div>
      </div>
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

      <div className="ideas">
        {talkIdeas(mood).map(idea => (
          <button key={idea} className="btn btn-small" onClick={() => sendMessage(idea)} disabled={loading}>{idea}</button>
        ))}
      </div>

      <form className="input-row" onSubmit={handleSubmit}>
        <label htmlFor="talk-input" className="visually-hidden">Message</label>
        <input id="talk-input" value={text} onChange={event => setText(event.target.value)} placeholder={loading ? `${petName} is thinking...` : `Say hi to ${petName}`} />
        <button className="btn btn-yellow" disabled={loading}>Send</button>
      </form>
      <p className="chat-note">Today's chat is saved on this computer and starts fresh tomorrow.</p>
    </Window>
  )
}


// ---------- guestbook (it's real now) ----------

const GUESTBOOK_NOTES = [
  { name: "Manok the rooster", date: "Dec 1", text: "i yell every morning at 5am. you're welcome." },
  { name: "Kalabaw from the next farm", date: "Dec 3", text: "nice mud. 10/10 would wallow again." },
  { name: "A frog", date: "Dec 5", text: "ribbit. the mud pit is my house now. please knock first." },
  { name: "Lola Remy", date: "Dec 8", text: "your carabao ate my whole garden but said sorry very nicely." },
  { name: "Webmaster of the Rice Fields webring", date: "Dec 9", text: "cool site!! add us to your links page." }
]

function Guestbook({ onClose }) {
  const [entries, setEntries] = React.useState(() => load("kalabawGuestbook", []))
  const [name, setName] = React.useState("")
  const [text, setText] = React.useState("")

  function sign(event) {
    event.preventDefault()
    if (name.trim() === "" || text.trim() === "") return
    const next = [{ name: name.trim(), date: diaryDate(), text: text.trim(), mine: true }, ...entries].slice(0, 20)
    setEntries(next)
    save("kalabawGuestbook", next)
    setName("")
    setText("")
    playSfx("coin")
  }

  return (
    <Window id="guestbook" title="Guestbook" icon="images/icons/book.png" onClose={onClose} className="panel panel-guestbook">
      <p className="guest-intro">Thanks for visiting my farm! Sign the guestbook. (It only saves on this computer.)</p>
      <form className="guest-form" onSubmit={sign}>
        <label htmlFor="guest-name">Your name</label>
        <input id="guest-name" value={name} onChange={event => setName(event.target.value)} maxLength="30" />
        <label htmlFor="guest-text">Message</label>
        <textarea id="guest-text" value={text} onChange={event => setText(event.target.value)} maxLength="120" rows="2"></textarea>
        <button className="btn btn-yellow">Sign it</button>
      </form>
      <ul className="guest-list">
        {[...entries, ...GUESTBOOK_NOTES].map((entry, index) => (
          <li key={index} className={entry.mine ? "is-mine" : ""}>
            <p className="guest-who"><strong>{entry.name}</strong> <span>{entry.date}</span></p>
            <p>{entry.text}</p>
          </li>
        ))}
      </ul>
    </Window>
  )
}


// ---------- keyboard controls cheat sheet ----------

function ControlsModal({ devEnabled, onClose }) {
  const keys = [
    { key: "← / →", alt: "A / D", action: "Walk left or right around the pasture" },
    { key: "P", alt: "Click pet", action: "Pet your kalabaw" },
    { key: "Hold", alt: "Right-click", action: "Hold on your kalabaw to open Wardrobe & Dress up!" },
    { key: "M", alt: "Drag to pit", action: "Take a mud bath" },
    { key: "R", alt: "Click pump", action: "Walk to the water pump and rinse" },
    { key: "S", alt: "Brush", action: "Quick scrub" },
    { key: "B", alt: "Click ball", action: "Kick the rattan ball" },
    { key: "Space", alt: "Push!", action: "Push the plow in Palayan" },
    { key: "?", alt: "", action: "Open or close this controls guide" },
    ...(devEnabled ? [{ key: "Ctrl+Shift+D", alt: "Tray Dev", action: "Open or close the Developer Menu" }] : []),
    { key: "Esc", alt: "", action: "Close menus, popups or Palayan" }
  ]

  return (
    <Modal id="controls" title="Keyboard controls" icon="images/game/tool-hand.png" onClose={onClose} className="controls-modal">
      <p className="controls-intro">Explore the yard with your mouse, finger, or keyboard:</p>
      <ul className="keycap-list">
        {keys.map(item => (
          <li key={item.key}>
            <span className="keycaps">
              <kbd className="keycap">{item.key}</kbd>
              {item.alt && <span className="key-alt">or {item.alt}</span>}
            </span>
            <span className="key-desc">{item.action}</span>
          </li>
        ))}
      </ul>
      <button className="btn btn-yellow" onClick={onClose} autoFocus>Got it</button>
    </Modal>
  )
}


// ---------- about popup ----------

function About({ onClose }) {
  return (
    <Modal id="about" title="About Kalabaw OS" icon="images/favicon.png" onClose={onClose} className="about-modal">
      <div className="about">
        <img src="images/game/farm-bg-pixel.png" alt="Pixel art of a golden rice field in front of a mountain" className="pixel about-img" />
        <p><strong>Kalabaw OS {VERSION}</strong> is a little computer where your carabao (kalabaw, the Filipino water buffalo) lives. Check on it every day: it gets hungry, dirty and hot while you're away, and it grows up the more days you take care of it.</p>
        <p>Carabaos don't have many sweat glands, so on hot days they cool off by wallowing in mud. Yours gets hot based on <em>your</em> real weather, and stays awake through early winter sunsets until your goal bedtime (default 10:00 PM) so you can study and take evening breaks together.</p>
        <h3 id="how-to-play">How to play</h3>
        <ul>
          <li>Click your carabao to pet them. Click the grass to make them walk there.</li>
          <li>Drag them into the mud pit for a mud bath, or click the pump and time your pumps in Pump.exe to rinse off.</li>
          <li>Pick the Brush and rub them to scrub off the mud.</li>
          <li>Tap or drag food from the food bag to feed them.</li>
          <li>Click the rice paddy at the bottom (or Farm on the taskbar) to walk onto your terraced farm: plow glowing soil patches for 2x rich dirt, plant fast grass or rare sampaguita, water crops for 2x speed, and sweep to harvest.</li>
          <li>Open <strong>Gifts</strong> on the taskbar (or check your yard mailbox!) for Playtime Free Gifts, the 7-day Daily Reward calendar, 2x Boosters, and Mystery Crates with rarity tiers &amp; pity!</li>
          <li>Upgrade your mud pit, water pump, bahay kubo and yard inside the <strong>Store &rarr; Upgrades</strong> tab.</li>
          <li>Open <strong>Study</strong> on the taskbar to focus together (earns coins, crates, 2x Coins rush, and crop growth!) and set reminders for coins and free seeds.</li>
          <li>Click the kubo for your notebook (Today, Diary, Chores, Buddy and Passport stamps), and the little store in the field for the sari-sari store &amp; world scenery.</li>
          <li>Press <strong>?</strong> (or click the <strong>?</strong> button) for keyboard controls like arrow keys to walk around.</li>
          <li>Click the weather icon in the bottom right to change your city or preview sunny, hot, rainy and starry night skies.</li>
          <li>Come back every day for your streak bonus, new daily tasks and the store's daily deal.</li>
        </ul>
        <h3>Coming soon</h3>
        <ul>
          <li>My own radio music and the last few sound effects (the tapes, click, moo, scrub and mud are still made with code)</li>
          <li>A carabao festival race</li>
        </ul>
        <h3>Credits</h3>
        <p className="credits">Made by Jason Esclamada for CSE 2004. Weather, geocoding and chat use the CSE 2004 class APIs. Sound effects from Envato Elements (trimmed and made quieter): "Coins", "Short Crunchy Bites", "Sparkle", "Pool Water Splash", "Game Dig Dirt Noise", "Bass Clarinet Low Uh Oh Accent", "OS Accept", "Click Ding", "Retro Digital UI Notification Chime" and "Jackpot Winner" by OhmLab, "Cartoon Suspense with Drum Roll", "Retro Open", and "Authentic Chicken Feed Scattering on a Farm". The click, moo, scrub and mud sounds and the radio songs are made with code. Photos from Wikimedia Commons, quantized and pixel-masked: "Bubalus bubalis - Water buffalo 05" and "06" by Zeynel Cebeci (CC BY-SA 4.0), "Carabao at Rest" by Mhlayson (CC BY-SA 4.0), "Bahay Kubo - Ifugao house" by Lien Bryan (CC BY 2.0), "Sari-Sari Store Cavite" by Glen from United States (CC BY 2.0), "Rice Paddy Near Bhumeshwar Hill" by Ritu2002 (CC0), "Mango Carabao" by Asit K. Ghosh (CC BY-SA 3.0), "Harvested - Kangkong" by Alpha from Melbourne (CC BY-SA 2.0), "Lakatan banana bunch (Philippines) 02" by Obsidian Soul (CC0), "Straw bale wall" by Trociny-atakujo (CC0), "Salakot Philippines 03" by FBenjr123 (CC BY-SA 4.0), "Kilimanjaro from Amboseli National Park" by Ninara (CC BY 2.0), "Cocora Valley" by Ricardo Gonzalez Arango (CC BY-SA 4.0), "Historic Bluff Country Scenic Byway" by A. E. Crane / NARA (Public Domain), "Mettla W&auml;rgistal Grindelwald" by Leonhard Lenz (CC0), and "New Zealand - Rural landscape - 9758" by Jorge Royan (CC BY-SA 3.0).</p>
        <button className="btn" onClick={onClose} autoFocus>Back to my kalabaw</button>
      </div>
    </Modal>
  )
}


// ---------- onboarding: adoption certificate ----------

function Adoption({ place, status, onAdopt, onUseLocation, onSearch, onDefaultPlace }) {
  const [name, setName] = React.useState("")
  const [pronoun, setPronoun] = React.useState("he")
  const [coat, setCoat] = React.useState("classic")
  const [bedtime, setBedtime] = React.useState("22:00")
  const [city, setCity] = React.useState("")
  // a suggested name shows in the box, and adopting with the box empty just uses it
  const [suggested] = React.useState(() => NAME_IDEAS[Math.floor(Math.random() * NAME_IDEAS.length)])

  function rollName() {
    let pick = name
    while (pick === name) pick = NAME_IDEAS[Math.floor(Math.random() * NAME_IDEAS.length)]
    setName(pick)
    playSfx("click")
  }

  function searchCity() {
    if (city.trim() === "") return
    onSearch(city.trim())
    setCity("")
  }

  function handleSubmit(event) {
    event.preventDefault()
    onAdopt(name.trim() || suggested, pronoun, bedtime, coat)
  }

  return (
    <Window id="adopt" title="Adoption certificate" icon="images/icons/heart.png" className="adopt" buttons="none">
      <form onSubmit={handleSubmit}>
        <p className="adopt-intro">A baby carabao just wandered onto your farm. Give them a name and they're yours!</p>

        <label htmlFor="adopt-name" className="adopt-label">Name</label>
        <div className="input-row">
          <input id="adopt-name" value={name} onChange={event => setName(event.target.value)} placeholder={suggested} maxLength="16" autoFocus />
          <button type="button" className="btn" onClick={rollName}>Random name</button>
        </div>

        <fieldset className="adopt-group">
          <legend>Call them</legend>
          {["he", "she", "they"].map(id => (
            <label key={id} className="adopt-radio">
              <input type="radio" name="pronoun" value={id} checked={pronoun === id} onChange={() => setPronoun(id)} />
              {id}/{PRONOUNS[id].them}
            </label>
          ))}
        </fieldset>

        <fieldset className="adopt-group">
          <legend>Coat look</legend>
          <div className="coat-picks">
            {CARABAO_COATS.map(c => (
              <label key={c.id} className={`coat-pill ${coat === c.id ? "is-picked" : ""}`}>
                <input type="radio" name="adopt-coat" value={c.id} checked={coat === c.id} onChange={() => setCoat(c.id)} />
                <img src={getPose("stand", "calf", c.id).img} alt="" className="pixel" />
                <span>{c.name}</span>
              </label>
            ))}
          </div>
          <p className="adopt-hint">Tip: keep taking care of your farm to unlock a 2nd carabao friend on Day {HERD_UNLOCK_DAY}!</p>
        </fieldset>

        {/* weather + bedtime start folded up so the adopt button fits on screen. both have good defaults */}
        <details className="adopt-more">
          <summary>More settings: weather in {place.name}, bedtime {formatBedtime(bedtime)}</summary>

        <fieldset className="adopt-group">
          <legend>Match the farm's sky to your real weather?</legend>
          <p className="adopt-place">The farm is using the weather in <strong>{place.name}</strong>.</p>
          <div className="adopt-sky">
            <button type="button" className="btn btn-small" onClick={onUseLocation}>Use my location</button>
            <button type="button" className="btn btn-small" onClick={onDefaultPlace}>Use St. Louis for now</button>
          </div>
          <div className="input-row">
            <label htmlFor="adopt-city" className="visually-hidden">City</label>
            <input
              id="adopt-city"
              value={city}
              onChange={event => setCity(event.target.value)}
              onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); searchCity() } }}
              placeholder="Or type a city"
            />
            <button type="button" className="btn btn-small" onClick={searchCity}>Go</button>
          </div>
          <PlaceMessages status={status} />
        </fieldset>

        <fieldset className="adopt-group">
          <legend>Your ideal bedtime (sleep buddy goal)</legend>
          <p className="adopt-place">Sunsets happen early in winter! Your carabao stays awake after dark to study with you, then goes to sleep at your goal bedtime until 7:00 AM to help you rest on time.</p>
          <label htmlFor="adopt-bedtime" className="adopt-label">Goal bedtime</label>
          <select id="adopt-bedtime" className="adopt-select" value={bedtime} onChange={event => setBedtime(event.target.value)}>
            {BEDTIME_OPTIONS.map(opt => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
          <p className="adopt-hint">You can change this anytime in Start &rarr; Sleep schedule.</p>
        </fieldset>
        </details>

        <button className="btn btn-yellow btn-wide adopt-go">Adopt {name.trim() || suggested}</button>
      </form>
    </Window>
  )
}


// ---------- onboarding: first day tips (3 steps) ----------

function TourNote({ step, game, asleep, onSkip }) {
  const name = game.name || "your kalabaw"
  const p = pronounsFor(game)
  const steps = [
    null,
    { title: "Say hello", text: `Tap ${name} to pet ${p.them}!`, reward: 3 },
    { title: "Snack time", text: `Tap or drag the kangkong from your food bag onto ${name}.`, reward: 5 },
    { title: "Cool off", text: `Take ${name} to the mud pit, or plow the rice field.`, reward: 10 }
  ]
  const info = steps[step]

  // the calf is sleeping, so the tips wait until morning
  if (asleep) {
    return (
      <aside className="tour-note window" aria-live="polite">
        <div className="titlebar">
          <img src="images/icons/sun.png" alt="" className="title-icon pixel" />
          <span className="title-text">First day tips {step}/3</span>
          <button className="title-btn" onClick={onSkip} aria-label="Skip guide">&times;</button>
        </div>
        <div className="tour-body">
          <p>{name} is asleep. Tips start again in the morning.</p>
          <div className="tour-foot">
            <button className="link-btn" onClick={onSkip}>Skip guide</button>
          </div>
        </div>
      </aside>
    )
  }

  return (
    <aside className="tour-note window" aria-live="polite">
      <div className="titlebar">
        <img src="images/icons/sun.png" alt="" className="title-icon pixel" />
        <span className="title-text">First day tips {step}/3</span>
        <button className="title-btn" onClick={onSkip} aria-label="Skip guide">&times;</button>
      </div>
      <div className="tour-body">
        <p><strong>{info.title}:</strong> {info.text}</p>
        <div className="tour-foot">
          <p className="tour-reward"><img src="images/icons/coin.png" alt="" className="pixel" />+{info.reward} coins</p>
          <button className="link-btn" onClick={onSkip}>Skip guide</button>
        </div>
      </div>
    </aside>
  )
}


// ---------- morning postcard (first visit of a new day) ----------

function MorningPostcard({ news, game, onOpen, onClose }) {
  const name = game.name || "your kalabaw"
  const ready = readyPlots(game)

  return (
    <Modal id="postcard" title="A postcard from the farm" icon="images/icons/sun.png" onClose={onClose} className="postcard">
      <div className="postcard-card">
        <div className="postcard-pic">
          <img src="images/game/farm-bg-pixel.png" alt="" className="pixel" />
          <img src={getPose("stand", getStage(game.daysCared).age, game.look?.coat).img} alt="" className="pixel postcard-carabao" />
        </div>
        <div className="postcard-text">
          <p className="stamp"><span>Day</span><strong>{news.streak}</strong></p>
          <p className="postcard-note">good morning!! {news.streak > 1 ? `that's ${news.streak} days in a row.` : "you came back!"} i missed u.</p>
          <p className="postcard-reward">
            <img src="images/icons/coin.png" alt="" className="pixel" /><span>+{news.coins + (news.sleepBonus || 0)} coins</span>
            {news.mango && <><span> and a free </span><img src="images/game/pixel-food-mango.png" alt="" className="pixel" /><span>mango</span></>}
          </p>
          {news.mailCrate && <p className="postcard-mail">+ a {news.mailCrate === "balikbayan_crate" ? "balikbayan box" : "mystery crate"} is waiting in your mailbox!</p>}
          {news.mailFull && <p className="postcard-mail">Your mailbox is full (5/5), so no crate today. Tap the mailbox in the yard to collect them!</p>}
          {news.sleepBonus > 0 && <p className="postcard-sleep">Well-rested bonus: kept your bedtime goal! (+{news.sleepBonus} coins, +2 friendship)</p>}
          {news.day2HerdHint && <p className="postcard-sleep">P.S. A 2nd stray calf is nearby and unlocks tomorrow (Day {HERD_UNLOCK_DAY})!</p>}
          {news.day3HerdUnlock && <p className="postcard-sleep">Day {HERD_UNLOCK_DAY} surprise: you can adopt a 2nd carabao in Notebook &rarr; Buddy!</p>}
          {news.grewUp && <p className="postcard-grew">{name} grew up! Now a {news.grewUp.toLowerCase()}.</p>}
          {news.needs.length > 0 && (
            <ul className="postcard-needs">
              {news.needs.map(need => <li key={need}>{need}</li>)}
            </ul>
          )}
          <p className="postcard-sign">love, {name}</p>
        </div>
      </div>
      <div className="postcard-actions">
        {ready > 0 && <button className="btn" onClick={() => onOpen("field")}>Open rice field</button>}
        <button className="btn" onClick={() => onOpen("notebook")}>See today's tasks</button>
        <button className="btn btn-yellow" onClick={onClose} autoFocus>Let's go</button>
      </div>
    </Modal>
  )
}


// ---------- sleep time: gentle wake-up minigame, bedtime review & tomodachi-style dreams ----------

// [AI ASSISTED BELOW] timing meter sweep (requestAnimationFrame + spacebar listener)
function WakeMinigameModal({ game, wakesUsed, maxWakes, onWin, onFail, onCancel }) {
  const name = game.name || "your kalabaw"
  const [pos, setPos] = React.useState(50)
  const [hits, setHits] = React.useState(0)
  const [misses, setMisses] = React.useState(0)
  const [phase, setPhase] = React.useState("play") // "play" | "won" | "lost"
  const [statusLine, setStatusLine] = React.useState("Tap Nudge softly! when the glow enters the green cozy zone.")
  const posRef = React.useRef(50)
  const dirRef = React.useRef(1)
  const nudgeRef = React.useRef(null)

  const zoneLeft = 34
  const zoneWidth = 32
  const wakesLeft = Math.max(0, maxWakes - wakesUsed)

  React.useEffect(() => {
    if (phase !== "play") return
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) {
      const steps = [14, 34, 50, 66, 86, 66, 50, 34]
      let idx = 2
      const timer = setInterval(() => {
        idx = (idx + 1) % steps.length
        posRef.current = steps[idx]
        setPos(steps[idx])
      }, 420)
      return () => clearInterval(timer)
    }

    let rafId = 0
    let last = performance.now()
    const speed = 0.058 + hits * 0.012
    function frame(now) {
      const dt = Math.min(50, now - last)
      last = now
      let next = posRef.current + dirRef.current * speed * dt
      if (next >= 96) {
        next = 96
        dirRef.current = -1
      } else if (next <= 4) {
        next = 4
        dirRef.current = 1
      }
      posRef.current = next
      setPos(next)
      rafId = requestAnimationFrame(frame)
    }
    rafId = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(rafId)
  }, [phase, hits])

  function nudge() {
    if (phase !== "play") return
    const cur = posRef.current
    const inZone = cur >= zoneLeft && cur <= zoneLeft + zoneWidth
    if (inZone) {
      const nextHits = hits + 1
      setHits(nextHits)
      if (nextHits >= 3) {
        playSfx("sparkle")
        setPhase("won")
        setStatusLine(`Yay! ${name} woke up cozy without losing any happiness.`)
      } else {
        playSfx("bell")
        setStatusLine(`So gentle! *sleepy stretch* (${nextHits}/3 soft nudges)`)
      }
    } else {
      const nextMiss = misses + 1
      setMisses(nextMiss)
      playSfx("oops")
      if (nextMiss >= 2) {
        setPhase("lost")
        setStatusLine(`Too loud!! ${name} startled awake (-10 happy).`)
      } else {
        setStatusLine(`Oops, a bit too loud! Careful — 1 more loud miss startles ${name}!`)
      }
    }
  }

  nudgeRef.current = nudge

  React.useEffect(() => {
    function onKey(event) {
      if (phase !== "play") return
      if (event.key === " " || event.key === "Enter") {
        if (event.target && event.target.closest && event.target.closest("button")) return
        event.preventDefault()
        nudgeRef.current()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [phase])

  return (
    <Modal
      id="wake-game"
      title={`Gentle wake-up - ${name}`}
      icon="images/icons/moon.png"
      onClose={phase === "lost" ? onFail : onCancel}
      className="wake-modal"
    >
      <div className="wake-top">
        <span className="hud-chip">Night wakes left: {wakesLeft} / {maxWakes}</span>
        <span className="wake-rule">Win: 0 happy lost &bull; Fail: -10 happy</span>
      </div>

      <div className={`wake-stage ${phase === "lost" ? "is-startled" : ""}`}>
        <div className="wake-carabao">
          <CarabaoFigure age={getStage(game.daysCared).age} coat={game.look?.coat} poseName={phase === "won" ? "stand" : "lie"} wearing={game.wearing} dirt={0} foam={0} />
        </div>
        {phase === "play" && <span className="wake-zzz" aria-hidden="true">Z z z</span>}
        <p className="speech wake-bubble" aria-live="polite">
          {phase === "won" ? "*yawn* morning already? u asked so nicely" : (phase === "lost" ? "BWAH!! i was right in the middle of a dream!!" : "mumble... 5 more minutes...")}
        </p>
      </div>

      <div className="wake-meters">
        <div className="wake-score-row">
          <span>Soft nudges: <strong>{hits}/3</strong></span>
          <span>Loud slips: <strong className={misses > 0 ? "is-warn" : ""}>{misses}/2</strong></span>
        </div>

        <div className="wake-track" role="img" aria-label={`Timing bar, marker at ${Math.round(pos)} percent`}>
          <span className="wake-zone" style={{ left: `${zoneLeft}%`, width: `${zoneWidth}%` }}></span>
          <span className="wake-cursor" style={{ left: `${pos}%` }}>
            <PixelGraphic name="bell" />
          </span>
        </div>

        <p className="wake-status" aria-live="polite">{statusLine}</p>
      </div>

      <div className="wake-actions">
        {phase === "play" && (
          <>
            <button className="btn" onClick={onCancel}>Let {name} sleep</button>
            <button className="btn btn-yellow wake-nudge-btn" onClick={nudge} autoFocus>Nudge softly! (Space)</button>
          </>
        )}
        {phase === "won" && (
          <button className="btn btn-yellow wake-nudge-btn" onClick={onWin} autoFocus>Rise &amp; shine!</button>
        )}
        {phase === "lost" && (
          <button className="btn btn-yellow wake-nudge-btn" onClick={onFail} autoFocus>Continue (-10 happy)</button>
        )}
      </div>
    </Modal>
  )
}
// [END AI ASSISTED]

function BedtimeCheckModal({ game, maxWakes, reminders, chores, onToggleChore, onAddReminder, onDismissReminder, onPeekDream, onGoSleep }) {
  const name = game.name || "your kalabaw"
  const p = pronounsFor(game)
  const [remText, setRemText] = React.useState("")
  const [reviewed, setReviewed] = React.useState(false)

  function quickAdd(event) {
    event.preventDefault()
    if (remText.trim() === "") return
    // default to tomorrow at 9:00 am
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(9, 0, 0, 0)
    onAddReminder(remText.trim(), tomorrow.getTime())
    setRemText("")
  }

  return (
    <Modal id="bedtime" title={`Sleepy time! Night check-in`} icon="images/icons/moon.png" onClose={onGoSleep} className="bedtime-modal">
      <div className="bedtime-hero">
        <div className="bedtime-avatar">
          <CarabaoFigure age={getStage(game.daysCared).age} coat={game.look?.coat} poseName="lie" wearing={game.wearing} dirt={0} foam={0} />
        </div>
        <div className="bedtime-copy">
          <h3>Both you and {name} need sleep tonight!</h3>
          <p>
            You already woke {name} {maxWakes} times after bedtime ({game.sleepBySunset ? "sunset" : formatBedtime(game.bedtime || "22:00")}), so {p.is} fast asleep now.
            Before peeking at {p.their} dream, review your homework &amp; reminders for tomorrow:
          </p>
        </div>
      </div>

      <div className="bedtime-grid">
        <div className="bedtime-card">
          <h4>Upcoming reminders ({reminders.length})</h4>
          {reminders.length === 0 ? (
            <p className="bedtime-empty">No reminders pending — you're caught up!</p>
          ) : (
            <ul className="bedtime-list">
              {reminders.map(r => (
                <li key={r.id}>
                  <span>{r.text}</span>
                  {(r.triggered || r.dueAt <= Date.now()) ? (
                    <button type="button" className="btn btn-small" onClick={() => onDismissReminder(r.id)}>Done</button>
                  ) : (
                    <span className="bedtime-saved">Scheduled</span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <form className="bedtime-add" onSubmit={quickAdd}>
            <label htmlFor="bedtime-rem" className="visually-hidden">Add reminder for tomorrow morning</label>
            <input id="bedtime-rem" value={remText} onChange={e => setRemText(e.target.value)} placeholder="Homework (9am tomorrow)..." maxLength="80" />
            <button className="btn btn-small" disabled={remText.trim() === ""}>Save</button>
          </form>
        </div>

        <div className="bedtime-card">
          <h4>Homework &amp; chores checklist</h4>
          {(!chores || chores.length === 0) ? (
            <p className="bedtime-empty">All chores checked off!</p>
          ) : (
            <ul className="chore-list bedtime-chores">
              {chores.map(c => (
                <li key={c.id} className={c.done ? "is-done" : ""}>
                  <input type="checkbox" id={`bed-chore-${c.id}`} checked={c.done} onChange={() => onToggleChore(c.id)} />
                  <label htmlFor={`bed-chore-${c.id}`}>{c.text}</label>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <label className="bedtime-confirm">
        <input type="checkbox" checked={reviewed} onChange={e => setReviewed(e.target.checked)} />
        <span>I checked my reminders &amp; homework, and I'll try to get some sleep soon!</span>
      </label>

      <div className="bedtime-actions">
        <button className="btn" onClick={onGoSleep}>Goodnight, let {name} sleep</button>
        <button className="btn btn-yellow" disabled={!reviewed} onClick={onPeekDream}>
          Peek at {name}'s dream
        </button>
      </div>
    </Modal>
  )
}

function DreamModal({ game, dream, deepSleep, canNewDream, onAnotherDream, onWakeInstead, onClose }) {
  const name = game.name || "your kalabaw"
  const [beat, setBeat] = React.useState(0)

  React.useEffect(() => {
    setBeat(0)
    const t1 = setTimeout(() => setBeat(1), 2100)
    const t2 = setTimeout(() => setBeat(2), 4200)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [dream.id, dream.spin])

  const propPositions = [
    { left: "72%", top: "22%" },
    { left: "76%", top: "38%" },
    { left: "68%", top: "18%" }
  ]
  const propSpot = propPositions[beat] || propPositions[0]

  return (
    <Modal id="dream-modal" title={`${name}'s dream`} icon="images/icons/moon.png" onClose={onClose} className="dream-modal">
      <div className={`dream-stage dream-${dream.id} dream-beat-${beat}`}>
        <span className="dream-stars" aria-hidden="true"></span>
        <span className="dream-banner">{dream.title}</span>

        <div className={`dream-prop`} style={propSpot} aria-hidden="true">
          <img src={dream.propImg} alt="" className="pixel" />
        </div>

        <div className="dream-actor">
          <CarabaoFigure age={getStage(game.daysCared).age} coat={game.look?.coat} poseName={beat === 0 ? "lie" : (beat === 1 ? "graze" : "stand")} wearing={game.wearing} dirt={0} foam={0} />
        </div>

        <p className="speech dream-bubble" aria-live="polite">{dream.beats[beat]}</p>
      </div>

      {beat < 2 ? (
        <div className="dream-progress">
          <span>Dreaming... ({beat + 1}/3)</span>
          <button className="btn btn-small" onClick={() => setBeat(b => Math.min(2, b + 1))}>Next &rarr;</button>
        </div>
      ) : (
        <div className="dream-summary">
          <p><strong>{dream.title}:</strong> {dream.summary}</p>
          {dream.hint && <p className="dream-note">{name} mumbled in {pronounsFor(game).their} sleep: <em>"{dream.hint}"</em></p>}
          <p className="dream-note">
            Saved to {name}'s Diary!
            {dream.coinBonus > 0 && <strong> +{dream.coinBonus} dreamy coins!</strong>}
          </p>
        </div>
      )}

      <div className="dream-actions">
        {canNewDream && <button className="btn" onClick={onAnotherDream}>Watch another dream</button>}
        {!deepSleep && <button className="btn" onClick={onWakeInstead}>Wake gently instead</button>}
        <button className="btn btn-yellow" onClick={onClose} autoFocus>Shhh, let {name} sleep</button>
      </div>
    </Modal>
  )
}

function SleepScheduleModal({ game, weather, onSave, onClose }) {
  const name = game.name || "your kalabaw"
  const [bedtime, setBedtime] = React.useState(game.bedtime || "22:00")
  const [bySunset, setBySunset] = React.useState(!!game.sleepBySunset)
  const sleepingNow = isCarabaoSleeping({ ...game, bedtime, sleepBySunset: bySunset }, weather)
  const minsLeft = !bySunset ? minutesUntilBedtime({ bedtime, sleepBySunset: false }) : null

  function handleSubmit(event) {
    event.preventDefault()
    onSave(bedtime, bySunset)
  }

  return (
    <Modal id="sleep-schedule" title="Sleep schedule" icon="images/icons/moon.png" onClose={onClose} className="sleep-modal">
      <form onSubmit={handleSubmit}>
        <div className="sleep-intro">
          <p><strong>Your evening study buddy &amp; sleep cue</strong></p>
          <p>
            Even when winter sunsets turn the sky dark at 5 PM, {name} stays awake under the fireflies to keep you company while you study and take breaks.
            At your bedtime goal, {name} goes to sleep until 7:00 AM. Letting {name} rest on time earns <strong>+5 bonus coins &amp; +2 friendship</strong> the next morning!
          </p>
        </div>

        <label htmlFor="sleep-bedtime-select" className="adopt-label">Goal bedtime</label>
        <select
          id="sleep-bedtime-select"
          className="adopt-select"
          value={bedtime}
          disabled={bySunset}
          onChange={event => setBedtime(event.target.value)}
        >
          {BEDTIME_OPTIONS.map(opt => (
            <option key={opt.id} value={opt.id}>{opt.label}</option>
          ))}
        </select>

        <label className="bedtime-confirm sleep-sunset-toggle">
          <input type="checkbox" checked={bySunset} onChange={event => setBySunset(event.target.checked)} />
          <span>Follow real sunset instead of a bedtime goal (old rule)</span>
        </label>

        <p className="sleep-status">
          {bySunset
            ? `${name} will sleep whenever it's dark outside where you live.`
            : (sleepingNow
              ? `With ${formatBedtime(bedtime)}, ${name} is resting right now (until 7:00 AM).`
              : (minsLeft !== null && minsLeft <= 30
                ? `Wind-down window: ${minsLeft} min until your ${formatBedtime(bedtime)} bedtime!`
                : `Awake now — sleeps at ${formatBedtime(bedtime)} until 7:00 AM.`))}
        </p>

        <div className="wake-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-yellow" autoFocus>Save schedule</button>
        </div>
      </form>
    </Modal>
  )
}

function AdoptMateModal({ game, onAdoptMate, onClose }) {
  const firstCoat = game.look?.coat || "classic"
  const [name, setName] = React.useState("")
  const [pronoun, setPronoun] = React.useState("she")
  const [coat, setCoat] = React.useState(firstCoat === "caramel" ? "albino" : "caramel")

  function rollName() {
    let pick = name
    while (pick === name || pick === game.name) {
      pick = NAME_IDEAS[Math.floor(Math.random() * NAME_IDEAS.length)]
    }
    setName(pick)
    playSfx("click")
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (name.trim() === "") return
    onAdoptMate(name.trim(), pronoun, coat)
  }

  return (
    <Modal id="adopt-mate" title="Adopt a 2nd carabao!" icon="images/icons/heart.png" onClose={onClose} className="adopt-mate-modal">
      <form onSubmit={handleSubmit}>
        <p className="adopt-intro">A second baby calf wandered onto your farm! Pick their name, pronouns, and coat so you can tell your two buddies apart.</p>

        <div className="mate-preview-stage">
          <div className="mate-preview-actor">
            <CarabaoFigure age="calf" poseName="stand" coat={coat} wearing={{}} dirt={0} foam={0} />
          </div>
          <p className="mate-preview-note">{getCoatInfo(coat).name}: {getCoatInfo(coat).note}</p>
        </div>

        <label htmlFor="mate-name" className="adopt-label">Name</label>
        <div className="input-row">
          <input id="mate-name" value={name} onChange={e => setName(e.target.value)} placeholder="Maria" maxLength="16" autoFocus />
          <button type="button" className="btn" onClick={rollName}>Random name</button>
        </div>

        <fieldset className="adopt-group">
          <legend>Call them</legend>
          {["he", "she", "they"].map(id => (
            <label key={id} className="adopt-radio">
              <input type="radio" name="mate-pronoun" value={id} checked={pronoun === id} onChange={() => setPronoun(id)} />
              {id}/{PRONOUNS[id].them}
            </label>
          ))}
        </fieldset>

        <fieldset className="adopt-group">
          <legend>Coat look</legend>
          <div className="coat-picks">
            {CARABAO_COATS.map(c => (
              <label key={c.id} className={`coat-pill ${coat === c.id ? "is-picked" : ""}`}>
                <input type="radio" name="mate-coat" value={c.id} checked={coat === c.id} onChange={() => setCoat(c.id)} />
                <img src={getPose("stand", "calf", c.id).img} alt="" className="pixel" />
                <span>{c.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="wake-actions">
          <button type="button" className="btn" onClick={onClose}>Maybe later</button>
          <button className="btn btn-yellow" disabled={name.trim() === ""}>Welcome to the farm!</button>
        </div>
      </form>
    </Modal>
  )
}

function RelEventModal({ game, onResolve, onClose }) {
  const mate = game.herd?.[0]
  if (!mate) return null
  const active = { name: game.name || "Kalabaw", pronoun: game.pronoun || "he", daysCared: game.daysCared, look: game.look }
  const pActive = pronounsFor(active)
  const rel = getRelInfo(game)
  const isBigQuestion = rel.score >= 100 && !game.rel?.milestoneChosen
  const [kind] = React.useState(() => {
    if (isBigQuestion) return "big_question"
    if (game.rel?.pendingEvent) return game.rel.pendingEvent
    const pool = ["gift_help", "mud_date", "radio_jam"]
    if (rel.score >= 25) pool.push("silly_spat")
    return pool[Math.floor(Math.random() * pool.length)]
  })

  const scenarios = {
    big_question: {
      title: `${active.name} & ${mate.name} — 100% Bond!`,
      prompt: `Wait... ${mate.name} has been blushing all morning around ${active.name}! Now that they're 100% inseparable, what should they be?`,
      choices: [
        { id: "sweethearts", label: "Become Sweethearts ♥ (+15 coins)", happy: 10, bond: 0, coins: 15, sweethearts: true, diary: `${active.name.toLowerCase()} & ${mate.name.toLowerCase()} became sweethearts under the fireflies!!` },
        { id: "besties_forever", label: "Lifelong Besties! (+15 coins)", happy: 10, bond: 0, coins: 15, sweethearts: false, diary: `${active.name.toLowerCase()} & ${mate.name.toLowerCase()} swore to be lifelong besties forever!!` }
      ]
    },
    gift_help: {
      title: `${mate.name} asks for advice!`,
      prompt: `"psst! i want to surprise ${active.name} today because ${pActive.is} such a good roommate. what should i bring ${pActive.them}?"`,
      choices: [
        { id: "kangkong_surprise", label: "Crisp fresh grass bouquet (+10 bond)", happy: 6, bond: 10, coins: 0, diary: `${mate.name.toLowerCase()} brought ${active.name.toLowerCase()} fresh grass and both munched together!` },
        { id: "compliment", label: "Say something super sweet (+12 bond)", happy: 8, bond: 12, coins: 0, diary: `${mate.name.toLowerCase()} told ${active.name.toLowerCase()} that ${pActive.is} the coolest carabao on the farm.` }
      ]
    },
    mud_date: {
      title: `Splash time together?`,
      prompt: `"the mud pool looks extra squishy right now! should we invite ${active.name} to splash together?"`,
      choices: [
        { id: "big_splash", label: "Mud fight!! (+12 bond, +6 happy)", happy: 6, bond: 12, coins: 0, diary: `${active.name.toLowerCase()} and ${mate.name.toLowerCase()} had a legendary mud splash battle!` },
        { id: "chill_wallow", label: "Cozy quiet soak (+9 bond, +8 happy)", happy: 8, bond: 9, coins: 0, diary: `${active.name.toLowerCase()} and ${mate.name.toLowerCase()} soaked peacefully side by side.` }
      ]
    },
    radio_jam: {
      title: `Dance break!`,
      prompt: `"${mate.name} wants to learn a duo dance step with ${active.name}! which vibe should they practice?"`,
      choices: [
        { id: "lofi_sway", label: "Lo-fi head nod (+10 bond)", happy: 5, bond: 10, coins: 0, diary: `${active.name.toLowerCase()} & ${mate.name.toLowerCase()} bobbed along to Kalabaw Radio.` },
        { id: "fiesta_hop", label: "Fiesta twirl & hop (+12 bond)", happy: 7, bond: 12, coins: 0, diary: `${active.name.toLowerCase()} & ${mate.name.toLowerCase()} practiced fiesta hops together!` }
      ]
    },
    silly_spat: {
      title: `Uh oh — Silly Spat!`,
      prompt: `${active.name} and ${mate.name} had a tiny disagreement over who gets the sunniest nap spot! How should they make up?`,
      choices: [
        { id: "share_snack", label: "Share a banana snack (+10 bond)", happy: 6, bond: 10, coins: 0, diary: `${active.name.toLowerCase()} and ${mate.name.toLowerCase()} shared a snack and made up right away!` },
        { id: "apologize", label: "Nuzzle & share the grass (+8 bond)", happy: 5, bond: 8, coins: 0, diary: `${active.name.toLowerCase()} and ${mate.name.toLowerCase()} apologized with a gentle boop.` }
      ]
    }
  }

  const scene = scenarios[kind] || scenarios.gift_help

  return (
    <Modal id="rel-event" title={scene.title} icon="images/icons/heart.png" onClose={onClose} className="rel-modal">
      <div className="rel-stage">
        <div className="rel-actor">
          <CarabaoFigure age={getStage(active.daysCared).age} coat={active.look?.coat} poseName="stand" wearing={game.wearing} dirt={0} foam={0} />
        </div>
        <span className="rel-mid-icon" aria-hidden="true">
          <img src={kind === "silly_spat" ? "images/icons/bubble.png" : "images/icons/heart.png"} alt="" className="pixel" />
        </span>
        <div className="rel-actor">
          <CarabaoFigure age={getStage(mate.daysCared).age} coat={mate.look?.coat} poseName="stand" wearing={mate.wearing} dirt={0} foam={0} />
        </div>
      </div>
      <p className="rel-prompt">{scene.prompt}</p>
      <div className="rel-choices">
        {scene.choices.map((ch, idx) => (
          <button key={ch.id} type="button" className={`btn ${idx === 0 ? "btn-yellow" : ""}`} autoFocus={idx === 0} onClick={() => onResolve(kind, ch)}>
            {ch.label}
          </button>
        ))}
      </div>
    </Modal>
  )
}
