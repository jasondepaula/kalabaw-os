// Kalabaw OS - CSE 2004 final project by Jason Esclamada
// data.jsx = all the lists (food, crops, outfits, crates, upgrades, gifts, tasks) + helpers.
// the other files use these, so this one loads first in index.html.

const API_BASE = "https://cse2004.com/api"
const apiKey = "swg976qq2sf9"

// if we dont know where you are yet, start in st louis
const DEFAULT_PLACE = { lat: 38.627, lng: -90.199, name: "St. Louis, MO" }

const VERSION = "v1.2"

// apps you can open from the taskbar (only one at a time so the farm stays clean)
const WINDOWS = [
  { id: "notebook", title: "Notebook", icon: "images/icons/book.png" },
  { id: "field", title: "Farm", icon: "images/game/rice-ready.png" },
  { id: "store", title: "Store", icon: "images/icons/coin.png" },
  { id: "study", title: "Study", icon: "images/game/pixel-study.png" },
  { id: "gifts", title: "Gifts", pixelIcon: "gift" },
  { id: "talk", title: "Talk", icon: "images/icons/bubble.png" }
]

// 5 roblox-style rarity tiers shared by crops, outfits, and mystery crates
const RARITIES = {
  common:    { id: "common", label: "Common", rank: 1, weight: 60, color: "#4f6030", bg: "#eef2df" },
  uncommon:  { id: "uncommon", label: "Uncommon", rank: 2, weight: 24, color: "#157347", bg: "#def6e6" },
  rare:      { id: "rare", label: "Rare", rank: 3, weight: 11, color: "#0b5ed7", bg: "#deebff" },
  epic:      { id: "epic", label: "Epic", rank: 4, weight: 4, color: "#6f2dbd", bg: "#f1e4ff" },
  legendary: { id: "legendary", label: "Legendary", rank: 5, weight: 1, color: "#b56900", bg: "#fff0b3" }
}

const RARITY_ORDER = ["common", "uncommon", "rare", "epic", "legendary"]

// food you can buy at the sari-sari store and feed your carabao
const FOODS = [
  { id: "grass", name: "Fresh grass", price: 3, hunger: 15, happy: 2, energy: 2, img: "images/game/pixel-food-grass.png", note: "Cut this morning." },
  { id: "straw", name: "Rice straw", price: 4, hunger: 20, happy: 2, energy: 3, img: "images/game/pixel-food-straw.png", note: "You also get some when you harvest." },
  { id: "kangkong", name: "Kangkong", price: 8, hunger: 30, happy: 6, energy: 4, img: "images/game/pixel-food-kangkong.png", note: "Water spinach. Very crunchy." },
  { id: "banana", name: "Lakatan banana", price: 12, hunger: 25, happy: 12, energy: 6, img: "images/game/pixel-food-banana.png", note: "Sweet treat." },
  { id: "mango", name: "Carabao mango", price: 25, hunger: 30, happy: 25, energy: 8, img: "images/game/pixel-food-mango.png", note: "Named after them. Everyone loves mango." },
  { id: "bibingka", name: "Bibingka", price: 15, hunger: 25, happy: 15, energy: 8, seasonal: true, img: "images/game/pixel-food-bibingka.png", note: "Rice cake baked on banana leaf. A simbang gabi treat, only in December." }
]

// crops across all 5 rarities. rarer seeds pay way more coins when harvested!
const CROPS = [
  { id: "grass_crop", seedKey: "seed_grass", rarity: "common", name: "Pasture grass", seedName: "Grass seeds", price: 2, hours: 0.085, coins: 3, yieldFood: "grass", yieldQty: 2, img: "images/game/pixel-food-grass.png", note: "Sprouts in ~5 min! (+3 coins & fresh grass)" },
  { id: "kangkong_crop", seedKey: "seed_kangkong", rarity: "common", name: "Kangkong", seedName: "Kangkong cuttings", price: 4, hours: 0.34, coins: 8, yieldFood: "kangkong", yieldQty: 2, img: "images/game/pixel-food-kangkong.png", note: "Ready in ~20 min (+8 coins & kangkong)." },
  { id: "kamote_crop", seedKey: "seed_kamote", rarity: "uncommon", name: "Sweet kamote", seedName: "Kamote slips", price: 8, hours: 0.75, coins: 17, yieldFood: "straw", yieldQty: 2, img: "images/game/pixel-food-kamote.png", note: "45m hearty crop (+17 coins & straw)." },
  { id: "rice", seedKey: "seeds", rarity: "uncommon", name: "Golden palay", seedName: "Rice seedlings", price: 10, hours: 2, coins: 24, yieldFood: "straw", yieldQty: 2, img: "images/game/shop-seeds.png", note: "2h rice harvest (+24 coins + 2 straw)." },
  { id: "banana_crop", seedKey: "seed_banana", rarity: "rare", name: "Saba banana", seedName: "Banana suckers", price: 16, hours: 3, coins: 45, yieldFood: "banana", yieldQty: 2, img: "images/game/pixel-food-banana.png", note: "3h orchard crop (+45 coins & bananas!)." },
  { id: "pandan_crop", seedKey: "seed_pandan", rarity: "rare", name: "Pandan palay", seedName: "Pandan seeds", price: 0, crateOnly: true, hours: 4, coins: 65, yieldFood: "straw", yieldQty: 3, img: "images/game/rice-ready.png", note: "Crate/mail seed! Fragrant 4h harvest (+65 coins)." },
  { id: "heritage", seedKey: "seed_heritage", rarity: "epic", name: "Mango sapling", seedName: "Mango shoot", price: 28, hours: 6, coins: 90, yieldFood: "mango", yieldQty: 2, img: "images/game/pixel-food-mango.png", note: "6h treasure crop! Yields +90 coins & mangoes." },
  { id: "ube_crop", seedKey: "seed_ube", rarity: "epic", name: "Purple ube yam", seedName: "Ube tubers", price: 0, crateOnly: true, hours: 5, coins: 125, yieldFood: "mango", yieldQty: 2, img: "images/game/pixel-food-ube.png", note: "Crate/mail exclusive! +125 coins in 5h." },
  { id: "sampaguita_crop", seedKey: "seed_sampaguita", rarity: "legendary", name: "Gold sampaguita", seedName: "Sunburst blossom", price: 0, crateOnly: true, hours: 8, coins: 220, yieldFood: "mango", yieldQty: 3, img: "images/game/pixel-sampaguita.png", note: "Legendary crate flower! Pays +220 coins!" },
  { id: "pearl_rice", seedKey: "seed_pearl", rarity: "legendary", name: "Moonlight palay", seedName: "Pearl grain", price: 0, crateOnly: true, hours: 10, coins: 320, yieldFood: "mango", yieldQty: 4, img: "images/game/rice-ready.png", note: "Rarest heirloom rice! Huge +320 coin payout!" }
]

const SEEDS = CROPS[3]

