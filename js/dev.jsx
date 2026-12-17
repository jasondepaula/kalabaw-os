// dev.jsx = hidden developer & debug menu for testing time, events, coats, herd, economy & save safety.
// loads after store.jsx and before app.jsx. reads/writes DEV_ACTIONS registry from data.jsx.

const DEV_BACKUP_KEY = "kalabawDevBackup"
const DEV_TABS = ["Time", "Events", "Carabao", "Farm", "Save", "Inspect"]

// [AI ASSISTED BELOW] dev backup, json export/import, and fake-clock helpers (JSON/URL/keyboard listeners)
function getBackupInfo() {
  try {
    const raw = localStorage.getItem(DEV_BACKUP_KEY)
    return raw ? JSON.parse(raw) : null
  } catch (err) {
    return null
  }
}

function writeDevBackup() {
  const keys = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (!k || !k.startsWith("kalabaw")) continue
    if (k === DEV_BACKUP_KEY || k === "kalabawDev" || k === "kalabawDevState") continue
    keys[k] = localStorage.getItem(k)
  }
  const payload = { at: Date.now(), keys }
  localStorage.setItem(DEV_BACKUP_KEY, JSON.stringify(payload))
  return payload
}

function restoreDevBackupAndReload() {
  const info = getBackupInfo()
  if (!info || !info.keys) return false
  const toRemove = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (!k || !k.startsWith("kalabaw")) continue
    if (k === DEV_BACKUP_KEY || k === "kalabawDev" || k === "kalabawDevState") continue
    toRemove.push(k)
  }
  toRemove.forEach(k => localStorage.removeItem(k))
  Object.keys(info.keys).forEach(k => {
    localStorage.setItem(k, info.keys[k])
  })
  window.location.reload()
  return true
}

function wipeForFreshGameAndReload() {
  writeDevBackup()
  const removeKeys = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (!k || !k.startsWith("kalabaw")) continue
    if (k === DEV_BACKUP_KEY || k === "kalabawDev" || k === "kalabawDevState") continue
    removeKeys.push(k)
  }
  removeKeys.forEach(k => localStorage.removeItem(k))
  window.location.reload()
}

function listStorageSizes() {
  const out = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (!k || !k.startsWith("kalabaw")) continue
    const val = localStorage.getItem(k) || ""
    out.push({ key: k, chars: val.length })
  }
  out.sort((a, b) => a.key.localeCompare(b.key))
  return out
}

// password gate unlocked from Start -> Dev mode...
function DevPasswordModal({ onUnlock, onClose }) {
  const [pass, setPass] = React.useState("")
  const [err, setErr] = React.useState("")

  function submit(event) {
    event.preventDefault()
    if (pass.trim() === DEV_PASSWORD) {
      setDevMode(true)
      playSfx("jackpot")
      onUnlock(pass)
    } else {
      playSfx("oops")
      setErr("Wrong password.")
    }
  }

  return (
    <Modal id="dev-auth" title="Developer mode" icon="images/icons/check.png" onClose={onClose} className="dev-auth-modal">
      <form onSubmit={submit}>
        <p className="adopt-intro">Enter the developer password to unlock testing tools.</p>
        <label htmlFor="dev-pass-input" className="adopt-label">Password</label>
        <input
          id="dev-pass-input"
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
          <button className="btn btn-yellow">Unlock Dev</button>
        </div>
      </form>
    </Modal>
  )
}
// [END AI ASSISTED]

// ---------- extensible DEV_ACTIONS registry ----------

// Time controls
DEV_ACTIONS.push(
  {
    tab: "Time",
    label: "Skip to next day (keep streak + postcard)",
    run: (game, tools) => tools.skipDays(1, true)
  },
  {
    tab: "Time",
    label: "Skip day, break streak",
    run: (game, tools) => tools.skipDays(2, false)
  },
  {
    tab: "Time",
    label: "Skip N days (growth/absences)",
    kind: "select",
    options: [
      { id: "3", label: "3 days" },
      { id: "5", label: "5 days" },
      { id: "7", label: "7 days" },
      { id: "14", label: "14 days" },
      { id: "30", label: "30 days" }
    ],
    run: (game, tools, val) => tools.skipDays(parseInt(val || "3", 10), true)
  },
  {
    tab: "Time",
    label: "Pass time: +1 hour",
    run: (game, tools) => tools.passHours(1)
  },
  {
    tab: "Time",
    label: "Pass time: +6 hours",
    run: (game, tools) => tools.passHours(6)
  },
  {
    tab: "Time",
    label: "Pass time: +24 hours",
    run: (game, tools) => tools.passHours(24)
  },
  {
    tab: "Time",
    label: "Pass time: +72 hours (cap)",
    run: (game, tools) => tools.passHours(72)
  },
  {
    tab: "Time",
    label: "Fake clock presets",
    kind: "select",
    value: () => (DEV_CLOCK.fixedMs != null ? "custom" : "real"),
    options: [
      { id: "real", label: "Real system clock" },
      { id: "noon", label: "12:00 PM Noon" },
      { id: "evening", label: "6:30 PM Evening (after winter sunset)" },
      { id: "winddown", label: "9:40 PM Wind-down (20m before 10pm)" },
      { id: "latenight", label: "11:15 PM Late night (past 10pm bed)" },
      { id: "simbang", label: "Dec 18, 8:00 PM (Simbang Gabi)" },
      { id: "festival", label: "May 14, 2:00 PM (Carabao Festival)" }
    ],
    run: (game, tools, pick) => {
      const base = new Date()
      if (pick === "real") {
        tools.setClock({ offsetMs: 0, fixedMs: null })
        if ((game.sleep?.awakeUntil || 0) > 0) {
          tools.applyDevPatch(g => ({ sleep: { ...g.sleep, awakeUntil: 0 } }))
        }
        return tools.status("Fake clock cleared — back to real time.")
      }
      if (pick === "noon") base.setHours(12, 0, 0, 0)
      else if (pick === "evening") base.setHours(18, 30, 0, 0)
      else if (pick === "winddown") base.setHours(21, 40, 0, 0)
      else if (pick === "latenight") base.setHours(23, 15, 0, 0)
      else if (pick === "simbang") { base.setMonth(11, 18); base.setHours(20, 0, 0, 0) }
      else if (pick === "festival") { base.setMonth(4, 14); base.setHours(14, 0, 0, 0) }
      tools.setClock({ offsetMs: 0, fixedMs: base.getTime() })
      return tools.status(`Fake clock set to ${base.toLocaleString()}.`)
    }
  },
  {
    tab: "Time",
    label: "Reset today's limits (pets, kicks, wishes, gifts)",
    run: (game, tools) => {
      const today = dayKey(getNow())
      tools.status("Today's daily limits, wishes & play-gift timer reset.")
      return {
        ...game,
        daily: { day: today, pets: 0, kicks: 0, shows: 0, pumps: 0, scrubHappy: 0, friendXp: 0, favFed: false, songDanced: false },
        counts: {},
        tasks: pickTasks(today),
        wishes: pickWishes(game),
        dailyClaimDay: "",
        playGifts: { day: today, seconds: 0, claimed: [], round: 1 },
        visitors: { ...(game.visitors || {}), day: today, today: 0, nextAt: Date.now() + 5000 },
        statsMeta: { ...(game.statsMeta || {}), remRewardsToday: 0, remRewardDay: today }
      }
    }
  }
)

