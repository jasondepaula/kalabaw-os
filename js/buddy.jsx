// buddy.jsx = who your carabao is. personality traits, hidden favorites, daily wishes,
// friendship hearts, and the limits that stop happy from going to 100 forever.
// loads right after data.jsx (it uses FOODS, TAPES, clamp, dayKey...)

// ---------- personality ----------

// every carabao gets 2 of these when you adopt them
const TRAITS = [
  { id: "foodie", name: "Foodie", note: "Food makes {them} extra happy.", icon: "images/icons/grass.png",
    lines: ["is it snack time? it feels like snack time", "i dreamed about kangkong again", "*sniffs the food bag*"] },
  { id: "mud_lover", name: "Mud lover", note: "Extra happy after a mud bath.", icon: "images/icons/drop.png",
    lines: ["the mud pit is looking at me", "mud is just a hug from the ground", "i could wallow all day"] },
  { id: "sleepyhead", name: "Sleepyhead", note: "Gets energy back faster.", icon: "images/icons/moon.png",
    lines: ["*yawn*", "is it nap time yet", "i'm awake. mostly."] },
  { id: "playful", name: "Playful", note: "Loves the ball. More kicks count each day.", icon: "images/icons/heart.png",
    lines: ["kick the ball!! kick it!!", "betcha can't catch me", "*zoomies*"] },
  { id: "neat_freak", name: "Neat freak", note: "Loves scrubs and the pump.", icon: "images/game/tool-brush.png",
    lines: ["is that a speck of mud on me?", "a clean kalabaw is a happy kalabaw", "scrub scrub scrub"] },
  { id: "dramatic", name: "Dramatic", note: "Big feelings about everything.", icon: "images/icons/bubble.png",
    lines: ["this is the BEST day of my LIFE", "a leaf fell on me. i'll never recover.", "*gasps at a butterfly*"] }
]

// hints for daily wishes, so you can guess their favorite food
const FOOD_HINTS = {
  grass: "something fresh and green from the ground",
  straw: "something dry and crunchy from the rice field",
  kangkong: "something leafy that grows in water",
  banana: "something sweet and yellow"
}

function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)]
}

// [AI ASSISTED BELOW] shuffling with sort(() => Math.random() - 0.5) to pick random traits
// rolls a brand new personality (traits + secret favorites)
function rollBuddy() {
  const traits = [...TRAITS].sort(() => Math.random() - 0.5).slice(0, 2).map(t => t.id)
  const foods = ["grass", "straw", "kangkong", "banana"].sort(() => Math.random() - 0.5)
  return {
    traits: traits,
    favFood: foods[0],
    hateFood: foods[1],
    favTape: 1 + Math.floor(Math.random() * 4),
    found: []        // which secrets you've found: "favFood", "hateFood", "favTape"
  }
}
// [END AI ASSISTED]

function hasTrait(game, id) {
  return (game.buddy?.traits || []).includes(id)
}

// ---------- daily counters (pets, kicks, friendship points...) ----------

// dev menu: see DEV_ACTIONS entries in dev.jsx
function getDaily(game) {
  const today = dayKey(getNow())
  const d = game.daily || {}
  if (d.day !== today) return { day: today, pets: 0, kicks: 0, shows: 0, pumps: 0, scrubHappy: 0, friendXp: 0, favFed: false, songDanced: false }
  return d
}

// ---------- happiness limits ----------

// happy can't go higher than how well they're cared for, plus 30 (and cozy decor helps)
function happyCap(game) {
  const s = game.stats
  const care = (s.hunger + s.clean + s.cool) / 3
  const rel = game?.herd?.length ? getRelInfo(game).id : ""
  const pairBonus = rel === "sweethearts" ? 6 : (rel === "besties" ? 4 : 0)
  return Math.min(100, Math.round(care + 30 + cozyBonus(game) + pairBonus))
}

// adds happy without going over the cap (but never takes away happy they already have)
function addHappy(game, amount) {
  const now = game.stats.happy
  if (amount <= 0) return clamp(now + amount)
  const cap = Math.max(now, happyCap(game))
  return Math.min(cap, now + amount)
}

// which need is holding happy back the most (for the "i love pets, but..." lines)
function lowestNeed(game) {
  const s = game.stats
  const list = [
    { key: "hunger", value: s.hunger, line: "my tummy is rumbling..." },
    { key: "clean", value: s.clean, line: "i'm kinda crusty..." },
    { key: "cool", value: s.cool, line: "i'm so hot..." }
  ]
  list.sort((a, b) => a.value - b.value)
  return list[0]
}

