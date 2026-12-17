// grader.jsx = the "note for grader" window (Start -> Note for grader...)
// it's password locked like dev mode, and it lists what i built myself vs what was built with AI help.
// to change the password, change GRADER_PASSWORD below.

const GRADER_PASSWORD = DEV_PASSWORD

// the marker comments, built in two pieces so this file doesn't look like it has extra markers in it
const MARK_START = "[AI ASSISTED" + " BELOW]"
const MARK_END = "[END AI" + " ASSISTED]"

// everything that was in the game before the big AI revamp (my own class-style code)
// "where" = the file and functions to look at (they've grown since, but these started as my code)
const STUDENT_FEATURES = [
  { text: "Windows 98 style desktop: windows, taskbar, Start button, clock and boot screen", where: "windows.jsx: Window, Taskbar, Ticker, BootScreen, About" },
  { text: "Real local weather from the class weather + geocode APIs, and the carabao's needs react to it", where: "app.jsx: getWeather, searchCity, handleUseLocation; data.jsx: getWeatherIcon, isRaining; game.jsx: applyTime" },
  { text: "Carabao care: feed, mud bath, rinse at the pump, scrub with the brush, drag them around [LOTS of help from AI]", where: "farm.jsx: NeedBar, pet, feed, mudBath, scrubOnce, handlePointerDown; data.jsx: clamp, getMood, getStage" },
  { text: "Today page with daily tasks and a visit streak", where: "windows.jsx: TodayPage; data.jsx: pickTasks, dayKey, yesterdayKey; game.jsx: startNewDay; app.jsx: claimTask" },
  { text: "Diary that writes about the weather each day", where: "windows.jsx: DiaryPage" },
  { text: "Talk to your carabao with the class OpenAI API", where: "windows.jsx: TalkDrawer (uses API_BASE and apiKey from data.jsx)" },
  { text: "Chores list, Kalabaw Radio and the About window", where: "windows.jsx: ChoresPage, RadioPopover, About" },
  { text: "Sari-sari store for food, seeds and a few outfits", where: "store.jsx: Store, getDeal" },
  { text: "Rice field with plowing (the timing game later became the terraced farm)", where: "field.jsx: plowTile; data.jsx: getPlowLevel" },
  { text: "Everything saved in localStorage", where: "data.jsx: newGame, load, save; app.jsx: updateGame" }
]

// what was added with AI coding assistants (Claude and others) during the revamp and after
const AI_FEATURES = [
  {
    title: "First visit and coming back every day",
    items: [
      "Smart boot (full BIOS screen the first time, a quick fade after that)",
      "Adoption certificate: name, he/she/they pronouns, coat color, location and bedtime goal",
      "First-day tips that teach pet, feed and mud bath, with coin rewards",
      "Morning postcard that sums up what happened while you were away",
      "7-day daily reward calendar, daily wishes and the scrolling news ticker"
    ]
  },
  {
    title: "Pet systems",
    items: [
      "Happy cap and daily pet/kick limits (so spamming pet doesn't max happiness), plus the Happy bonus",
      "Friendship hearts (0 to 10) with rewards at each heart",
      "Personality traits, hidden favorite and least favorite foods, and a favorite radio tape",
      "Tricks you practice over several days (kneel, spin, hop, sing)",
      "Yard visitors: egret, frog, hen, butterfly and buried treasure",
      "Night sleep with a custom bedtime, a gentle wake-up minigame and dreams",
      "Herd of 2: adopt a second carabao on Day 3, switch between them, and build their relationship"
    ]
  },
  {
    title: "Farm and economy",
    items: [
      "Palayan terraced farm with 18 pixel plots, 10 crops in 5 rarities, watering and glowing rich soil",
      "Free timed gifts, mystery crates with shown odds, pity counters and a roulette reveal",
      "18 outfits in 4 slots with perks, a closet and a try-on preview",
      "Yard upgrades (mud pit, pump, kubo, pasture) that change how the yard looks",
      "Decorations you place in the yard, and 12 world scenery backdrops",
      "25 Passport stamps to collect"
    ]
  },
  {
    title: "Minigames and study",
    items: [
      "Pump.exe rinse timing game and the mango catching game",
      "Study Buddy focus timer that grows crops and pays coins, plus reminders"
    ]
  },
  {
    title: "Holidays",
    items: [
      "Pasko parol tree in December, Simbang Gabi bibingka (Dec 16-24), and the Pulilan carabao festival (May 14-15)"
    ]
  },
  {
    title: "Art, sound and polish",
    items: [
      "All pixel art (except cosmetics) is based on original art by me, and then sent through Antigravity to optimize and made cohesive. [So a lot of it is highkey made through Gemini]. The cosmetics are made completely with Gemini.",
      "Sound: most sound effects are Envato Elements files I picked out, trimmed and wired in with AI help (they're listed in About → Credits). The click, moo, scrub and mud sounds and all 4 radio songs are made with code (Web Audio API)",
      "Weather skies, night dimming, fireflies and rain effects",
      "Phone layout, keyboard controls, a Reduce motion setting, the Weather popup, the Guestbook and the Reset dialog"
    ]
  },
  {
    title: "Testing tools",
    items: [
      "Developer menu (skip days, fake clock, start events, edit the save, automatic save backup)",
      "This note for grader"
    ]
  }
]