// Event controls
DEV_ACTIONS.push(
  {
    tab: "Events",
    label: "Spawn yard visitor",
    kind: "select",
    options: VISITORS.map(v => ({ id: v.id, label: v.name })),
    run: (game, tools, id) => {
      tools.spawnVisitor(id || "egret")
      tools.status(`Spawned visitor: ${id || "egret"}.`)
    }
  },
  {
    tab: "Events",
    label: "Clear yard visitor",
    run: (game, tools) => {
      tools.spawnVisitor("clear")
      tools.status("Cleared yard visitor.")
    }
  },
  {
    tab: "Events",
    label: "Deliver mail crate",
    kind: "select",
    options: CRATES.map(c => ({ id: c.id, label: c.name })),
    run: (game, tools, crateId) => {
      const mail = game.mail || []
      if (mail.length >= 3) {
        tools.status("Mailbox full (3/3). Collect crates from the mailbox first!")
        return
      }
      const pick = crateId || "seed_crate"
      tools.status(`Delivered 1 ${pick} to the mailbox.`)
      return {
        ...game,
        mail: [...mail, { id: Date.now() + Math.random(), crateId: pick, from: "Dev Express Post" }]
      }
    }
  },
  {
    tab: "Events",
    label: "Weather & sky override",
    kind: "select",
    value: (game, tools) => tools.settings.skyMode || "auto",
    options: [
      { id: "auto", label: "Auto (real weather)" },
      { id: "day", label: "Sunny day" },
      { id: "hot", label: "Hot (101°F)" },
      { id: "cloudy", label: "Cloudy" },
      { id: "rain", label: "Rain" },
      { id: "night", label: "Night (sleeping)" }
    ],
    run: (game, tools, mode) => {
      tools.setSky(mode || "auto")
      tools.status(`Sky mode set to: ${mode || "auto"}.`)
    }
  },
  {
    tab: "Events",
    label: "Season override",
    kind: "select",
    value: () => DEV_CLOCK.seasonForce || "auto",
    options: [
      { id: "auto", label: "Auto (by clock date)" },
      { id: "pasko", label: "Force Pasko (December)" },
      { id: "simbang", label: "Force Simbang Gabi (Dec 16-24)" },
      { id: "festival", label: "Force Carabao Festival (May 14-15)" },
      { id: "none", label: "Force no season" }
    ],
    run: (game, tools, val) => {
      const clean = val === "auto" ? "" : val
      tools.setClock({ seasonForce: clean })
      tools.status(`Season override: ${clean || "auto"}.`)
    }
  },
  {
    tab: "Events",
    label: "Wake carabao now (10 min)",
    run: (game, tools) => {
      const today = dayKey(getNow())
      tools.status("Carabao woken up for 10 minutes.")
      return {
        ...game,
        sleep: { ...(game.sleep || {}), day: today, awakeUntil: Date.now() + 600000 }
      }
    }
  },
  {
    tab: "Events",
    label: "Reset tonight's wake count",
    run: (game, tools) => {
      const today = dayKey(getNow())
      tools.status("Night wake counter reset to 0.")
      return {
        ...game,
        sleep: { ...(game.sleep || {}), day: today, wakes: 0, bedCheckDone: false }
      }
    }
  },
  {
    tab: "Events",
    label: "Open Wake-up minigame",
    run: (game, tools) => {
      tools.openModal("wake")
      tools.status("Opened Wake-up minigame modal.")
    }
  },
  {
    tab: "Events",
    label: "Open Bedtime check-in",
    run: (game, tools) => {
      tools.openModal("bedtime")
      tools.status("Opened Bedtime check-in modal.")
    }
  },
  {
    tab: "Events",
    label: "Open Dream theater",
    kind: "select",
    options: [{ id: "random", label: "Random dream" }, ...DREAM_SCENES.map(d => ({ id: d.id, label: d.title }))],
    run: (game, tools, id) => {
      tools.openModal("dream", id === "random" ? "" : id)
      tools.status(`Opened Dream theater (${id || "random"}).`)
    }
  },
  {
    tab: "Events",
    label: "Trigger relationship event (Herd of 2)",
    kind: "select",
    options: [
      { id: "gift_help", label: "Gift advice (gift_help)" },
      { id: "mud_date", label: "Splash together (mud_date)" },
      { id: "radio_jam", label: "Dance break (radio_jam)" },
      { id: "silly_spat", label: "Silly spat (silly_spat)" },
      { id: "big_question", label: "100% Big milestone (big_question)" }
    ],
    run: (game, tools, kind) => {
      if (!game.herd || game.herd.length === 0) {
        tools.status("Add a 2nd carabao first (Carabao tab) to test relationship events!")
        return
      }
      const nextRel = {
        ...defaultRelationship(),
        ...(game.rel || {}),
        pendingEvent: kind,
        ...(kind === "big_question" ? { score: 100, milestoneChosen: false } : {})
      }
      tools.setPendingRelEvent(nextRel, true)
      tools.status(`Triggered relationship event: ${kind}.`)
    }
  },
  {
    tab: "Events",
    label: "Start / clear silly spat",
    run: (game, tools) => {
      if (!game.herd || game.herd.length === 0) return tools.status("Adopt a 2nd carabao first!")
      const activeSpat = (game.rel?.spatUntil || 0) > Date.now()
      tools.status(activeSpat ? "Cleared silly spat." : "Started 2h silly spat + pending event.")
      return {
        ...game,
        rel: {
          ...defaultRelationship(),
          ...(game.rel || {}),
          spatUntil: activeSpat ? 0 : Date.now() + 7200000,
          pendingEvent: activeSpat ? null : "silly_spat"
        }
      }
    }
  },
  {
    tab: "Events",
    label: "Re-open Morning Postcard",
    run: (game, tools) => {
      tools.showPostcard({
        first: false,
        streak: game.streak || 1,
        coins: 12,
        sleepBonus: 5,
        mango: false,
        mailCrate: "seed_crate",
        happyDay: true,
        day2HerdHint: (game.daysCared || 1) === 2 && (game.herd || []).length === 0,
        day3HerdUnlock: (game.daysCared || 1) >= 3 && (game.herd || []).length === 0,
        grewUp: "",
        needs: ["(Dev preview postcard — save unchanged)"]
      })
      tools.status("Opened Morning Postcard preview.")
    }
  },
  {
    tab: "Events",
    label: "Preview Grow-up / Heart toast (no save change)",
    kind: "select",
    options: [
      { id: "growup", label: "Preview stage-up postcard (Young kalabaw)" },
      { id: "heart", label: "Preview friendship heart banner" },
      { id: "stamp", label: "Preview Passport stamp toast" }
    ],
    run: (game, tools, pick) => {
      tools.previewMoment(pick || "growup")
      tools.status(`Previewed ${pick || "growup"} without altering save.`)
    }
  }
)