// pets wear off: first 8 a day count fully, the next 8 give +1, then nothing
function petAmount(game) {
  const pets = getDaily(game).pets
  const full = game.wearing?.neck === "lei" ? 4 : 3
  if (pets < 8) return full
  if (pets < 16) return 1
  return 0
}

// same idea for the ball. playful carabaos get more kicks
function kickAmount(game) {
  const kicks = getDaily(game).kicks
  const fullKicks = hasTrait(game, "playful") ? 10 : 6
  const full = hasTrait(game, "playful") ? 7 : 5
  if (kicks < fullKicks) return full
  if (kicks < fullKicks * 2) return 1
  return 0
}

// ---------- friendship hearts ----------

const HEART_XP = 12          // friendship points per heart
const MAX_HEARTS = 10
const DAILY_FRIEND_XP = 12   // most points you can earn in one day (no grinding!)

// what you get when you reach a heart level
const HEART_REWARDS = [
  { hearts: 1, text: "First heart! {They} {trust} you now.", coins: 12 },
  { hearts: 2, text: "Unlocks the Kneel trick.", coins: 0 },
  { hearts: 3, text: "+1 Seed crate", crateId: "seed_crate" },
  { hearts: 4, text: "Unlocks the Spin trick.", coins: 20 },
  { hearts: 5, text: "+1 Hat crate", crateId: "hat_crate" },
  { hearts: 6, text: "Unlocks the Hop trick.", coins: 30 },
  { hearts: 7, text: "+80 coins", coins: 80 },
  { hearts: 8, text: "Unlocks the Sing trick.", coins: 40 },
  { hearts: 9, text: "+1 Balikbayan box", crateId: "balikbayan_crate" },
  { hearts: 10, text: "Best friends forever! +150 coins", coins: 150 }
]

function heartRewardText(reward, game) {
  if (!reward) return ""
  const p = pronounsFor(game)
  return reward.text
    .replace("{They}", p.they[0].toUpperCase() + p.they.slice(1))
    .replace("{trust}", p.they === "they" ? "trust" : "trusts")
}

function getHearts(game) {
  return Math.min(MAX_HEARTS, Math.floor((game.friend?.xp || 0) / HEART_XP))
}

// ---------- tomodachi-style herd relationship (for a pair of carabaos) ----------

const REL_TIERS = [
  { id: "acquaintances", min: 0, label: "Acquaintances", note: "Getting to know each other." },
  { id: "friends", min: 25, label: "Friends", note: "Happy to graze and splash side by side!" },
  { id: "besties", min: 65, label: "Besties", note: "Inseparable yard buddies! (+4 happy bonus when hanging out)" },
  { id: "sweethearts", min: 100, label: "Sweethearts", note: "Little pixel hearts everywhere!! (+6 happy bonus together)" }
]

function getRelInfo(game) {
  const rel = game?.rel || defaultRelationship()
  const score = Math.max(0, Math.min(100, rel.score || 0))
  if (rel.sweethearts) return { ...REL_TIERS[3], score }
  if (score >= 65) return { ...REL_TIERS[2], score }
  if (score >= 25) return { ...REL_TIERS[1], score }
  return { ...REL_TIERS[0], score }
}

function getPairCompat(aBuddy, bBuddy) {
  if (!aBuddy || !bBuddy) return { mult: 1, reason: "Curious new roommates!" }
  const reasons = []
  let mult = 1
  if (aBuddy.favFood && aBuddy.favFood === bBuddy.favFood) {
    const f = FOODS.find(x => x.id === aBuddy.favFood)
    reasons.push(`Both adore ${f ? f.name.toLowerCase() : aBuddy.favFood}`)
    mult += 0.25
  }
  if (aBuddy.favTape && aBuddy.favTape === bBuddy.favTape) {
    const t = TAPES.find(x => x.id === aBuddy.favTape)
    reasons.push(`Same favorite radio tape (${t ? t.title : "tune"})`)
    mult += 0.25
  }
  const sharedTrait = (aBuddy.traits || []).find(t => (bBuddy.traits || []).includes(t))
  if (sharedTrait) {
    const info = TRAITS.find(x => x.id === sharedTrait)
    if (info) reasons.push(`Same personality trait (${info.name.toLowerCase()})`)
    mult += 0.15
  }
  if (reasons.length === 0) reasons.push("Opposites attract in the pasture")
  return { mult: Math.min(1.5, mult), reason: reasons.join(" • ") }
}