// 18 outfits across 4 wearable slots (head, neck, face, back) and 5 rarities!
// {them} gets swapped for the carabao's pronoun
const OUTFITS = [
  // Common (store + crates)
  { id: "salakot", name: "Salakot", rarity: "common", price: 45, slot: "head", img: "images/game/wear/salakot.png", note: "Classic farmer hat.", perk: "Gets hot 20% slower on warm days.", coinMult: 0, cropMult: 0, luckBonus: 0 },
  { id: "bandana", name: "Red bandana", rarity: "common", price: 35, slot: "neck", img: "images/game/wear/bandana.png", note: "Very cowboy.", perk: "+1 plow XP for every plot.", coinMult: 0, cropMult: 0, luckBonus: 0 },
  { id: "straw_stalk", name: "Chewing straw", rarity: "common", price: 25, slot: "face", artId: "straw_stalk", note: "A relaxing hay twig to chew on.", perk: "+5% coins from farming.", coinMult: 0.05, cropMult: 0, luckBonus: 0 },
  { id: "bucket_hat", name: "Rain bucket hat", rarity: "common", price: 40, slot: "head", artId: "bucket_hat", note: "Soft canvas sun hat.", perk: "+5% coins in any weather.", coinMult: 0.05, cropMult: 0, luckBonus: 0 },

  // Uncommon (store + crates)
  { id: "bell", name: "Cow bell", rarity: "uncommon", price: 55, slot: "neck", img: "images/game/wear/bell.png", note: "So you can hear {them} coming.", perk: "Jingles when walking & +6% coins.", coinMult: 0.06, cropMult: 0, luckBonus: 0 },
  { id: "lei", name: "Sampaguita lei", rarity: "uncommon", price: 50, slot: "neck", img: "images/game/wear/lei.png", note: "Smells nice. Unlike {them}.", perk: "+1 extra happy when you pet.", coinMult: 0.04, cropMult: 0, luckBonus: 0 },
  { id: "tin_goggles", name: "Mud goggles", rarity: "uncommon", price: 65, slot: "face", artId: "tin_goggles", note: "Brass goggles for cannonball wallows.", perk: "+8% coins & cooler splashes.", coinMult: 0.08, cropMult: 0, luckBonus: 0 },
  { id: "leaf_cloak", name: "Banana leaf cape", rarity: "uncommon", price: 75, slot: "back", artId: "leaf_cloak", note: "Fresh green rain poncho.", perk: "+10% crop growth speed!", coinMult: 0.04, cropMult: 0.10, luckBonus: 0 },

  // Rare (store flagship + crates)
  { id: "bayong_pack", name: "Woven bayong", rarity: "rare", price: 110, slot: "back", artId: "bayong_pack", note: "Hand-woven market basket saddle.", perk: "+14% all coins earned!", coinMult: 0.14, cropMult: 0.05, luckBonus: 0 },
  { id: "cool_shades", name: "Pixel shades", rarity: "rare", price: 125, slot: "face", artId: "cool_shades", note: "Too cool for hot noon sun.", perk: "+15% all coins earned!", coinMult: 0.15, cropMult: 0, luckBonus: 0 },
  { id: "flower_crown", name: "Hibiscus wreath", rarity: "rare", price: 135, slot: "head", artId: "flower_crown", note: "Blooming fiesta garland.", perk: "+15% coins & +10% crop speed.", coinMult: 0.15, cropMult: 0.10, luckBonus: 0 },
  { id: "barong_trim", name: "Fiesta barong sash", rarity: "rare", price: 0, crateOnly: true, slot: "neck", artId: "barong_trim", note: "Crate exclusive embroidered collar.", perk: "+18% all coins earned!", coinMult: 0.18, cropMult: 0, luckBonus: 0.05 },

  // Epic (crate exclusive!)
  { id: "wizard_hat", name: "Harvest wizard hat", rarity: "epic", price: 0, crateOnly: true, slot: "head", artId: "wizard_hat", note: "Epic! Starry cap from the clouds.", perk: "+25% crop speed & +22% coins!", coinMult: 0.22, cropMult: 0.25, luckBonus: 0.05 },
  { id: "fiesta_bunting", name: "Fiesta banner cape", rarity: "epic", price: 0, crateOnly: true, slot: "back", artId: "fiesta_bunting", note: "Epic! Town fiesta energy all day.", perk: "+24% all coins & +10% luck!", coinMult: 0.24, cropMult: 0, luckBonus: 0.10 },
  { id: "monocle", name: "Fancy monocle", rarity: "epic", price: 0, crateOnly: true, slot: "face", artId: "monocle", note: "Epic! Very distinguished kalabaw.", perk: "+26% all coins earned!", coinMult: 0.26, cropMult: 0, luckBonus: 0.05 },

  // Legendary (rarest crate jackpots!)
  { id: "gold_crown", name: "Golden kalabaw crown", rarity: "legendary", price: 0, crateOnly: true, slot: "head", artId: "gold_crown", note: "Legendary! Solid rice-gold crest.", perk: "+45% all coins & royal luck!", coinMult: 0.45, cropMult: 0.15, luckBonus: 0.15 },
  { id: "fiesta_wings", name: "Pearl guardian wings", rarity: "legendary", price: 0, crateOnly: true, slot: "back", artId: "fiesta_wings", note: "Legendary! Iridescent festival wings.", perk: "+35% crop speed & +35% coins!", coinMult: 0.35, cropMult: 0.35, luckBonus: 0.10 },
  { id: "star_halo", name: "Starlight visor", rarity: "legendary", price: 0, crateOnly: true, slot: "face", artId: "star_halo", note: "Legendary! Shimmering sky shades.", perk: "+32% coins & +25% crate luck!", coinMult: 0.32, cropMult: 0.10, luckBonus: 0.25 }
]

// mystery loot boxes (transparent odds shown inside Gifts -> Crates!)
const CRATES = [
  {
    id: "seed_crate",
    name: "Seed pouch crate",
    kind: "seeds",
    price: 35,
    dropsCount: 2,
    icon: "crate_seed",
    minRarity: "common",
    note: "Rolls 2 random seed packets (Common to Legendary crops!).",
    weights: { common: 54, uncommon: 28, rare: 12, epic: 4.5, legendary: 1.5 }
  },
  {
    id: "hat_crate",
    name: "Kaban wardrobe crate",
    kind: "outfits",
    price: 75,
    dropsCount: 1,
    icon: "crate_hat",
    minRarity: "common",
    note: "Rolls 1 random cosmetic! Duplicates refund bonus coins.",
    weights: { common: 48, uncommon: 30, rare: 14, epic: 6, legendary: 2 }
  },
  {
    id: "balikbayan_crate",
    name: "Balikbayan mystery box",
    kind: "combo",
    price: 165,
    dropsCount: 1,
    icon: "crate_gold",
    minRarity: "rare",
    note: "Guaranteed Rare+ outfit, 2 Rare+ seeds, and bonus coins!",
    weights: { common: 0, uncommon: 0, rare: 64, epic: 27, legendary: 9 }
  }
]

