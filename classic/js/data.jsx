// Kalabaw OS - CSE 2004 final project by Jason Esclamada
// data.jsx = all the lists (food, outfits, tasks, songs) + small helper functions.
// the other files use these, so this one loads first in index.html.

const API_BASE = "https://cse2004.com/api"
const apiKey = "swg976qq2sf9"

// if we dont know where you are yet, start in st louis
const DEFAULT_PLACE = { lat: 38.627, lng: -90.199, name: "St. Louis, MO" }

// windows you can open from the taskbar
const WINDOWS = [
  { id: "today", title: "Today", icon: "images/icons/check.png" },
  { id: "field", title: "Rice Field", icon: "images/game/rice-ready.png" },
  { id: "store", title: "Store", icon: "images/icons/coin.png" },
  { id: "weather", title: "Weather", icon: "images/icons/sun.png" },
  { id: "diary", title: "Diary", icon: "images/icons/book.png" },
  { id: "talk", title: "Talk", icon: "images/icons/bubble.png" },
  { id: "chores", title: "To-do", icon: "images/icons/check.png" },
  { id: "radio", title: "Radio", icon: "images/icons/note.png" }
]

// food you can buy at the sari-sari store and feed your carabao
// hunger/happy = how much it goes up when you feed it
const FOODS = [
  { id: "grass", name: "Fresh grass", price: 3, hunger: 15, happy: 2, img: "images/icons/grass.png", note: "Cut this morning." },
  { id: "straw", name: "Rice straw", price: 4, hunger: 20, happy: 2, img: "images/game/food-straw.png", note: "You also get some when you harvest." },
  { id: "kangkong", name: "Kangkong", price: 8, hunger: 30, happy: 6, img: "images/game/food-kangkong.png", note: "Water spinach. Very crunchy." },
  { id: "banana", name: "Lakatan banana", price: 12, hunger: 25, happy: 12, img: "images/game/food-banana.png", note: "Sweet treat." },
  { id: "mango", name: "Carabao mango", price: 25, hunger: 30, happy: 25, img: "images/game/food-mango.png", note: "Named after them. Their favorite." }
]

// seeds are bought in the store but get planted in the rice field
const SEEDS = { id: "seeds", name: "Rice seedlings", price: 6, img: "images/game/shop-seeds.png", note: "Plant them in a plowed plot." }

// outfits! slot = where it goes on the carabao
const OUTFITS = [
  { id: "salakot", name: "Salakot", price: 60, slot: "head", img: "images/game/shop-salakot.png", wear: "images/game/wear-salakot.png", note: "Classic farmer hat." },
  { id: "bandana", name: "Red bandana", price: 40, slot: "neck", img: "images/game/wear-bandana.png", wear: "images/game/wear-bandana.png", note: "Very cowboy." },
  { id: "bell", name: "Cow bell", price: 50, slot: "neck", img: "images/game/wear-bell.png", wear: "images/game/wear-bell.png", note: "So you can hear him coming." },
  { id: "lei", name: "Sampaguita lei", price: 35, slot: "neck", img: "images/game/wear-lei.png", wear: "images/game/wear-lei.png", note: "Smells nice. Unlike him." }
]

// daily tasks. every day 3 of these get picked
const TASK_POOL = [
  { id: "feed", text: "Feed {name} 2 times", goal: 2, reward: 10 },
  { id: "pet", text: "Pet {name} 5 times", goal: 5, reward: 8 },
  { id: "mud", text: "Take a mud bath", goal: 1, reward: 10 },
  { id: "rinse", text: "Rinse off at the water pump", goal: 1, reward: 8 },
  { id: "scrub", text: "Scrub {name} until sparkly clean", goal: 1, reward: 15 },
  { id: "plow", text: "Plow 1 plot in the rice field", goal: 1, reward: 15 },
  { id: "plant", text: "Plant rice seedlings", goal: 1, reward: 10 },
  { id: "talk", text: "Talk to {name}", goal: 1, reward: 8 }
]