function patchRelationship(game, rawDelta) {
  if (!game?.herd || game.herd.length === 0) return {}
  const today = dayKey(getNow())
  const mate = game.herd[0]
  const cur = { ...defaultRelationship(), ...(game.rel || {}) }
  const resetDay = cur.bonusDay !== today
  const bondCountDay = resetDay ? 0 : (cur.bondCountDay || 0)
  // enforce soft daily cap on passive bonding bumps (direct event choices bypass this)
  if (bondCountDay >= 4) return {}
  const compat = getPairCompat(game.buddy, mate.buddy)
  const add = Math.max(1, Math.round(rawDelta * compat.mult))
  const nextScore = Math.min(100, (cur.score || 0) + add)
  return {
    rel: {
      ...cur,
      score: nextScore,
      bonusDay: today,
      bondCountDay: bondCountDay + 1
    }
  }
}

// returns the part of the save that changes when you earn friendship points.
// use it inside updateGame: updateGame(g => friendPatch(g, 3))
function friendPatch(game, amount, ignoreCap) {
  const daily = getDaily(game)
  const room = ignoreCap ? amount : Math.max(0, DAILY_FRIEND_XP - daily.friendXp)
  const add = Math.min(amount, room)
  const xp = Math.min(MAX_HEARTS * HEART_XP, (game.friend?.xp || 0) + add)
  return {
    friend: { ...game.friend, xp: xp },
    daily: { ...daily, friendXp: daily.friendXp + (ignoreCap ? 0 : add) }
  }
}

// ---------- daily wishes ----------

// each wish listens for one event (the same ones daily tasks use) and maybe a specific thing
const WISH_POOL = [
  { id: "fav_food", event: "feed", goal: 1 },
  { id: "food", event: "feed", goal: 1 },
  { id: "mud", event: "mud", goal: 1, text: "mud bath pls. i NEED it." },
  { id: "rinse", event: "rinse", goal: 1, text: "can u pump some cold water on me?" },
  { id: "ball", event: "ball", goal: 3, text: "play ball with me 3 times!!" },
  { id: "scrub", event: "scrub", goal: 1, text: "scrub me till i sparkle" },
  { id: "song", event: "song", goal: 1, text: "i wanna hear a song on the radio" },
  { id: "fav_song", event: "song", goal: 1, text: "play my favorite song! (guess which one)" },
  { id: "dress", event: "dress", goal: 1, text: "dress me up in something cute" },
  { id: "harvest", event: "harvest", goal: 1, text: "let's harvest something on the farm" },
  { id: "talk", event: "talk", goal: 1, text: "talk to me about ur day" },
  { id: "visitor", event: "visitor", goal: 1, text: "i hope a friend visits today" },
  { id: "trick", event: "trick", goal: 1, text: "let's practice a trick together", hearts: 2 }
]

// the words a wish shows (some depend on their secret favorites)
function wishText(wish, game) {
  const info = WISH_POOL.find(w => w.id === wish.id)
  if (wish.id === "fav_food") {
    if ((game.buddy?.found || []).includes("favFood")) {
      const food = FOODS.find(f => f.id === game.buddy.favFood)
      return `i want my favorite!! ${food.name.toLowerCase()}!!`
    }
    return `i'm craving ${FOOD_HINTS[game.buddy?.favFood] || "a snack"}...`
  }
  if (wish.id === "food") {
    const food = FOODS.find(f => f.id === wish.arg)
    return `can i have some ${food ? food.name.toLowerCase() : "food"}?`
  }
  if (wish.id === "fav_song" && (game.buddy?.found || []).includes("favTape")) {
    const tape = TAPES.find(t => t.id === game.buddy.favTape)
    return `play "${tape.title.toLowerCase()}" pls!! it's my song`
  }
  return info ? info.text : "..."
}