// living yard upgrades (tycoon-style progressive tiers!)
const UPGRADES = [
  {
    id: "pit",
    name: "Mud wallow",
    icon: "images/game/pixel-mud-pit.png",
    levels: [
      { level: 1, name: "Simple mud pit", cost: 0, perk: "Starter pit (+45 cool, +8 happy)" },
      { level: 2, name: "Bamboo rim pool", cost: 80, perk: "+55 cool, +12 happy, stays cleaner" },
      { level: 3, name: "Steaming hot spring", cost: 195, perk: "+70 cool, +15 happy, +12 energy!" },
      { level: 4, name: "Tropical lotus lagoon", cost: 420, perk: "+85 cool, +20 happy & +12% crop speed" },
      { level: 5, name: "Royal golden resort", cost: 820, perk: "100 cool, zero mud mess! & +20% all coins" }
    ]
  },
  {
    id: "pump",
    name: "Wash station",
    icon: "images/game/pixel-pump.png",
    levels: [
      { level: 1, name: "Hand water pump", cost: 0, perk: "Pump.exe: small target, 5 strokes" },
      { level: 2, name: "Copper rain spout", cost: 85, perk: "Bigger target, only 4 strokes" },
      { level: 3, name: "Bamboo shower fountain", cost: 230, perk: "Even bigger target, 4 strokes" },
      { level: 4, name: "Monsoon golden spa", cost: 500, perk: "Huge target, only 3 strokes" }
    ]
  },
  {
    id: "kubo",
    name: "Kubo home",
    icon: "images/game/pixel-kubo.png",
    levels: [
      { level: 1, name: "Simple bahay kubo", cost: 0, perk: "Cozy nipa hut for sleeping" },
      { level: 2, name: "Lantern kubo", cost: 110, perk: "Warm lanterns & +20% energy recovery" },
      { level: 3, name: "Study veranda", cost: 270, perk: "+25% extra coins when finishing Study!" },
      { level: 4, name: "Grand hacienda kubo", cost: 600, perk: "+50% Study rewards & +15% all coins!" }
    ]
  },
  {
    id: "yard",
    name: "Pasture yard",
    icon: "images/game/pixel-yard-flowers.png",
    levels: [
      { level: 1, name: "Open rice pasture", cost: 0, perk: "Classic green meadow" },
      { level: 2, name: "Wildflower meadow", cost: 95, perk: "Blooming flowers & +10% happy pets" },
      { level: 3, name: "Lantern pathway yard", cost: 240, perk: "Warm yard lanterns & faster mail drops!" },
      { level: 4, name: "Fiesta estate", cost: 560, perk: "Festive bunting & +15% luck on every roll!" }
    ]
  },
  {
    id: "farm",
    name: "Palayan plots",
    icon: "images/game/rice-ready.png",
    levels: [
      { level: 1, plots: 6, name: "Starter paddy (6 plots)", cost: 0, perk: "6 farm plots unlocked" },
      { level: 2, plots: 9, name: "Half terrace (9 plots)", cost: 75, perk: "Unlocks +3 more farm plots!" },
      { level: 3, plots: 12, name: "Twin terraces (12 plots)", cost: 175, perk: "Unlocks +3 more plots (2 full rows!)" },
      { level: 4, plots: 15, name: "Valley expand (15 plots)", cost: 360, perk: "Opens the 3rd terrace (+3 plots)!" },
      { level: 5, plots: 18, name: "Grand rice estate (18 plots)", cost: 650, perk: "Max 18 plots across 3 full terraces!" }
    ]
  }
]

// 6-card playtime Free Gifts ladder (one balanced round per day)
const PLAYTIME_GIFTS = [
  { id: "pg1", sec: 90, label: "+12 coins", sub: "+2 grass seeds", icon: "coin", rarity: "common", coins: 12, seedId: "grass_crop", seedQty: 2 },
  { id: "pg2", sec: 300, label: "Seed crate", sub: "1 mystery pouch", icon: "crate_seed", rarity: "uncommon", crateId: "seed_crate", crateQty: 1 },
  { id: "pg3", sec: 540, label: "2x Coins", sub: "For 3 minutes", icon: "bolt", rarity: "rare", boost: "coins", boostMin: 3 },
  { id: "pg4", sec: 840, label: "Hat crate", sub: "1 cosmetic roll", icon: "crate_hat", rarity: "rare", crateId: "hat_crate", crateQty: 1 },
  { id: "pg5", sec: 1200, label: "2x Growth & Luck", sub: "For 4 minutes", icon: "clover", rarity: "epic", boost: "growth_luck", boostMin: 4 },
  { id: "pg6", sec: 1680, label: "Balikbayan box", sub: "+40 coins bonus!", icon: "crate_gold", rarity: "legendary", crateId: "balikbayan_crate", crateQty: 1, coins: 40 }
]

// 7-day escalating Daily Login Reward calendar
const DAILY_REWARDS = [
  { day: 1, title: "+15 coins", sub: "+2 grass seeds", icon: "coin", rarity: "common", coins: 15, seedId: "grass_crop", seedQty: 2 },
  { day: 2, title: "Seed crate", sub: "+15 coins", icon: "crate_seed", rarity: "uncommon", crateId: "seed_crate", crateQty: 1, coins: 15 },
  { day: 3, title: "Hat crate", sub: "2x Coins (4 min)", icon: "crate_hat", rarity: "rare", crateId: "hat_crate", crateQty: 1, boost: "coins", boostMin: 4 },
  { day: 4, title: "+40 coins", sub: "+2 banana seeds", icon: "coin", rarity: "rare", coins: 40, seedId: "banana_crop", seedQty: 2 },
  { day: 5, title: "2 Crates!", sub: "Hat + Seed crate", icon: "crate_hat", rarity: "epic", crateId: "hat_crate", crateQty: 1, bonusCrate: "seed_crate" },
  { day: 6, title: "+65 coins", sub: "2x Growth & Luck 6m", icon: "clover", rarity: "epic", coins: 65, boost: "growth_luck", boostMin: 6 },
  { day: 7, title: "Balikbayan box", sub: "+100c & mango!", icon: "crate_gold", rarity: "legendary", crateId: "balikbayan_crate", crateQty: 1, coins: 100, mango: 1 }
]

// daily tasks. every day 3 of these get picked
const TASK_POOL = [
  { id: "feed", text: "Feed {name} 2 times", goal: 2, reward: 12 },
  { id: "pet", text: "Pet {name} 5 times", goal: 5, reward: 10 },
  { id: "mud", text: "Take a mud bath", goal: 1, reward: 12 },
  { id: "rinse", text: "Rinse off at the water pump", goal: 1, reward: 10 },
  { id: "scrub", text: "Scrub {name} until sparkly clean", goal: 1, reward: 16 },
  { id: "plow", text: "Plow 2 plots on the farm", goal: 2, reward: 16 },
  { id: "plant", text: "Plant 2 crops on the farm", goal: 2, reward: 12 },
  { id: "water", text: "Water 2 crops on the farm", goal: 2, reward: 12 },
  { id: "study", text: "Finish a study session", goal: 1, reward: 18 },
  { id: "crate", text: "Open a mystery crate", goal: 1, reward: 15 },
  { id: "talk", text: "Talk to {name}", goal: 1, reward: 10 }
]

const TAPES = [
  { id: 1, title: "Mud Bath Lo-Fi", side: "A", length: "loop", note: "For slow afternoons in the wallow. Warm chords and a little crackle." },
  { id: 2, title: "Rice Paddy Rain", side: "A", length: "loop", note: "Rain on the terraces with little plinks of music." },
  { id: 3, title: "Plow Day Anthem", side: "B", length: "loop", note: "A pump-up song for long days in the field." },
  { id: 4, title: "Carabao Lullaby", side: "B", length: "loop", note: "A slow music box for when your kalabaw is asleep." }
]