// the files to count AI markers in (same order as index.html)
const GRADER_FILES = ["js/data.jsx", "js/buddy.jsx", "js/art.jsx", "js/sound.jsx", "js/game.jsx", "js/rewards.jsx", "js/windows.jsx", "js/minigames.jsx", "js/farm.jsx", "js/field.jsx", "js/store.jsx", "js/dev.jsx", "js/grader.jsx", "js/app.jsx", "css/styles.css"]

// password box before the note opens
function GraderPasswordModal({ onUnlock, onClose }) {
  const [pass, setPass] = React.useState("")
  const [err, setErr] = React.useState("")

  function submit(event) {
    event.preventDefault()
    if (pass.trim() === GRADER_PASSWORD) {
      playSfx("win")
      onUnlock()
    } else {
      playSfx("oops")
      setErr("Wrong password.")
    }
  }

  return (
    <Modal id="grader-auth" title="Note for grader" icon="images/icons/book.png" onClose={onClose} className="dev-auth-modal">
      <form onSubmit={submit}>
        <p className="adopt-intro">This note is for the CSE 2004 grader. Enter the password to read it.</p>
        <label htmlFor="grader-pass-input" className="adopt-label">Password</label>
        <input
          id="grader-pass-input"
          type="password"
          className="adopt-select"
          value={pass}
          onChange={e => { setPass(e.target.value); setErr("") }}
          placeholder="Type password..."
          autoFocus
        />
        {err && <p className="error-msg">{err}</p>}
        <div className="wake-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-yellow">Open note</button>
        </div>
      </form>
    </Modal>
  )
}

// the note itself
function GraderNote({ onClose }) {
  const [counts, setCounts] = React.useState(null)

  // count the AI marker comments in every file, so the number is always up to date
  React.useEffect(() => {
    async function countMarkers() {
      try {
        const list = []
        for (const file of GRADER_FILES) {
          const response = await fetch(file)
          const text = await response.text()
          // only count real comment markers that start with // or /*
          const blocks = (text.split("// " + MARK_START).length - 1) + (text.split("/* " + MARK_START).length - 1)
          list.push({ file: file, blocks: blocks })
        }
        setCounts(list)
      } catch (error) {
        setCounts([])
      }
    }
    countMarkers()
  }, [])

  let total = 0
  if (counts) counts.forEach(c => { total = total + c.blocks })

  return (
    <Modal id="grader-note" title="Note for grader" icon="images/icons/book.png" onClose={onClose} className="grader-modal">
      <div className="grader-note">
        <p>
          Hi! Kalabaw OS is my CSE 2004 final project. I started it with what we learned in class, then used
          AI coding assistants (Claude and others) to build a lot more on top. This page lists what came from where.
        </p>
        <p className="grader-rule">
          Any code that uses something we didn't learn in class is wrapped in{" "}
          <code>{MARK_START}</code> and <code>{MARK_END}</code> comments, so you can find it.
        </p>

        <h3 className="today-heading">Built by me (before the AI revamp)</h3>
        <ul className="grader-list">
          {STUDENT_FEATURES.map(item => (
            <li key={item.text}>
              {item.text}
              <br /><span className="grader-where">{item.where}</span>
            </li>
          ))}
        </ul>
        <p className="today-note">Many of the tricky parts of these (catching up on time away, dragging, the mud mask and the plowing timer) were AI assisted and guided.</p>

        <h3 className="today-heading">Built with AI help</h3>
        {AI_FEATURES.map(group => (
          <div key={group.title} className="grader-group">
            <h4>{group.title}</h4>
            <ul className="grader-list">
              {group.items.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
        ))}

        <h3 className="today-heading">AI-assisted code blocks per file</h3>
        {!counts && <p className="today-note">Counting...</p>}
        {counts && counts.length === 0 && <p className="today-note">Couldn't read the files (open the site from a server to see the counts).</p>}
        {counts && counts.length > 0 && (
          <table className="grader-table">
            <tbody>
              {counts.map(c => (
                <tr key={c.file}>
                  <td><code>{c.file}</code></td>
                  <td>{c.blocks}</td>
                </tr>
              ))}
              <tr className="grader-total">
                <td>Total</td>
                <td>{total}</td>
              </tr>
            </tbody>
          </table>
        )}

        <h3 className="today-heading">Play the original version</h3>
        <p className="today-note">
          The <code>classic/</code> folder is the game exactly as it was before the AI revamp, so you can compare.
          It keeps its own save, so trying it won't touch this farm.
        </p>
        <a className="btn btn-yellow grader-classic" href="classic/index.html">Open the original version</a>
      </div>
    </Modal>
  )
}