// Carabao controls
DEV_ACTIONS.push(
  {
    tab: "Carabao",
    label: "Hunger",
    kind: "slider",
    min: 0, max: 100, step: 5,
    value: g => Math.round(g.stats?.hunger || 0),
    run: (game, tools, v) => {
      tools.status(`Hunger set to ${v}.`)
      return { ...game, stats: { ...game.stats, hunger: Number(v) } }
    }
  },
  {
    tab: "Carabao",
    label: "Clean",
    kind: "slider",
    min: 0, max: 100, step: 5,
    value: g => Math.round(g.stats?.clean || 0),
    run: (game, tools, v) => {
      tools.status(`Clean set to ${v}.`)
      return { ...game, stats: { ...game.stats, clean: Number(v) } }
    }
  },
  {
    tab: "Carabao",
    label: "Cool",
    kind: "slider",
    min: 0, max: 100, step: 5,
    value: g => Math.round(g.stats?.cool || 0),
    run: (game, tools, v) => {
      tools.status(`Cool set to ${v}.`)
      return { ...game, stats: { ...game.stats, cool: Number(v) } }
    }
  },
  {
    tab: "Carabao",
    label: "Energy",
    kind: "slider",
    min: 0, max: 100, step: 5,
    value: g => Math.round(g.stats?.energy || 0),
    run: (game, tools, v) => {
      tools.status(`Energy set to ${v}.`)
      return { ...game, stats: { ...game.stats, energy: Number(v) } }
    }
  },
  {
    tab: "Carabao",
    label: "Happy",
    kind: "slider",
    min: 0, max: 100, step: 5,
    note: g => `Current happyCap: ${happyCap(g)}`,
    value: g => Math.round(g.stats?.happy || 0),
    run: (game, tools, v) => {
      tools.status(`Happy set to ${v} (happyCap is ${happyCap(game)}).`)
      return { ...game, stats: { ...game.stats, happy: Number(v) } }
    }
  },
  {
    tab: "Carabao",
    label: "Needs: All 100",
    run: (game, tools) => {
      tools.status("All needs set to 100.")
      return { ...game, stats: { hunger: 100, clean: 100, cool: 100, energy: 100, happy: 100 } }
    }
  },
  {
    tab: "Carabao",
    label: "Needs: All 10 (urgent)",
    run: (game, tools) => {
      tools.status("All needs dropped to 10.")
      return { ...game, stats: { hunger: 10, clean: 10, cool: 10, energy: 10, happy: 10 } }
    }
  },
  {
    tab: "Carabao",
    label: "Friendship XP (0-120 / 10 hearts)",
    kind: "slider",
    min: 0, max: MAX_HEARTS * HEART_XP, step: 6,
    note: g => `${getHearts(g)} / ${MAX_HEARTS} hearts`,
    value: g => g.friend?.xp || 0,
    run: (game, tools, v) => {
      const xp = Number(v)
      tools.status(`Friendship XP set to ${xp} (${Math.min(MAX_HEARTS, Math.floor(xp / HEART_XP))} hearts).`)
      return { ...game, friend: { ...(game.friend || {}), xp } }
    }
  },
  {
    tab: "Carabao",
    label: "Set growth stage / daysCared",
    kind: "select",
    value: g => String(g.daysCared < 3 ? 1 : (g.daysCared < 7 ? 3 : 7)),
    options: [
      { id: "1", label: "Day 1 - Calf" },
      { id: "2", label: "Day 2 - Calf (Day 3 tease)" },
      { id: "3", label: "Day 3 - Young (2nd carabao unlocked)" },
      { id: "7", label: "Day 7 - Grown kalabaw" }
    ],
    run: (game, tools, val) => {
      const d = parseInt(val || "1", 10)
      tools.status(`daysCared set to ${d} (${getStage(d).name}).`)
      return { ...game, daysCared: d }
    }
  },
  {
    tab: "Carabao",
    label: "Pronouns",
    kind: "select",
    value: g => g.pronoun || "he",
    options: [
      { id: "he", label: "he / him" },
      { id: "she", label: "she / her" },
      { id: "they", label: "they / them" }
    ],
    run: (game, tools, p) => {
      tools.status(`Active carabao pronouns changed to ${p}.`)
      return { ...game, pronoun: p }
    }
  },
  {
    tab: "Carabao",
    label: "Coat look",
    kind: "select",
    value: g => g.look?.coat || "classic",
    options: CARABAO_COATS.map(c => ({ id: c.id, label: c.name })),
    run: (game, tools, id) => {
      const info = getCoatInfo(id)
      tools.status(`Coat changed to ${info.name}.`)
      return { ...game, look: { coat: info.id, pitch: info.pitch } }
    }
  },
  {
    tab: "Carabao",
    label: "Herd bond score",
    kind: "select",
    value: g => String(g.rel?.score || 0),
    options: [
      { id: "0", label: "0 (Acquaintances)" },
      { id: "35", label: "35 (Friends)" },
      { id: "75", label: "75 (Besties)" },
      { id: "99", label: "99 (1 point from milestone)" },
      { id: "100", label: "100 (Big milestone!)" }
    ],
    run: (game, tools, v) => {
      if (!game.herd || game.herd.length === 0) return tools.status("Add a 2nd carabao first!")
      const score = parseInt(v || "0", 10)
      tools.status(`Herd bond set to ${score}/100.`)
      return { ...game, rel: { ...defaultRelationship(), ...(game.rel || {}), score, ...(score < 100 ? { milestoneChosen: false, sweethearts: false } : {}) } }
    }
  },
  {
    tab: "Carabao",
    label: "Add 2nd carabao immediately",
    run: (game, tools) => {
      if ((game.herd || []).length > 0) return tools.status("Already have 2 carabaos!")
      const firstCoat = game.look?.coat || "classic"
      const coat = getCoatInfo(firstCoat === "caramel" ? "albino" : "caramel")
      const mate = normalizeHerdMate({
        id: "c2",
        name: game.name === "Maria" ? "Taro" : "Maria",
        pronoun: "she",
        look: { coat: coat.id, pitch: coat.pitch },
        daysCared: 1
      }, 0)
      tools.status(`Added ${mate.name} (${coat.name}) to your herd right away!`)
      return { ...game, herd: [mate], rel: { ...defaultRelationship(), pendingEvent: "gift_help" } }
    }
  },
  {
    tab: "Carabao",
    label: "Swap active carabao",
    run: (game, tools) => {
      const mate = game.herd?.[0]
      if (!mate) return tools.status("No 2nd carabao in herd to swap.")
      tools.status(`Swapped active carabao to ${mate.name}.`)
      return swapActiveCarabao(game, mate.id)
    }
  },
  {
    tab: "Carabao",
    label: "Remove 2nd carabao",
    confirm: "Remove the 2nd carabao from the herd?",
    run: (game, tools) => {
      if (!game.herd?.length) return tools.status("No 2nd carabao to remove.")
      tools.status("Removed 2nd carabao and reset relationship state.")
      return { ...game, herd: [], rel: defaultRelationship() }
    }
  },
  {
    tab: "Carabao",
    label: "Unlock all outfits",
    run: (game, tools) => {
      tools.status(`Unlocked all ${OUTFITS.length} outfits!`)
      return { ...game, owned: OUTFITS.map(o => o.id) }
    }
  },
  {
    tab: "Carabao",
    label: "Take everything off (unequip all)",
    run: (game, tools) => {
      tools.status("Unequipped all worn outfit slots.")
      return { ...game, wearing: { head: null, neck: null, face: null, back: null } }
    }
  },
  {
    tab: "Carabao",
    label: "Learn all 4 tricks",
    run: (game, tools) => {
      const tricks = {}
      const today = dayKey(getNow())
      TRICKS.forEach(t => { tricks[t.id] = { practice: PRACTICE_DAYS, lastDay: today } })
      const stamps = (game.stamps || []).includes("trick_star") ? game.stamps : [...(game.stamps || []), "trick_star"]
      const minXp = Math.max(game.friend?.xp || 0, 8 * HEART_XP)
      tools.status("Unlocked all 4 tricks (+8 hearts so all can run)!")
      return { ...game, tricks, stamps, friend: { ...(game.friend || {}), xp: minXp } }
    }
  },
  {
    tab: "Carabao",
    label: "Reveal / hide secret favorites",
    run: (game, tools) => {
      const found = game.buddy?.found || []
      const allFound = found.length >= 3
      tools.status(allFound ? "Hid secret favorites again." : "Revealed favorite food, disliked food & favorite song!")
      return {
        ...game,
        buddy: { ...(game.buddy || rollBuddy()), found: allFound ? [] : ["favFood", "hateFood", "favTape"] }
      }
    }
  }
)