const NAME_IDEAS = ["Bongbong", "Taro", "Champorado", "Ube", "Mochi", "Tsiko", "Koko", "Puto", "Kalamansi", "Bibingka", "Pandesal", "Lumpia"]

const PRONOUNS = {
  he: { they: "he", them: "him", their: "his", is: "he's" },
  she: { they: "she", them: "her", their: "her", is: "she's" },
  they: { they: "they", them: "them", their: "their", is: "they're" }
}

function pronounsFor(game) {
  return PRONOUNS[game.pronoun] || PRONOUNS.he
}

// collectible stamps for the Passport tab inside Notebook
const STAMPS = [
  { id: "first_pet", name: "First boop", hint: "Pet your kalabaw", reward: 5, shape: "circle", icon: "images/icons/heart.png" },
  { id: "mud_monster", name: "Mud monster", hint: "Take a mud bath", reward: 5, shape: "wide", icon: "images/icons/drop.png" },
  { id: "sparkly", name: "Sparkly clean", hint: "Scrub until sparkly clean", reward: 8, shape: "seal", icon: "images/game/tool-brush.png" },
  { id: "rain_dance", name: "Rain buddy", hint: "Visit on a rainy day", reward: 5, shape: "circle", icon: "images/icons/rain.png" },
  { id: "plow_pro", name: "Plow pro", hint: "Reach plow level 2", reward: 10, shape: "tall", icon: "images/game/tool-hand.png" },
  { id: "green_thumb", name: "Green thumb", hint: "Water a planted crop", reward: 5, shape: "circle", icon: "images/icons/drop.png" },
  { id: "golden_crop", name: "Rich harvest", hint: "Harvest a rich-soil crop", reward: 12, shape: "seal", icon: "images/icons/coin.png" },
  { id: "mango_fan", name: "Mango fan", hint: "Feed a carabao mango", reward: 8, shape: "wide", icon: "images/game/pixel-food-mango.png" },
  { id: "rice_baron", name: "First harvest", hint: "Harvest any farm crop", reward: 8, shape: "tall", icon: "images/game/rice-ready.png" },
  { id: "study_1", name: "Study buddy", hint: "Finish 1 focus timer", reward: 12, shape: "wide", icon: "images/game/pixel-study.png" },
  { id: "lucky_roll", name: "Gacha luck", hint: "Unbox a Rare+ item", reward: 15, shape: "seal", icon: "images/icons/coin.png" },
  { id: "builder", name: "Farm tycoon", hint: "Upgrade any yard spot", reward: 15, shape: "wide", icon: "images/game/pixel-mud-pit.png" },
  { id: "streak_3", name: "3-day friend", hint: "Reach a 3 day streak", reward: 10, shape: "seal", icon: "images/icons/sun.png" },
  { id: "dressed_up", name: "Looking sharp", hint: "Own & wear an outfit", reward: 8, shape: "circle", icon: "images/game/shop-salakot.png" },
  { id: "gentle_waker", name: "Soft tiptoe", hint: "Wake your kalabaw gently at night", reward: 8, shape: "circle", icon: "images/icons/moon.png" },
  { id: "dream_walker", name: "Dream walker", hint: "Peek at a sleepy dream", reward: 8, shape: "seal", icon: "images/icons/moon.png" },
  { id: "yard_party", name: "Yard party", hint: "Meet all 5 yard visitors", reward: 15, shape: "wide", icon: "images/game/pixel-visitor-egret.png" },
  { id: "pump_pro", name: "Pump pro", hint: "Pump every stroke perfectly", reward: 12, shape: "tall", icon: "images/game/pixel-pump.png" },
  { id: "mango_catcher", name: "Mango catcher", hint: "Catch 20 mangoes in one game", reward: 12, shape: "circle", icon: "images/game/pixel-food-mango.png" },
  { id: "trick_star", name: "Trick star", hint: "Learn your first trick", reward: 12, shape: "seal", icon: "images/icons/heart.png" },
  { id: "decorator", name: "Interior decorator", hint: "Place 3 decorations", reward: 10, shape: "wide", icon: "images/game/pixel-decor-santan.png" },
  { id: "simbang_gabi", name: "Simbang gabi", hint: "Visit on 9 days from Dec 16 to 24", reward: 25, shape: "seal", icon: "images/game/pixel-decor-parol-tree.png" },
  { id: "world_traveler", name: "World traveler", hint: "Visit another continent backdrop", reward: 15, shape: "wide", icon: "images/favicon.png" },
  { id: "herd_2", name: "Two of a kind", hint: "Adopt a 2nd carabao on Day 3+", reward: 15, shape: "circle", icon: "images/icons/heart.png" },
  { id: "best_pair", name: "Yard buddies", hint: "Reach 100 bond between your two carabaos", reward: 15, shape: "seal", icon: "images/icons/heart.png" }
]

// 6 scenic pasture backdrops across every continent except Antarctica!
// each continent comes in both a quantized photo-pixel collage and a pure code-drawn pixel grid
const BACKDROPS = [
  {
    id: "ph", name: "Laguna Rice Valley", place: "Philippines", continent: "Asia",
    price: 0, note: "Home sweet rice valley beneath Mt. Makiling.",
    photoImg: "images/game/farm-land-pixel.png", pixelImg: "images/game/pixel-bg-ph.png",
    photoGround: "#9c8635", pixelGround: "#74a242"
  },
  {
    id: "ke", name: "Amboseli Savanna", place: "Kenya", continent: "Africa",
    price: 90, note: "Acacia trees and snow-capped Mt. Kilimanjaro.",
    photoImg: "images/game/farm-ke-pixel.png", pixelImg: "images/game/pixel-bg-ke.png",
    photoGround: "#746248", pixelGround: "#9c8644"
  },
  {
    id: "co", name: "Cocora Wax Valley", place: "Colombia", continent: "South America",
    price: 120, note: "Misty Andean peaks and giant wax palms.",
    photoImg: "images/game/farm-co-pixel.png", pixelImg: "images/game/pixel-bg-co.png",
    photoGround: "#404f2c", pixelGround: "#4e8032"
  },
  {
    id: "us", name: "Bluff Country Meadow", place: "United States", continent: "North America",
    price: 150, note: "Sunny prairie bluffs, red barn and windmill.",
    photoImg: "images/game/farm-us-pixel.png", pixelImg: "images/game/pixel-bg-us.png",
    photoGround: "#959a38", pixelGround: "#8a9e36"
  },
  {
    id: "ch", name: "Grindelwald Alps", place: "Switzerland", continent: "Europe",
    price: 180, note: "Crisp alpine spruce pines and snowy ridges.",
    photoImg: "images/game/farm-ch-pixel.png", pixelImg: "images/game/pixel-bg-ch.png",
    photoGround: "#67642a", pixelGround: "#5a8a30"
  },
  {
    id: "nz", name: "Southland Downs", place: "New Zealand", continent: "Oceania",
    price: 210, note: "Rolling Otago meadow and southern mountains.",
    photoImg: "images/game/farm-nz-pixel.png", pixelImg: "images/game/pixel-bg-nz.png",
    photoGround: "#758c45", pixelGround: "#8a9c4e"
  }
]