const TAPES = [
  { id: 1, title: "Mud Bath Lo-Fi", side: "A", length: "3:12", note: "For slow afternoons in the wallow. Lots of squelching." },
  { id: 2, title: "Rice Paddy Rain", side: "A", length: "4:40", note: "Rain on the terraces, recorded (eventually) by me." },
  { id: 3, title: "Plow Day Anthem", side: "B", length: "2:05", note: "A pump-up song for long days in the field." },
  { id: 4, title: "Carabao Lullaby", side: "B", length: "5:30", note: "Plays at night when your kalabaw is asleep." }
]

// how a brand new save file starts
function newGame() {
  return {
    name: "",
    coins: 20,
    stats: { hunger: 70, clean: 80, cool: 70, energy: 90, happy: 70 },
    inventory: { grass: 3, straw: 0, kangkong: 1, banana: 0, mango: 0, seeds: 2 },
    owned: [],
    wearing: { head: null, neck: null },
    plowXp: 0,
    plots: [
      { state: "raw", growth: 0 },
      { state: "raw", growth: 0 },
      { state: "raw", growth: 0 },
      { state: "raw", growth: 0 },
      { state: "raw", growth: 0 },
      { state: "raw", growth: 0 }
    ],
    streak: 0,
    daysCared: 0,
    lastDay: "",
    tasks: [],
    counts: {},
    diary: [],
    lastTick: Date.now()
  }
}


// ---------- helpers ----------

// reads something from localStorage, or gives back a backup value
function load(key, backup) {
  const saved = localStorage.getItem(key)
  if (saved === null) return backup
  return JSON.parse(saved)
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// keeps a number between 0 and 100
function clamp(number) {
  if (number > 100) return 100
  if (number < 0) return 0
  return number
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

// carabao grows up based on how many different days you took care of it
function getStage(daysCared) {
  if (daysCared < 3) return { name: "Calf", size: 0.72, next: 3, nextName: "young kalabaw" }
  if (daysCared < 7) return { name: "Young kalabaw", size: 0.86, next: 7, nextName: "grown kalabaw" }
  return { name: "Grown kalabaw", size: 1, next: null, nextName: "" }
}

function getPlowLevel(xp) {
  return Math.floor(xp / 40) + 1
}

// what the carabao is feeling + what it says. most urgent need wins
function getMood(game, weather) {
  const s = game.stats
  const feels = weather ? weather.feelsLikeTemperature?.degrees : 70

  if (weather && !weather.isDaytime) return { key: "sleeping", label: "Sleeping", line: "zzz... (come back in the morning)" }
  if (s.hunger < 25) return { key: "hungry", label: "Hungry", line: "my tummy is rumbling... any kangkong?" }
  if (s.cool < 25 && feels >= 75) return { key: "hot", label: "Overheating", line: "so hot... take me to the mud pls" }
  if (s.clean < 25) return { key: "dirty", label: "Itchy", line: "i'm so crusty. scrub me?" }
  if (s.energy < 20) return { key: "tired", label: "Tired", line: "too tired to plow. nap time?" }
  if (isRaining(weather)) return { key: "rain", label: "Rain mud!", line: "free mud from the sky!! best day ever" }
  if (s.happy >= 80) return { key: "happy", label: "Very happy", line: "life is good. thank u for visiting me" }
  if (feels >= 80) return { key: "warm", label: "Warm", line: "hot today. the mud is calling me." }
  return { key: "okay", label: "Grazing", line: "nice day. munching grass rn." }
}

// [AI ASSISTED BELOW] date helpers for the daily streak
// "2026-12-12" style string for a day, in the user's own time zone
function dayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

function yesterdayKey() {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return dayKey(date)
}

// picks the same 3 tasks for everyone on the same day (so it doesn't change when you reload)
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