// Farm, upgrades, scenery, crates & stamps controls
DEV_ACTIONS.push(
  {
    tab: "Farm",
    label: "Coins: +100",
    run: (game, tools) => { tools.status("+100 coins."); return { ...game, coins: (game.coins || 0) + 100 } }
  },
  {
    tab: "Farm",
    label: "Coins: +1000",
    run: (game, tools) => { tools.status("+1000 coins."); return { ...game, coins: (game.coins || 0) + 1000 } }
  },
  {
    tab: "Farm",
    label: "Coins: Set to 0",
    run: (game, tools) => { tools.status("Coins set to 0."); return { ...game, coins: 0 } }
  },
  {
    tab: "Farm",
    label: "Inventory: +10 every food & seed",
    run: (game, tools) => {
      const inv = { ...(game.inventory || {}) }
      FOODS.forEach(f => { inv[f.id] = (inv[f.id] || 0) + 10 })
      CROPS.forEach(c => { inv[c.seedKey] = (inv[c.seedKey] || 0) + 10 })
      tools.status("Added +10 of every food and crop seed.")
      return { ...game, inventory: inv }
    }
  },
  {
    tab: "Farm",
    label: "Inventory: Empty bag",
    run: (game, tools) => {
      const inv = {}
      FOODS.forEach(f => { inv[f.id] = 0 })
      CROPS.forEach(c => { inv[c.seedKey] = 0 })
      inv.seeds = 0
      tools.status("Emptied food and seed inventory.")
      return { ...game, inventory: inv }
    }
  },
  {
    tab: "Farm",
    label: "Rice field: Unlock all 18 plots",
    run: (game, tools) => {
      tools.status("Unlocked all 18 rice plots (Farm Lv.3).")
      return { ...game, upgrades: { ...(game.upgrades || {}), farm: 3 } }
    }
  },
  {
    tab: "Farm",
    label: "Rice field: Make planted crops ripe",
    run: (game, tools) => {
      tools.status("Ripened all planted crops to 100%.")
      return { ...game, plots: (game.plots || []).map(pl => (pl.state === "planted" ? { ...pl, growth: 1 } : pl)) }
    }
  },
  {
    tab: "Farm",
    label: "Rice field: Water all plots",
    run: (game, tools) => {
      tools.status("Watered all unlocked plots.")
      return { ...game, plots: (game.plots || []).map(pl => ({ ...pl, watered: true })) }
    }
  },
  {
    tab: "Farm",
    label: "Rice field: Reset plots to raw",
    run: (game, tools) => {
      tools.status("Reset all 18 plots to raw ground.")
      return { ...game, plots: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map(makePlot) }
    }
  },
  {
    tab: "Farm",
    label: "Upgrades: Set all Level 1",
    run: (game, tools) => {
      tools.status("Reset pit, pump, kubo, yard & farm upgrades to Level 1.")
      return { ...game, upgrades: { pit: 1, pump: 1, kubo: 1, yard: 1, farm: 1 } }
    }
  },
  {
    tab: "Farm",
    label: "Upgrades: Max all levels",
    run: (game, tools) => {
      tools.status("Maxed all upgrades (pit 5, pump 4, kubo 4, yard 4, farm 3).")
      return { ...game, upgrades: { pit: 5, pump: 4, kubo: 4, yard: 4, farm: 3 } }
    }
  },
  {
    tab: "Farm",
    label: "Pit upgrade level",
    kind: "select",
    value: g => String(g.upgrades?.pit || 1),
    options: UPGRADES[0].levels.map(l => ({ id: String(l.level), label: `Lv.${l.level} ${l.name}` })),
    run: (game, tools, v) => {
      tools.status(`Mud pit set to Lv.${v}.`)
      return { ...game, upgrades: { ...(game.upgrades || {}), pit: Number(v) } }
    }
  },
  {
    tab: "Farm",
    label: "Pump upgrade level",
    kind: "select",
    value: g => String(g.upgrades?.pump || 1),
    options: UPGRADES[1].levels.map(l => ({ id: String(l.level), label: `Lv.${l.level} ${l.name}` })),
    run: (game, tools, v) => {
      tools.status(`Wash pump set to Lv.${v}.`)
      return { ...game, upgrades: { ...(game.upgrades || {}), pump: Number(v) } }
    }
  },
  {
    tab: "Farm",
    label: "Kubo upgrade level",
    kind: "select",
    value: g => String(g.upgrades?.kubo || 1),
    options: UPGRADES[2].levels.map(l => ({ id: String(l.level), label: `Lv.${l.level} ${l.name}` })),
    run: (game, tools, v) => {
      tools.status(`Bahay Kubo set to Lv.${v}.`)
      return { ...game, upgrades: { ...(game.upgrades || {}), kubo: Number(v) } }
    }
  },
  {
    tab: "Farm",
    label: "Pasture yard level",
    kind: "select",
    value: g => String(g.upgrades?.yard || 1),
    options: UPGRADES[3].levels.map(l => ({ id: String(l.level), label: `Lv.${l.level} ${l.name}` })),
    run: (game, tools, v) => {
      tools.status(`Pasture yard set to Lv.${v}.`)
      return { ...game, upgrades: { ...(game.upgrades || {}), yard: Number(v) } }
    }
  },
  {
    tab: "Farm",
    label: "Own every decor item",
    run: (game, tools) => {
      const owned = { ...(game.decor?.owned || {}) }
      DECOR.forEach(d => { owned[d.id] = Math.max(2, owned[d.id] || 0) })
      tools.status("Granted 2 of every yard decoration item.")
      return { ...game, decor: { ...(game.decor || {}), owned } }
    }
  },
  {
    tab: "Farm",
    label: "World scenery backdrop",
    kind: "select",
    value: g => g.scenery?.active || "ph",
    options: BACKDROPS.map(b => ({ id: b.id, label: `${b.place} (${b.name})` })),
    run: (game, tools, id) => {
      const owned = BACKDROPS.map(b => b.id)
      tools.status(`Unlocked all 6 continents & set scenery to ${id}.`)
      return { ...game, scenery: { ...(game.scenery || {}), owned, active: id } }
    }
  },
  {
    tab: "Farm",
    label: "Scenery style (Photo vs Pixel Grid)",
    kind: "select",
    value: g => g.scenery?.style || "photo",
    options: [
      { id: "photo", label: "Photo-pixel collage" },
      { id: "pixel", label: "Pure code-drawn Pixel Grid" }
    ],
    run: (game, tools, style) => {
      tools.status(`Scenery style switched to ${style}.`)
      return { ...game, scenery: { ...(game.scenery || { owned: ["ph"], active: "ph" }), style } }
    }
  },
  {
    tab: "Farm",
    label: "Playtime gifts: +5 min timer",
    run: (game, tools) => {
      const today = dayKey(getNow())
      const pg = game.playGifts?.day === today ? game.playGifts : { day: today, seconds: 0, claimed: [], round: 1 }
      const nextSec = Math.min(1680, (pg.seconds || 0) + 300)
      tools.status(`Play gift clock fast-forwarded to ${Math.floor(nextSec / 60)}m ${nextSec % 60}s.`)
      return { ...game, playGifts: { ...pg, seconds: nextSec } }
    }
  },
  {
    tab: "Farm",
    label: "Study: Finish focus timer in 2s",
    run: (game, tools) => {
      tools.finishStudyNow()
      tools.status("Set Study timer to finish in 2 seconds!")
    }
  },
  {
    tab: "Farm",
    label: "Reminders: Fire a test reminder now",
    run: (game, tools) => {
      tools.triggerReminderNow()
      tools.status("Scheduled a due test reminder (fires in ~2s).")
    }
  },
  {
    tab: "Farm",
    label: "Stamps: Grant all stamps",
    run: (game, tools) => {
      tools.status(`Granted all ${STAMPS.length} Passport stamps!`)
      return { ...game, stamps: STAMPS.map(s => s.id) }
    }
  },
  {
    tab: "Farm",
    label: "Stamps: Clear all stamps",
    run: (game, tools) => {
      tools.status("Cleared all Passport stamps.")
      return { ...game, stamps: [] }
    }
  }
)