// [AI ASSISTED BELOW] testing helper: add ?bg=ph|ke|co|us|ch|nz, ?style=photo|pixel, ?day=3, ?dev=1|0
const TEST_BG = new URLSearchParams(window.location.search).get("bg")
const TEST_STYLE = new URLSearchParams(window.location.search).get("style")
const TEST_DAY = parseInt(new URLSearchParams(window.location.search).get("day") || "0", 10) || 0
const DEV_PARAM = new URLSearchParams(window.location.search).get("dev")
if (DEV_PARAM === "1") localStorage.setItem("kalabawDev", "true")
if (DEV_PARAM === "0") {
  localStorage.removeItem("kalabawDev")
  localStorage.removeItem("kalabawDevState")
}

// registry for developer menu actions (defined in data.jsx so any script can push to it)
// dev menu: see DEV_ACTIONS entries in dev.jsx
const DEV_ACTIONS = []
const DEV_PASSWORD = "thisprojectissocoolright?"

function isDevMode() {
  return localStorage.getItem("kalabawDev") === "true"
}

const DEV_CLOCK = (() => {
  const base = { offsetMs: 0, fixedMs: null, seasonForce: "", hitboxes: false, animSpeed: 1 }
  if (!isDevMode()) return base
  try {
    const raw = localStorage.getItem("kalabawDevState")
    return raw ? { ...base, ...JSON.parse(raw) } : base
  } catch (err) {
    return base
  }
})()

function saveDevClock(patch) {
  if (!isDevMode()) return
  if (patch && typeof patch === "object") Object.assign(DEV_CLOCK, patch)
  localStorage.setItem("kalabawDevState", JSON.stringify(DEV_CLOCK))
}

function setDevMode(on) {
  if (on) {
    localStorage.setItem("kalabawDev", "true")
  } else {
    localStorage.removeItem("kalabawDev")
    localStorage.removeItem("kalabawDevState")
    DEV_CLOCK.offsetMs = 0
    DEV_CLOCK.fixedMs = null
    DEV_CLOCK.seasonForce = ""
    DEV_CLOCK.hitboxes = false
    DEV_CLOCK.animSpeed = 1
  }
}

function getNow() {
  if (!isDevMode()) return new Date()
  if (DEV_CLOCK.fixedMs != null) return new Date(DEV_CLOCK.fixedMs)
  return new Date(Date.now() + (DEV_CLOCK.offsetMs || 0))
}
// [END AI ASSISTED]

function getBackdropInfo(game) {
  const sc = game?.scenery || {}
  const activeId = (TEST_BG && BACKDROPS.some(b => b.id === TEST_BG)) ? TEST_BG : sc.active
  const region = BACKDROPS.find(b => b.id === activeId) || BACKDROPS[0]
  const stylePick = (TEST_STYLE === "pixel" || TEST_STYLE === "photo") ? TEST_STYLE : sc.style
  const style = stylePick === "pixel" ? "pixel" : "photo"
  return {
    region,
    style,
    img: style === "pixel" ? region.pixelImg : region.photoImg,
    ground: style === "pixel" ? region.pixelGround : region.photoGround
  }
}

const MAX_NIGHT_WAKES = 2
const NIGHT_WAKE_MS = 120000

const DREAM_SCENES = [
  {
    id: "mango",
    title: "The 50-Foot Mango",
    propImg: "images/game/pixel-food-mango.png",
    beats: [
      "oh!! a mango bigger than the bahay kubo...",
      "*chomp* why does it have wings now?!",
      "wait!! come back my giant sky mango!!"
    ],
    summary: "Chased a giant flying carabao mango over Mt. Makiling.",
    diary: "dreamt of chasing a 50-foot flying carabao mango across the clouds."
  },
  {
    id: "moon",
    title: "Moon Grazing Mission",
    propImg: "images/game/pixel-food-kangkong.png",
    beats: [
      "one small step for kalabawkind...",
      "wait... the moon craters smell like crispy kangkong?!",
      "*munching in zero gravity* best midnight snack ever"
    ],
    summary: "Discovered the dark side of the moon is 100% crispy kangkong.",
    diary: "dreamt of floating on the moon and eating zero-gravity kangkong."
  },
  {
    id: "concert",
    title: "Barangay World Tour",
    propImg: "images/icons/note.png",
    beats: [
      "HELLO BARANGAY!! ARE U READY TO MUD?!",
      "*shreds an acoustic rice-stalk solo*",
      "9,000 tiny sparrows are waving glowsticks rn!!"
    ],
    summary: "Headlined a sold-out fiesta stadium concert in the rice paddy.",
    diary: "dreamt of headlining a packed fiesta rock concert for 9,000 sparrows."
  },
  {
    id: "ceo",
    title: "Sari-Sari Mud Empire",
    propImg: "images/icons/coin.png",
    beats: [
      "welcome to deluxe mud-on-a-stick, 999 coins each!!",
      "sold out in four seconds?!",
      "every frog in town wants our secret swamp flavor..."
    ],
    summary: "Became a billionaire overnight selling artisan mud cones.",
    diary: "dreamt of opening a five-star sari-sari stand selling luxury mud cones."
  },
  {
    id: "homework",
    title: "Defending Your Desk",
    propImg: "images/icons/book.png",
    beats: [
      "back off, giant homework stack!!",
      "*nibble nibble* hmm tastes slightly better than straw",
      "ur essay is safe... i chewed all the scary margins off"
    ],
    summary: "Heroically protected you from homework by nibbling a giant notebook.",
    diary: "dreamt of bravely wrestling a giant pile of homework away from u."
  },
  {
    id: "salakot",
    title: "The Salakot Council",
    propImg: "images/game/shop-salakot.png",
    beats: [
      "all hail the sacred woven straw hat...",
      "wait... they're electing me Supreme Yard Marshal?!",
      "my first decree: two mud baths before lunch!!"
    ],
    summary: "Hovered beneath an ancient glowing salakot and passed pro-mud laws.",
    diary: "dreamt of being crowned yard champion by the Ancient Salakot Council."
  }
]

const DEFAULT_SETTINGS = { showTicker: true, fastBoot: true, muted: false, volume: 0.6, skyMode: "auto", reduceMotion: false }

function makePlot() {
  return { state: "raw", crop: "rice", growth: 0, watered: false, rich: false }
}

function emptyInventory() {
  const inv = { grass: 3, straw: 0, kangkong: 1, banana: 0, mango: 0, bibingka: 0 }
  for (const crop of CROPS) inv[crop.seedKey] = 0
  inv.seed_grass = 2
  inv.seed_kangkong = 1
  inv.seeds = 2
  return inv
}

function getPlotCount(game) {
  const farmUp = UPGRADES.find(u => u.id === "farm")
  const lvl = game?.upgrades?.farm || 1
  return farmUp?.levels.find(l => l.level === lvl)?.plots || 6
}

const HERD_UNLOCK_DAY = 3

const CARABAO_COATS = [
  { id: "classic", name: "Classic slate", pitch: 1.0, note: "Traditional river-slate hide", hex: { calf: "#706766", young: "#5a5559", grown: "#4b484f" } },
  { id: "albino", name: "Rosy albino", pitch: 1.14, note: "Rare pink-cream kalabaw", hex: { calf: "#f2d5cf", young: "#ebd0ca", grown: "#e4c7c1" } },
  { id: "caramel", name: "Caramel socks", pitch: 0.9, note: "Golden brown with white socks", hex: { calf: "#b07345", young: "#9d6338", grown: "#8c562f" } }
]