// [AI ASSISTED BELOW] shuffle + sort with a compare function to put trait wishes first
// picks today's wishes. traits make some wishes more likely
function pickWishes(game) {
  const today = dayKey(getNow())
  const count = getStage(game.daysCared).age === "grown" ? 3 : 2
  const hearts = getHearts(game)
  let pool = WISH_POOL.filter(w => !w.hearts || hearts >= w.hearts)
  // traits push their favorite things to the front of the line
  const boosts = { foodie: "fav_food", mud_lover: "mud", playful: "ball", neat_freak: "scrub", sleepyhead: "song", dramatic: "talk" }
  const front = (game.buddy?.traits || []).map(t => boosts[t])
  pool = pool.sort(() => Math.random() - 0.5)
  pool.sort((a, b) => (front.includes(b.id) ? 1 : 0) - (front.includes(a.id) ? 1 : 0))

  const picked = []
  for (const w of pool) {
    if (picked.length >= count) break
    // only one food wish and one song wish a day
    if (w.event === "feed" && picked.some(p => p.event === "feed")) continue
    if (w.event === "song" && picked.some(p => p.event === "song")) continue
    // a front-of-line wish only wins half the time, so days don't all look the same
    if (front.includes(w.id) && Math.random() < 0.5) continue
    let arg = ""
    if (w.id === "food") {
      const ok = FOODS.filter(f => f.id !== game.buddy?.hateFood && f.id !== "mango" && !f.seasonal)
      arg = randomItem(ok).id
    }
    if (w.id === "fav_food") arg = game.buddy?.favFood || "grass"
    if (w.id === "fav_song") arg = game.buddy?.favTape || 1
    picked.push({ id: w.id, event: w.event, arg: arg, goal: w.goal, have: 0, done: false })
  }
  return { day: today, list: picked, bonus: false }
}
// [END AI ASSISTED]

// checks an event (like "feed" with "kangkong") against today's wishes.
// returns the new wishes + how many just came true
function progressWishes(wishes, event, arg, amount) {
  if (!wishes || !wishes.list) return { wishes: wishes, finished: [] }
  const finished = []
  const list = wishes.list.map(w => {
    if (w.done || w.event !== event) return w
    if (w.arg && String(w.arg) !== String(arg)) return w
    const have = w.have + (amount || 1)
    if (have >= w.goal) {
      finished.push(w)
      return { ...w, have: w.goal, done: true }
    }
    return { ...w, have: have }
  })
  return { wishes: { ...wishes, list: list }, finished: finished }
}

// ---------- yard visitors ----------

// someone stops by every few minutes while you play (up to 6 a day). tap them to say hi!
// where: "back" = rides on the carabao, "pit" = sits in the mud, "walk" = walks across,
// "fly" = flutters around, "ground" = something buried in the grass
const VISITORS = [
  { id: "egret", name: "Cattle egret", img: "images/game/pixel-visitor-egret.png", w: 16, h: 15, where: "back", coins: 6,
    line: "a bird is riding on me!! it tickles", diary: "an egret rode on my back today. it ate all my bugs. thank u bird.",
    note: "Real egrets ride carabaos and eat the bugs off them." },
  { id: "frog", name: "Mud frog", img: "images/game/pixel-visitor-frog.png", w: 12, h: 9, where: "pit", coins: 5,
    line: "there's a frog in my mud!! hi frog", diary: "a frog moved into my mud pit. we're roommates now.",
    note: "Shows up in the mud pit." },
  { id: "hen", name: "Neighbor's hen", img: "images/game/pixel-visitor-hen.png", w: 17, h: 16, where: "walk", coins: 6,
    line: "bawk? (i don't speak chicken)", diary: "the neighbor's hen walked through the yard like she owns it.",
    note: "Walks right through the yard." },
  { id: "butterfly", name: "Butterfly", img: "images/game/pixel-visitor-butterfly.png", w: 14, h: 10, where: "fly", coins: 4,
    line: "*gasp* a butterfly!! so pretty", diary: "a butterfly landed on my nose!! i didn't move for 10 minutes.",
    note: "Flutters around on nice days." },
  { id: "dig", name: "Buried treasure", img: "images/icons/coin.png", w: 8, h: 8, where: "ground", coins: 0,
    line: "i dug something up!!", diary: "i dug up treasure in the yard. i'm basically a pirate now.",
    note: "Something shiny in the grass. Coins or seeds!" }
]

const MAX_VISITORS = 6

// time until the next visitor (3 to 5 minutes)
function nextVisitorGap() {
  return (180 + Math.random() * 120) * 1000
}