// [AI ASSISTED BELOW] live save JSON filter + crate RNG simulator + DevWindow UI
function CrateSimWidget({ game, onRunKeep, onStatus }) {
  const [crateId, setCrateId] = React.useState("seed_crate")
  const [count, setCount] = React.useState(50)
  const [keep, setKeep] = React.useState(false)
  const [report, setReport] = React.useState("")

  function roll() {
    const crate = CRATES.find(c => c.id === crateId) || CRATES[0]
    let pity = { ...(game.pity || { rare: 0, legendary: 0 }) }
    const mult = getMultipliers(game)
    const luckActive = mult.luckActive
    const counts = { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 }
    let keptInv = { ...(game.inventory || {}) }
    let keptOwned = [...(game.owned || [])]
    let keptCrops = [...(game.collection?.crops || [])]
    let keptCoins = game.coins || 0

    for (let i = 0; i < count; i++) {
      const tier = rollCrateTier(crate.weights, mult.luck, pity, crate.minRarity)
      counts[tier] = (counts[tier] || 0) + 1
      const rank = (RARITIES[tier] || RARITIES.common).rank
      pity = {
        rare: rank >= 3 ? 0 : (pity.rare || 0) + 1,
        legendary: tier === "legendary" ? 0 : (pity.legendary || 0) + 1
      }
      if (keep) {
        if (crate.kind === "seeds" || crate.kind === "combo") {
          const nSeeds = crate.kind === "combo" ? 2 : (crate.dropsCount || 2)
          for (let s = 0; s < nSeeds; s++) {
            const sTier = s === 0 ? tier : rollCrateTier(crate.weights, mult.luck, null, crate.minRarity)
            const crop = rollSeedOfTier(sTier)
            const qty = (sTier === "legendary" || sTier === "epic") ? 1 : 2
            keptInv[crop.seedKey] = (keptInv[crop.seedKey] || 0) + qty
            if (!keptCrops.includes(crop.id)) keptCrops.push(crop.id)
          }
        }
        if (crate.kind === "outfits" || crate.kind === "combo") {
          const outfit = rollOutfitOfTier(tier)
          if (keptOwned.includes(outfit.id)) {
            const refundMap = { common: 12, uncommon: 20, rare: 35, epic: 55, legendary: 75 }
            keptCoins += refundMap[outfit.rarity] || 20
          } else {
            keptOwned.push(outfit.id)
          }
        }
        if (crate.kind === "combo") {
          keptCoins += 15 + Math.floor(Math.random() * 16)
        }
      }
    }
    const line = `Rolled ${count}x ${crate.name} (luck=${mult.luck.toFixed(2)}x, keep=${keep}): ` +
      `C:${counts.common} U:${counts.uncommon} R:${counts.rare} E:${counts.epic} L:${counts.legendary}`
    setReport(line)
    onStatus(line)
    if (keep) {
      onRunKeep(g => ({
        ...g,
        coins: keptCoins,
        inventory: keptInv,
        owned: keptOwned,
        pity,
        collection: { ...(g.collection || {}), crops: keptCrops }
      }))
    }
  }

  return (
    <div className="dev-box">
      <p className="dev-box-title">Crate RNG simulator</p>
      <div className="dev-row">
        <select className="adopt-select" value={crateId} onChange={e => setCrateId(e.target.value)} aria-label="Crate type">
          {CRATES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="adopt-select" value={count} onChange={e => setCount(Number(e.target.value))} aria-label="Roll count">
          {[10, 25, 50, 100].map(n => <option key={n} value={n}>{n} rolls</option>)}
        </select>
      </div>
      <label className="bedtime-confirm">
        <input type="checkbox" checked={keep} onChange={e => setKeep(e.target.checked)} />
        <span>Keep rolled items (modifies save; unchecked = read-only test)</span>
      </label>
      <div className="dev-row">
        <button type="button" className="btn btn-small btn-yellow" onClick={roll}>Run crate test</button>
      </div>
      {report && <p className="dev-sim-out">{report}</p>}
    </div>
  )
}

function DevWindow({ tools, onClose }) {
  const { game, weather, mood } = tools
  const [tab, setTab] = React.useState("Time")
  const [statusLine, setStatusLine] = React.useState("Dev mode active. First edit auto-backs up your real save.")
  const [confirmAction, setConfirmAction] = React.useState(null)
  const [jsonFilter, setJsonFilter] = React.useState("")
  const [liveTick, setLiveTick] = React.useState(0)
  const [exportText, setExportText] = React.useState("")
  const [importText, setImportText] = React.useState("")
  const [importMsg, setImportMsg] = React.useState("")
  const [clockInput, setClockInput] = React.useState(() => {
    const d = getNow()
    const pad = n => String(n).padStart(2, "0")
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  })
  const [selectVals, setSelectVals] = React.useState({})

  React.useEffect(() => {
    if (tab !== "Inspect") return
    const timer = setInterval(() => setLiveTick(t => t + 1), 1000)
    return () => clearInterval(timer)
  }, [tab])

  const customTabs = []
  DEV_ACTIONS.forEach(a => {
    if (!DEV_TABS.includes(a.tab) && !customTabs.includes(a.tab)) customTabs.push(a.tab)
  })
  const allTabs = [...DEV_TABS, ...customTabs]
  if (!allTabs.includes("More")) allTabs.push("More")

  const actionTools = {
    ...tools,
    status: msg => setStatusLine(msg)
  }

  function invokeAction(act, arg) {
    if (act.confirm) {
      setConfirmAction({
        text: act.confirm,
        go: () => {
          setConfirmAction(null)
          runUnlocked(act, arg)
        }
      })
      return
    }
    runUnlocked(act, arg)
  }

  function runUnlocked(act, arg) {
    const res = act.run(game, actionTools, arg)
    if (res && typeof res === "object") {
      tools.applyDevPatch(() => res)
    } else if (typeof res === "string") {
      setStatusLine(res)
    }
  }

  const backupInfo = getBackupInfo()
  const itemsInTab = DEV_ACTIONS.filter(a => a.tab === tab)

  // Inspect computations
  const nowObj = getNow()
  const mults = getMultipliers(game)
  const season = getSeason(nowObj)
  const minsBed = minutesUntilBedtime(game)
  const nextMailSec = Math.max(0, Math.round(((game.statsMeta?.nextMailAt || Date.now()) - Date.now()) / 1000))
  const sizes = listStorageSizes()

  let filteredJson = ""
  if (tab === "Inspect") {
    const q = jsonFilter.trim().toLowerCase()
    if (!q) {
      filteredJson = JSON.stringify(game, null, 2)
    } else {
      const picked = {}
      Object.keys(game).forEach(k => {
        const val = game[k]
        const str = JSON.stringify(val) || ""
        if (k.toLowerCase().includes(q) || str.toLowerCase().includes(q)) picked[k] = val
      })
      filteredJson = JSON.stringify(picked, null, 2)
    }
  }

  return (
    <Window id="dev" title="Developer menu" icon="images/icons/check.png" onClose={onClose} className="panel dev-modal">
      <div className="dev-head-bar">
        <span className="dev-badge-pill">{game.devTouched ? "dev save" : "clean save"}</span>
        <button type="button" className="btn btn-small" onClick={() => tools.turnOffDev()}>Turn off dev mode</button>
      </div>

      <div className="win-tabs dev-tabs" role="tablist" aria-label="Developer sections">
        {allTabs.map(t => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            className={tab === t ? "win-tab is-active" : "win-tab"}
            onClick={() => { setTab(t); playSfx("click") }}
          >
            {t}
          </button>
        ))}
      </div>

      <p className="dev-status" aria-live="polite">{statusLine}</p>

      {confirmAction && (
        <div className="dev-confirm">
          <p><strong>Confirm:</strong> {confirmAction.text}</p>
          <div className="dev-row">
            <button type="button" className="btn btn-small" onClick={() => setConfirmAction(null)}>Cancel</button>
            <button type="button" className="btn btn-small btn-danger" onClick={confirmAction.go}>Yes, run</button>
          </div>
        </div>
      )}

      <div className="tab-page dev-body">
        {itemsInTab.map((act, idx) => {
          const val = act.value ? act.value(game, actionTools) : ""
          const curSelect = selectVals[`${act.tab}-${idx}`] !== undefined
            ? selectVals[`${act.tab}-${idx}`]
            : (val || (act.options && act.options[0]?.id) || "")
          return (
            <div key={`${act.label}-${idx}`} className="dev-control">
              <div className="dev-control-head">
                <span className="dev-control-label">{act.label}</span>
                {act.note && <span className="dev-control-note">{act.note(game)}</span>}
              </div>
              {act.kind === "slider" ? (
                <div className="dev-slider-row">
                  <input
                    type="range"
                    min={act.min}
                    max={act.max}
                    step={act.step || 1}
                    value={Number(val) || 0}
                    onChange={e => invokeAction(act, e.target.value)}
                  />
                  <strong>{val}</strong>
                </div>
              ) : act.kind === "select" ? (
                <div className="dev-row">
                  <select
                    className="adopt-select"
                    value={curSelect}
                    onChange={e => setSelectVals(s => ({ ...s, [`${act.tab}-${idx}`]: e.target.value }))}
                  >
                    {(act.options || []).map(opt => (
                      <option key={opt.id} value={opt.id}>{opt.label}</option>
                    ))}
                  </select>
                  <button type="button" className="btn btn-small btn-yellow" onClick={() => invokeAction(act, curSelect)}>Apply</button>
                </div>
              ) : (
                <button type="button" className="btn btn-small" onClick={() => invokeAction(act)}>{act.label}</button>
              )}
            </div>
          )
        })}

        {tab === "Time" && (
          <div className="dev-box">
            <p className="dev-box-title">Custom fake date &amp; time</p>
            <div className="dev-row">
              <input type="datetime-local" className="adopt-select" value={clockInput} onChange={e => setClockInput(e.target.value)} />
              <button
                type="button"
                className="btn btn-small btn-yellow"
                onClick={() => {
                  const ts = Date.parse(clockInput)
                  if (isNaN(ts)) return setStatusLine("Invalid date/time.")
                  tools.setClock({ offsetMs: 0, fixedMs: ts })
                  setStatusLine(`Fake clock set to ${new Date(ts).toLocaleString()}.`)
                }}
              >
                Set clock
              </button>
            </div>
          </div>
        )}

        {tab === "Farm" && (
          <CrateSimWidget game={game} onRunKeep={tools.applyDevPatch} onStatus={setStatusLine} />
        )}

        {tab === "Save" && (
          <div className="dev-save-panel">
            <div className="dev-box">
              <p className="dev-box-title">Save safety backup</p>
              <p className="dev-control-note">
                {backupInfo ? `Backup saved: ${new Date(backupInfo.at).toLocaleString()} (${Object.keys(backupInfo.keys || {}).length} keys)` : "No dev backup saved yet."}
              </p>
              <div className="dev-row">
                <button type="button" className="btn btn-small btn-yellow" onClick={() => { writeDevBackup(); setStatusLine("Saved backup of all kalabaw* keys to kalabawDevBackup.") }}>
                  Back up save
                </button>
                <button
                  type="button"
                  className="btn btn-small"
                  disabled={!backupInfo}
                  onClick={() => setConfirmAction({
                    text: "Restore kalabawDevBackup over the current save and reload?",
                    go: () => restoreDevBackupAndReload()
                  })}
                >
                  Restore backup
                </button>
                <button
                  type="button"
                  className="btn btn-small btn-danger"
                  onClick={() => setConfirmAction({
                    text: "Back up first, then wipe to a brand-new game?",
                    go: () => wipeForFreshGameAndReload()
                  })}
                >
                  Fresh game
                </button>
              </div>
            </div>

            <div className="dev-box">
              <p className="dev-box-title">Export save JSON</p>
              <div className="dev-row">
                <button type="button" className="btn btn-small" onClick={() => { setExportText(JSON.stringify(game, null, 2)); setStatusLine("Generated JSON export.") }}>
                  Load JSON
                </button>
                {exportText && navigator.clipboard && (
                  <button type="button" className="btn btn-small" onClick={() => { navigator.clipboard.writeText(exportText); setStatusLine("Copied JSON to clipboard.") }}>
                    Copy
                  </button>
                )}
              </div>
              {exportText && <textarea className="dev-textarea" rows="5" readOnly value={exportText} />}
            </div>

            <div className="dev-box">
              <p className="dev-box-title">Import save JSON (runs normalizeGame)</p>
              <textarea
                className="dev-textarea"
                rows="4"
                value={importText}
                onChange={e => { setImportText(e.target.value); setImportMsg("") }}
                placeholder="Paste kalabawGame JSON here..."
              />
              {importMsg && <p className="error-msg">{importMsg}</p>}
              <button
                type="button"
                className="btn btn-small btn-yellow"
                onClick={() => {
                  try {
                    const parsed = JSON.parse(importText)
                    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Must be a JSON object")
                    const clean = normalizeGame(parsed)
                    tools.applyDevPatch(() => clean)
                    setStatusLine("Imported JSON cleanly through normalizeGame!")
                    setImportMsg("")
                  } catch (err) {
                    setImportMsg(`Invalid JSON: ${err.message}`)
                  }
                }}
              >
                Import &amp; apply
              </button>
            </div>
          </div>
        )}

        {tab === "Inspect" && (
          <div className="dev-inspect" data-tick={liveTick}>
            <div className="dev-box">
              <p className="dev-box-title">Visual &amp; timing debuggers</p>
              <div className="dev-row">
                <label className="bedtime-confirm">
                  <input
                    type="checkbox"
                    checked={!!DEV_CLOCK.hitboxes}
                    onChange={e => { tools.setClock({ hitboxes: e.target.checked }); setStatusLine(`Hitboxes ${e.target.checked ? "shown" : "hidden"}.`) }}
                  />
                  <span>Show hitboxes (outlines hotspots, plots &amp; carabao)</span>
                </label>
              </div>
              <div className="dev-row">
                <span>Anim speed:</span>
                {[0.25, 1, 3].map(sp => (
                  <button
                    key={sp}
                    type="button"
                    className={`btn btn-small ${DEV_CLOCK.animSpeed === sp ? "btn-yellow" : ""}`}
                    onClick={() => { tools.setClock({ animSpeed: sp }); setStatusLine(`Animation speed set to ${sp}x.`) }}
                  >
                    {sp}x
                  </button>
                ))}
              </div>
            </div>

            <div className="dev-box">
              <p className="dev-box-title">Computed state (getNow: {nowObj.toLocaleString()})</p>
              <ul className="dev-kv">
                <li><strong>Mood / Stage:</strong> {mood.label} ({mood.key}) &bull; {getStage(game.daysCared).name} (day {game.daysCared})</li>
                <li><strong>Happy cap:</strong> {happyCap(game)} (now: {Math.round(game.stats.happy)})</li>
                <li><strong>Multipliers:</strong> coins {mults.coins.toFixed(2)}x (2x: {String(mults.coinsActive)}), crops {mults.growth.toFixed(2)}x, luck {mults.luck.toFixed(2)}x</li>
                <li><strong>Sleep checks:</strong> isNightTime={String(isNightTime(weather, game))}, sleeping={String(isCarabaoSleeping(game, weather))}, minToBed={minsBed === null ? "sunset" : minsBed}</li>
                <li><strong>Season:</strong> pasko={String(season.pasko)}, simbang={String(season.simbang)}, festival={String(season.festival)}</li>
                <li><strong>Plots / Mail:</strong> {getPlotCount(game)} unlocked &bull; next mail in {nextMailSec}s</li>
              </ul>
            </div>

            <div className="dev-box">
              <p className="dev-box-title">localStorage sizes</p>
              <ul className="dev-kv">
                {sizes.map(s => <li key={s.key}><strong>{s.key}:</strong> {s.chars} chars</li>)}
              </ul>
            </div>

            <div className="dev-box">
              <p className="dev-box-title">Live save JSON</p>
              <input
                className="adopt-select"
                value={jsonFilter}
                onChange={e => setJsonFilter(e.target.value)}
                placeholder="Filter keys/values (e.g. rel, herd, sleep)..."
              />
              <pre className="dev-json">{filteredJson}</pre>
            </div>
          </div>
        )}

        {tab === "More" && itemsInTab.length === 0 && (
          <p className="dev-control-note">
            No extra registry items yet. Other files or AIs can add controls cleanly via <code>DEV_ACTIONS.push(&#123; tab: &quot;More&quot;, label: &quot;...&quot;, run: (game, tools) =&gt; ... &#125;)</code>.
          </p>
        )}
      </div>
    </Window>
  )
}

function DevLayer({ devEnabled, devOpen, onToggleDev, onOpenDev, tools }) {
  React.useEffect(() => {
    if (!devEnabled) return
    function onKey(event) {
      if (event.target && event.target.closest && event.target.closest("input, textarea, select")) return
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "d") {
        event.preventDefault()
        onToggleDev()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [devEnabled, onToggleDev])

  if (!devEnabled) return null

  return (
    <>
      <button
        type="button"
        className="dev-corner-tag"
        onClick={onOpenDev}
        title="Developer mode active — click to open Dev menu"
      >
        dev mode{tools.game?.devTouched ? " • dev save" : ""}
      </button>
      {devOpen && <DevWindow tools={tools} onClose={() => onToggleDev(false)} />}
    </>
  )
}
// [END AI ASSISTED]