function getCoatInfo(coatId) {
  return CARABAO_COATS.find(c => c.id === coatId) || CARABAO_COATS[0]
}

function defaultRelationship() {
  return { score: 0, sweethearts: false, milestoneChosen: false, spatUntil: 0, pendingEvent: null, eventDay: "", bonusDay: "", bondCountDay: 0 }
}

function normalizeStats(raw, defaults) {
  const out = { ...defaults }
  if (raw && typeof raw === "object") {
    for (const key in defaults) {
      const n = Number(raw[key])
      if (Number.isFinite(n)) out[key] = clamp(n)
    }
  }
  return out
}

function normalizeHerdMate(m, idx) {
  const mate = m && typeof m === "object" ? m : {}
  return {
    id: mate.id || `c${idx + 2}`,
    name: mate.name || "Kalabaw",
    pronoun: mate.pronoun || "he",
    look: { coat: mate.look?.coat || "classic", pitch: mate.look?.pitch || getCoatInfo(mate.look?.coat).pitch },
    daysCared: Number.isFinite(Number(mate.daysCared)) ? mate.daysCared : 1,
    stats: normalizeStats(mate.stats, { hunger: 75, clean: 80, cool: 75, energy: 90, happy: 75 }),
    wearing: { head: null, neck: null, face: null, back: null, ...(mate.wearing || {}) },
    buddy: mate.buddy || rollBuddy(),
    tricks: { ...(mate.tricks || {}) },
    sleep: { day: "", wakes: 0, awakeUntil: 0, bedCheckDone: false, dreamCoinDay: "", ...(mate.sleep || {}) }
  }
}

function swapActiveCarabao(game, targetId) {
  const herd = game.herd || []
  const idx = herd.findIndex(m => m.id === targetId)
  if (idx === -1) return game
  const target = herd[idx]
  const currentPack = {
    id: game.id || "c1",
    name: game.name,
    pronoun: game.pronoun || "he",
    look: game.look || { coat: "classic", pitch: 1.0 },
    daysCared: game.daysCared || 1,
    stats: { ...game.stats },
    wearing: { ...game.wearing },
    buddy: game.buddy,
    tricks: { ...(game.tricks || {}) },
    sleep: { ...(game.sleep || {}) }
  }
  const nextHerd = [...herd]
  nextHerd[idx] = currentPack
  return {
    ...game,
    id: target.id,
    name: target.name,
    pronoun: target.pronoun,
    look: target.look || { coat: "classic", pitch: 1.0 },
    daysCared: target.daysCared || 1,
    stats: { ...target.stats },
    wearing: { head: null, neck: null, face: null, back: null, ...(target.wearing || {}) },
    buddy: target.buddy || rollBuddy(),
    tricks: { ...(target.tricks || {}) },
    sleep: { ...(target.sleep || {}) },
    herd: nextHerd
  }
}

function normalizeGame(saved) {
  const base = newGame()
  if (!saved || typeof saved !== "object") return base
  const merged = { ...base, ...saved }
  merged.id = saved.id || "c1"
  merged.coins = Number.isFinite(Number(saved.coins)) ? Number(saved.coins) : base.coins
  merged.daysCared = Number.isFinite(Number(saved.daysCared)) ? saved.daysCared : base.daysCared
  merged.streak = Number.isFinite(Number(saved.streak)) ? saved.streak : base.streak
  merged.stats = normalizeStats(saved.stats, base.stats)
  merged.look = { ...base.look, ...(saved.look || {}) }
  merged.herd = Array.isArray(saved.herd) ? saved.herd.slice(0, 1).map(normalizeHerdMate) : []
  merged.rel = { ...defaultRelationship(), ...(saved.rel || {}) }
  if (TEST_DAY > 0) merged.daysCared = Math.max(merged.daysCared || 1, TEST_DAY)
  merged.inventory = { ...base.inventory, ...(saved.inventory || {}) }
  merged.wearing = { ...base.wearing, ...(saved.wearing || {}) }
  merged.crates = { ...base.crates, ...(saved.crates || {}) }
  merged.pity = { ...base.pity, ...(saved.pity || {}) }
  merged.upgrades = { ...base.upgrades, ...(saved.upgrades || {}) }
  merged.boosts = { ...base.boosts, ...(saved.boosts || {}) }
  merged.playGifts = { ...base.playGifts, ...(saved.playGifts || {}) }
  merged.study = { ...base.study, ...(saved.study || {}) }
  merged.collection = { ...base.collection, ...(saved.collection || {}) }
  merged.statsMeta = { ...base.statsMeta, ...(saved.statsMeta || {}) }
  merged.sleep = { ...base.sleep, ...(saved.sleep || {}) }
  merged.counts = { ...base.counts, ...(saved.counts || {}) }
  merged.tricks = { ...base.tricks, ...(saved.tricks || {}) }
  merged.daily = { ...base.daily, ...(saved.daily || {}) }
  merged.wishes = { ...base.wishes, ...(saved.wishes || {}), list: Array.isArray(saved.wishes?.list) ? saved.wishes.list : [] }
  merged.owned = Array.isArray(saved.owned) ? saved.owned : []
  merged.stamps = Array.isArray(saved.stamps) ? saved.stamps : []
  merged.diary = Array.isArray(saved.diary) ? saved.diary : []
  merged.tasks = Array.isArray(saved.tasks) ? saved.tasks : []
  merged.mail = Array.isArray(saved.mail) ? saved.mail : []
  // older saves don't have a personality yet, so they get one now
  merged.buddy = saved.buddy ? { ...base.buddy, ...saved.buddy } : base.buddy
  merged.friend = { ...base.friend, ...(saved.friend || {}) }
  merged.visitors = { ...base.visitors, ...(saved.visitors || {}) }
  merged.bests = { ...base.bests, ...(saved.bests || {}) }
  merged.decor = { ...base.decor, ...(saved.decor || {}) }
  // the december parol became a parol tree (you can't hang things in the grass)
  if (merged.decor.owned?.parol) {
    const owned = { ...merged.decor.owned }
    owned.parol_tree = owned.parol
    delete owned.parol
    merged.decor = { ...merged.decor, owned: owned }
  }
  merged.decor.placed = (merged.decor.placed || []).map(p => (p.item === "parol" ? { ...p, item: "parol_tree" } : p))
  merged.season = { ...base.season, ...(saved.season || {}) }
  const scOwned = Array.isArray(saved.scenery?.owned) ? saved.scenery.owned : ["ph"]
  merged.scenery = {
    ...base.scenery,
    ...(saved.scenery || {}),
    owned: scOwned.includes("ph") ? scOwned : ["ph", ...scOwned]
  }
  const oldPlots = saved.plots || []
  merged.plots = base.plots.map((empty, i) => (oldPlots[i] ? { ...empty, ...oldPlots[i] } : empty))
  // if upgrading from an older save that already used plots 7-12, keep those plots unlocked
  if (!saved.upgrades?.farm) {
    if (oldPlots.slice(9, 12).some(pl => pl && pl.state !== "raw")) merged.upgrades.farm = 3
    else if (oldPlots.slice(6, 9).some(pl => pl && pl.state !== "raw")) merged.upgrades.farm = 2
  }
  return merged
}