// cute lines for the morning postcard ("while you were gone...")
const AWAY_LINES = {
  foodie: ["{name} sniffed the food bag 14 times.", "{name} tried to eat a flower. it was not food."],
  mud_lover: ["{name} stared at the mud pit for a long time.", "{name} rolled in a puddle when no one was looking."],
  sleepyhead: ["{name} took 3 naps. maybe 4.", "{name} fell asleep standing up."],
  playful: ["{name} chased the rattan ball all over the yard.", "{name} did zoomies around the kubo."],
  neat_freak: ["{name} tried to wash off a tiny speck of mud.", "{name} kept away from the dusty corner of the yard."],
  dramatic: ["{name} gasped at a leaf. twice.", "{name} sighed very loudly at the clouds."],
  any: ["{name} practiced mooing.", "{name} watched the clouds go by.", "{name} counted the rice plants. lost count.", "{name} waited by the kubo for you."]
}

function awayFlavor(game) {
  const name = game.name || "your kalabaw"
  const traits = game.buddy?.traits || []
  const pool = [...AWAY_LINES.any]
  traits.forEach(t => (AWAY_LINES[t] || []).forEach(line => pool.push(line, line)))
  return randomItem(pool).replace("{name}", name)
}

// ---------- yard decor ----------

// buy these in the store (Decor tab), then place them anywhere in the yard.
// every decoration adds cozy points, and cozy raises the happy cap (up to +15)
const DECOR = [
  { id: "santan", name: "Santan bush", price: 30, cozy: 2, w: 18, h: 13, img: "images/game/pixel-decor-santan.png", note: "Red ixora flowers. Butterflies love them." },
  { id: "fence", name: "Bamboo fence", price: 35, cozy: 2, w: 34, h: 19, img: "images/game/pixel-decor-fence.png", note: "A little fence to make the yard feel like home." },
  { id: "banig", name: "Banig mat", price: 40, cozy: 3, w: 31, h: 8, img: "images/game/pixel-decor-banig.png", note: "A woven mat for lazy afternoons." },
  { id: "haystack", name: "Haystack", price: 45, cozy: 3, w: 22, h: 19, img: "images/game/pixel-decor-haystack.png", note: "A big pile of hay. Snack and bed in one." },
  { id: "wind_chime", name: "Wind chime", price: 50, cozy: 3, w: 14, h: 29, img: "images/game/pixel-decor-wind-chime.png", note: "Bamboo tubes that clack in the breeze." },
  { id: "banana_plant", name: "Banana plant", price: 60, cozy: 4, w: 28, h: 34, img: "images/game/pixel-decor-banana-plant.png", note: "Shade on hot days." },
  { id: "parol_tree", name: "Parol tree", price: 0, seasonal: true, cozy: 4, w: 20, h: 33, img: "images/game/pixel-decor-parol-tree.png", note: "A little pine with parols on it. Free every December! Glows at night." }
]

const MAX_COZY = 15

function cozyPoints(game) {
  let total = 0
  for (const placed of game.decor?.placed || []) {
    const info = DECOR.find(d => d.id === placed.item)
    if (info) total = total + info.cozy
  }
  return total
}

function cozyBonus(game) {
  return Math.min(MAX_COZY, cozyPoints(game))
}

// how many of a decoration you have that aren't in the yard yet
function decorLeft(game, id) {
  const owned = game.decor?.owned?.[id] || 0
  const placed = (game.decor?.placed || []).filter(p => p.item === id).length
  return owned - placed
}

// ---------- seasons (filipino holidays) ----------

// month is 0-11 like javascript dates
// dev menu: see DEV_ACTIONS entries in dev.jsx (seasonForce + fake clock)
function getSeason(date) {
  const forced = isDevMode() ? DEV_CLOCK.seasonForce : ""
  if (forced === "none") return { pasko: false, simbang: false, festival: false }
  if (forced === "pasko") return { pasko: true, simbang: false, festival: false }
  if (forced === "simbang") return { pasko: true, simbang: true, festival: false }
  if (forced === "festival") return { pasko: false, simbang: false, festival: true }
  const d = date || getNow()
  const month = d.getMonth()
  const day = d.getDate()
  return {
    pasko: month === 11,                                  // all of december = christmas season
    simbang: month === 11 && day >= 16 && day <= 24,      // 9 nights of simbang gabi
    festival: month === 4 && (day === 14 || day === 15)   // pulilan carabao festival
  }
}