// how a brand new save file starts
function newGame() {
  return {
    id: "c1",
    name: "",
    pronoun: "he",
    look: { coat: "classic", pitch: 1.0 },
    herd: [],
    rel: defaultRelationship(),
    coins: 15,
    stats: { hunger: 70, clean: 80, cool: 70, energy: 90, happy: 70 },
    inventory: emptyInventory(),
    owned: [],
    wearing: { head: null, neck: null, face: null, back: null },
    crates: { seed_crate: 1, hat_crate: 0, balikbayan_crate: 0 },
    pity: { rare: 0, legendary: 0 },
    upgrades: { pit: 1, pump: 1, kubo: 1, yard: 1, farm: 1 },
    boosts: { coinsUntil: 0, growthUntil: 0, luckUntil: 0 },
    playGifts: { day: "", seconds: 0, claimed: [], round: 1 },
    dailyClaimDay: "",
    mail: [],
    collection: { crops: [] },
    statsMeta: { remRewardsToday: 0, remRewardDay: "", remTotalDone: 0, nextMailAt: Date.now() + 480000 },
    bedtime: "22:00",
    sleepBySunset: false,
    sleep: { day: "", wakes: 0, awakeUntil: 0, bedCheckDone: false, dreamCoinDay: "" },
    plowXp: 0,
    plots: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map(makePlot),
    streak: 0,
    daysCared: 0,
    lastDay: "",
    tasks: [],
    counts: {},
    stamps: [],
    study: { sessions: 0, minutes: 0 },
    diary: [],
    tour: 0,
    storeDay: "",
    buddy: rollBuddy(),
    friend: { xp: 0, level: 0 },
    daily: {},
    wishes: { day: "", list: [], bonus: false },
    visitors: { seen: {}, nextAt: 0, today: 0, day: "" },
    tricks: {},
    bests: { pump: 0, mango: 0 },
    decor: { owned: {}, placed: [] },
    season: { simbang: [] },
    scenery: { owned: ["ph"], active: "ph", style: "photo" },
    lastTick: Date.now()
  }
}

// calculates active multipliers from worn cosmetics, yard upgrades, collection milestones & 2x timers
function getMultipliers(game, now) {
  const ts = now || Date.now()
  let coinBonus = 0
  let cropBonus = 0
  let luckBonus = 0

  const wearing = game.wearing || {}
  for (const slot in wearing) {
    const id = wearing[slot]
    if (!id) continue
    const outfit = OUTFITS.find(o => o.id === id)
    if (!outfit) continue
    coinBonus += outfit.coinMult || 0
    cropBonus += outfit.cropMult || 0
    luckBonus += outfit.luckBonus || 0
  }

  const up = game.upgrades || {}
  if ((up.pit || 1) >= 4) cropBonus += 0.12
  if ((up.pit || 1) >= 5) coinBonus += 0.20
  if ((up.kubo || 1) >= 4) coinBonus += 0.15
  if ((up.yard || 1) >= 4) luckBonus += 0.15

  // collection index mastery: +5% coins per 5 outfits collected, +5% per 4 crops unlocked
  const outfitMilestones = Math.floor((game.owned?.length || 0) / 5) * 0.05
  const cropMilestones = Math.floor((game.collection?.crops?.length || 0) / 4) * 0.05
  coinBonus += outfitMilestones + cropMilestones

  const boosts = game.boosts || {}
  const coinsActive = (boosts.coinsUntil || 0) > ts
  const growthActive = (boosts.growthUntil || 0) > ts
  const luckActive = (boosts.luckUntil || 0) > ts

  // happy bonus: a very happy carabao works harder (+15% coins, +10% crop growth)
  const happyBonus = (game.stats?.happy || 0) >= 80
  if (happyBonus) {
    coinBonus += 0.15
    cropBonus += 0.1
  }

  // cap passive coin stacking at +85% so multipliers never flood the economy
  const passiveCoins = Math.min(0.85, coinBonus)
  const studyBonus = (up.kubo || 1) >= 4 ? 1.5 : ((up.kubo || 1) >= 3 ? 1.25 : 1)

  return {
    coins: (1 + passiveCoins) * (coinsActive ? 2 : 1),
    growth: (1 + cropBonus) * (growthActive ? 2 : 1),
    luck: (1 + luckBonus) * (luckActive ? 2 : 1),
    study: studyBonus,
    coinsActive,
    growthActive,
    luckActive,
    happyBonus
  }
}

function scaleCoins(amount, game) {
  return Math.max(1, Math.round(amount * getMultipliers(game).coins))
}

function getTotalCrates(game) {
  const c = game.crates || {}
  return (c.seed_crate || 0) + (c.hat_crate || 0) + (c.balikbayan_crate || 0)
}

// [AI ASSISTED BELOW] weighted crate gacha roll with targeted luck scaling + hard pity
function rollCrateTier(weights, luckMult, pity, minRarity) {
  const minRank = (RARITIES[minRarity] || RARITIES.common).rank
  if ((pity?.legendary || 0) >= 17) return "legendary"
  if ((pity?.rare || 0) >= 5 && minRank < 3) {
    const sub = [
      { id: "rare", w: Math.max(1, weights.rare) * luckMult },
      { id: "epic", w: Math.max(0.5, weights.epic) * luckMult },
      { id: "legendary", w: Math.max(0.2, weights.legendary) * luckMult }
    ]
    return pickWeighted(sub).id
  }

  // only boost rare+ tiers so luck stays effective (not cancelled by scaling commons too!)
  const pool = RARITY_ORDER
    .filter(id => (RARITIES[id].rank >= minRank) && (weights[id] || 0) > 0)
    .map(id => {
      const rank = RARITIES[id].rank
      const boost = rank >= 3 ? luckMult : 1
      return { id, w: weights[id] * boost }
    })
  return pickWeighted(pool).id
}

function pickWeighted(entries) {
  const total = entries.reduce((sum, e) => sum + e.w, 0)
  let roll = Math.random() * total
  for (const e of entries) {
    roll -= e.w
    if (roll <= 0) return e
  }
  return entries[entries.length - 1]
}

function rollSeedOfTier(tierId) {
  const rank = (RARITIES[tierId] || RARITIES.common).rank
  let pool = CROPS.filter(c => c.rarity === tierId)
  if (pool.length === 0) pool = CROPS.filter(c => (RARITIES[c.rarity]?.rank || 1) >= rank)
  if (pool.length === 0) pool = CROPS
  return pool[Math.floor(Math.random() * pool.length)]
}

function rollOutfitOfTier(tierId) {
  const rank = (RARITIES[tierId] || RARITIES.common).rank
  let pool = OUTFITS.filter(o => o.rarity === tierId)
  if (pool.length === 0) pool = OUTFITS.filter(o => (RARITIES[o.rarity]?.rank || 1) >= rank)
  if (pool.length === 0) pool = OUTFITS
  return pool[Math.floor(Math.random() * pool.length)]
}
// [END AI ASSISTED]

// ---------- helpers ----------

function load(key, backup) {
  const saved = localStorage.getItem(key)
  if (saved === null) return backup
  return JSON.parse(saved)
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function clamp(number) {
  if (number > 100) return 100
  if (number < 0) return 0
  return number
}

function diaryDate() {
  return getNow().toLocaleDateString([], { month: "short", day: "numeric" })
}

function addDiary(game, text) {
  return [{ date: diaryDate(), text: text }, ...game.diary].slice(0, 30)
}

function getWeatherIcon(weather) {
  if (!weather) return "images/icons/cloud.png"
  const type = weather.weatherCondition?.type || ""
  if (!weather.isDaytime) return "images/icons/moon.png"
  if (type.includes("RAIN") || type.includes("SHOWER") || type.includes("THUNDER")) return "images/icons/rain.png"
  if (type.includes("CLOUD")) return "images/icons/cloud.png"
  return "images/icons/sun.png"
}

function isRaining(weather) {
  if (!weather) return false
  const type = weather.weatherCondition?.type || ""
  const rain = weather.precipitation?.probability?.percent || 0
  return type.includes("RAIN") || type.includes("SHOWER") || type.includes("THUNDER") || rain >= 50
}

function isCloudy(weather) {
  if (!weather) return false
  const type = weather.weatherCondition?.type || ""
  return type.includes("CLOUD")
}

// age picks which pixel art gets drawn (see POSES_BY_AGE in farm.jsx)
function getStage(daysCared) {
  if (daysCared < 3) return { name: "Calf", age: "calf", next: 3, nextName: "young kalabaw" }
  if (daysCared < 7) return { name: "Young kalabaw", age: "young", next: 7, nextName: "grown kalabaw" }
  return { name: "Grown kalabaw", age: "grown", next: null, nextName: "" }
}

function getPlowLevel(xp) {
  return Math.floor(xp / 40) + 1
}

function readyPlots(game) {
  const max = getPlotCount(game)
  return game.plots.slice(0, max).filter(p => p.state === "planted" && p.growth >= 1).length
}

const WAKE_MINUTES = 7 * 60   // 7:00 AM local wake-up time

const BEDTIME_OPTIONS = [
  { id: "20:00", label: "8:00 PM" },
  { id: "20:30", label: "8:30 PM" },
  { id: "21:00", label: "9:00 PM" },
  { id: "21:30", label: "9:30 PM" },
  { id: "22:00", label: "10:00 PM (default)" },
  { id: "22:30", label: "10:30 PM" },
  { id: "23:00", label: "11:00 PM" },
  { id: "23:30", label: "11:30 PM" },
  { id: "00:00", label: "12:00 AM (midnight)" },
  { id: "00:30", label: "12:30 AM" },
  { id: "01:00", label: "1:00 AM" },
  { id: "01:30", label: "1:30 AM" },
  { id: "02:00", label: "2:00 AM" }
]

function formatBedtime(hhmm) {
  const parts = String(hhmm || "22:00").split(":")
  const h24 = parseInt(parts[0], 10)
  const m = parseInt(parts[1], 10) || 0
  if (isNaN(h24)) return "10:00 PM"
  const ampm = h24 >= 12 ? "PM" : "AM"
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`
}

// [AI ASSISTED BELOW] clock math for bedtime schedule and evening wind-down window
function parseBedMinutes(hhmm) {
  const parts = String(hhmm || "22:00").split(":")
  const h = parseInt(parts[0], 10)
  const m = parseInt(parts[1], 10) || 0
  if (isNaN(h) || h < 0 || h > 23) return 22 * 60
  return h * 60 + Math.max(0, Math.min(59, m))
}

function minutesUntilBedtime(game, now) {
  if (!game || game.sleepBySunset) return null
  const d = now ? new Date(now) : getNow()
  const nowMins = d.getHours() * 60 + d.getMinutes()
  const bedMins = parseBedMinutes(game.bedtime || "22:00")
  let diff = bedMins - nowMins
  if (diff < 0) diff += 1440
  return diff
}

function isNightTime(weather, game, now) {
  if ((game?.tour || 0) > 0) return false
  // explicit Sky preview / ?sky= overrides let the owner inspect night sleep or daytime anytime
  if (weather?._forcedSky) return weather._forcedSky === "night"
  if (game?.sleepBySunset) return !!(weather && !weather.isDaytime)
  const d = now ? new Date(now) : getNow()
  const nowMins = d.getHours() * 60 + d.getMinutes()
  const bedMins = parseBedMinutes(game?.bedtime || "22:00")
  if (bedMins >= WAKE_MINUTES) return nowMins >= bedMins || nowMins < WAKE_MINUTES
  return nowMins >= bedMins && nowMins < WAKE_MINUTES
}
// [END AI ASSISTED]

function isCarabaoSleeping(game, weather, now) {
  if (!isNightTime(weather, game, now)) return false
  const ts = now || getNow().getTime()
  if ((game?.sleep?.awakeUntil || 0) > ts) return false
  return true
}

function getMood(game, weather) {
  const s = game.stats
  const feels = weather ? weather.feelsLikeTemperature?.degrees : 70
  const afterSunset = !!(weather && !weather.isDaytime)
  const minsToBed = !weather?._forcedSky ? minutesUntilBedtime(game) : null

  if (isCarabaoSleeping(game, weather)) return { key: "sleeping", label: "Sleeping", line: "zzz... (come back in the morning)" }
  if (s.hunger < 25) return { key: "hungry", label: "Hungry", line: "my tummy is rumbling... any kangkong?" }
  if (s.cool < 25 && feels >= 75) return { key: "hot", label: "Overheating", line: "so hot... take me to the mud pls" }
  if (s.clean < 25) return { key: "dirty", label: "Itchy", line: "i'm so crusty. scrub me?" }
  if (s.energy < 20) return { key: "tired", label: "Tired", line: "too tired to plow. nap time?" }
  if (minsToBed !== null && minsToBed > 0 && minsToBed <= 30) {
    return { key: "winddown", label: "Winding down", line: `${minsToBed} min till bedtime (${formatBedtime(game?.bedtime || "22:00")})... wrap up soon!` }
  }
  if (isRaining(weather)) return { key: "rain", label: "Rain mud!", line: "free mud from the sky!! best day ever" }
  if (s.happy >= 80) return { key: "happy", label: "Very happy", line: afterSunset ? "stars are out! cozy evening company" : "life is good. thank u for visiting me" }
  if (feels >= 80) return { key: "warm", label: "Warm", line: "hot today. the mud is calling me." }
  if (afterSunset) return { key: "evening", label: "Night owl", line: `keeping u company until ${formatBedtime(game?.bedtime || "22:00")}!` }
  return { key: "okay", label: "Grazing", line: "nice day. munching grass rn." }
}

// [AI ASSISTED BELOW] date helpers for the daily streak
function dayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

function yesterdayKey() {
  const date = getNow()
  date.setDate(date.getDate() - 1)
  return dayKey(date)
}

function daysAgoKey(n) {
  const date = getNow()
  date.setDate(date.getDate() - (n || 1))
  return dayKey(date)
}

function pickTasks(today) {
  let seed = 0
  for (const letter of today) seed = (seed * 31 + letter.charCodeAt(0)) % 9973
  const pool = [...TASK_POOL]
  const picked = []
  while (picked.length < 3) {
    seed = (seed * 7919 + 17) % 9973
    const index = seed % pool.length
    picked.push({ id: pool[index].id, claimed: false })
    pool.splice(index, 1)
  }
  return picked
}
// [END AI ASSISTED]
