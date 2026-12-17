// sound.jsx = every sound in the game (button taps, moo, splashes, the radio tapes).
// most sound effects are real files in audio/. the ones without a file (pet, scrub, mud)
// and all 4 radio tapes are still made with code (web audio).
//
// to swap in another file: drop it in audio/ and put its path next to the sound's name below,
// like  pet: "audio/moo.mp3". same for the tapes, like  1: "audio/mud-bath-lofi.mp3" (they loop).
// farm.jsx, field.jsx and windows.jsx don't need any changes, they only call playSfx("name") and playTape(id).

// sound files are in audio/ (from Envato Elements, trimmed + made quieter to match. they're credited in the About window)
// null = no file fits yet, so that one is still made with code below
// a list = pick one at random each time (so eating doesn't sound the same every bite)
const SOUND_FILES = {
  click: null,                    // soft tap on buttons (the file version was too loud and annoying, so it's made with code)
  coin: "audio/coin.m4a",         // getting coins
  pet: null,                      // little moo (no moo file yet)
  eat: ["audio/eat-1.m4a", "audio/eat-2.m4a", "audio/eat-3.m4a"],   // crunch crunch
  scrub: null,                    // brush swoosh (no brush file yet)
  sparkle: "audio/sparkle.m4a",   // sparkly clean
  mud: null,                      // mud squelch (no mud file yet)
  splash: "audio/splash.m4a",     // water pump splash
  plow: "audio/plow.m4a",         // plow thud
  oops: "audio/oops.m4a",         // uh oh
  win: "audio/win.m4a",           // finished something big
  bell: "audio/bell.m4a",         // cow bell while walking
  boot: "audio/boot.m4a",         // boot up chime
  crate: "audio/crate.m4a",       // drum roll while a mystery crate spins
  jackpot: "audio/jackpot.m4a",   // rare/legendary unboxing chime
  plant: "audio/plant.m4a",       // seeds scattering when you plant (code version = click)
  buy: "audio/buy.m4a"            // ka-ching when you buy food, seeds or crates (code version = coin)
}

// how loud each sound file plays (1 = full volume slider). the files are a lot louder than the
// code sounds, so these turn them down to match. sounds you hear all the time (click) are the quietest.
// too loud or too quiet? just change the number.
const SFX_VOLUME = {
  eat: 0.37,
  plant: 0.4,
  plow: 0.38,
  splash: 0.55,
  bell: 0.28,
  coin: 0.38,
  sparkle: 0.39,
  oops: 0.29,
  crate: 0.42,
  win: 0.23,
  jackpot: 0.49,
  boot: 0.38,
  buy: 0.37
}

const TAPE_FILES = {
  1: null,   // Mud Bath Lo-Fi
  2: null,   // Rice Paddy Rain
  3: null,   // Plow Day Anthem
  4: null    // Carabao Lullaby
}

// app.jsx keeps these in sync with the settings (sound on/off + volume)
const soundSettings = { muted: false, volume: 0.6 }

// the tape that's playing right now (or null)
let tape = null

// [AI ASSISTED BELOW] web audio api. makes beeps, noise and little songs with code
// instead of sound files. none of this was in class.
let audio = null

function getAudio() {
  if (audio) return audio
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  const ctx = new AudioCtx()
  const master = ctx.createGain()
  master.gain.value = soundSettings.muted ? 0 : soundSettings.volume
  master.connect(ctx.destination)
  audio = { ctx: ctx, master: master, noise: null }
  return audio
}

// browsers block sound until you click something, so wait for that
function canPlaySound() {
  if (soundSettings.muted) return false
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return false
  return true
}

function setSoundSettings(muted, volume) {
  soundSettings.muted = muted
  soundSettings.volume = volume
  if (audio) audio.master.gain.setTargetAtTime(muted ? 0 : volume, audio.ctx.currentTime, 0.05)
  if (tape && tape.el) tape.el.volume = muted ? 0 : volume
}

// midi note number -> frequency (69 = A4 = 440hz)
function noteHz(note) {
  return 440 * Math.pow(2, (note - 69) / 12)
}

// one note. options: freq, at, length, type, volume, slide, filter, out
function tone(o) {
  const a = getAudio()
  const osc = a.ctx.createOscillator()
  const gain = a.ctx.createGain()
  osc.type = o.type || "sine"
  osc.frequency.setValueAtTime(o.freq, o.at)
  if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, o.at + o.length)
  gain.gain.setValueAtTime(0.0001, o.at)
  gain.gain.exponentialRampToValueAtTime(o.volume, o.at + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, o.at + o.length)
  let last = gain
  osc.connect(gain)
  if (o.filter) {
    const filter = a.ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.value = o.filter
    gain.connect(filter)
    last = filter
  }
  last.connect(o.out || a.master)
  osc.start(o.at)
  osc.stop(o.at + o.length + 0.05)
}

// 2 seconds of white noise we can reuse for splashes, scrubbing and rain
function noiseBuffer() {
  const a = getAudio()
  if (a.noise) return a.noise
  const length = a.ctx.sampleRate * 2
  const buffer = a.ctx.createBuffer(1, length, a.ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
  a.noise = buffer
  return buffer
}

// a burst of filtered noise. kind = "lowpass" | "highpass" | "bandpass"
function noise(o) {
  const a = getAudio()
  const source = a.ctx.createBufferSource()
  source.buffer = noiseBuffer()
  const filter = a.ctx.createBiquadFilter()
  filter.type = o.kind || "lowpass"
  filter.frequency.setValueAtTime(o.freq, o.at)
  if (o.slide) filter.frequency.exponentialRampToValueAtTime(o.slide, o.at + o.length)
  const gain = a.ctx.createGain()
  gain.gain.setValueAtTime(0.0001, o.at)
  gain.gain.exponentialRampToValueAtTime(o.volume, o.at + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, o.at + o.length)
  source.connect(filter)
  filter.connect(gain)
  gain.connect(o.out || a.master)
  source.start(o.at, Math.random())
  source.stop(o.at + o.length + 0.05)
}

const lastSfxAt = {}

function playSfx(name, opts) {
  if (!canPlaySound()) return
  const pitch = opts?.pitch || 1

  // keep rapid drag sweeps (plant/plow/splash) from stacking overlapping audio files
  if (name === "plant" || name === "plow" || name === "splash") {
    const nowMs = Date.now()
    if (nowMs - (lastSfxAt[name] || 0) < 75) return
    lastSfxAt[name] = nowMs
  }

  // a real sound file wins if there is one
  if (SOUND_FILES[name]) {
    let file = SOUND_FILES[name]
    if (Array.isArray(file)) file = file[Math.floor(Math.random() * file.length)]
    const sound = new Audio(file)
    sound.volume = soundSettings.volume * (SFX_VOLUME[name] || 1)
    sound.play().catch(() => {})
    return
  }

  const a = getAudio()
  if (!a) return
  if (a.ctx.state === "suspended") a.ctx.resume()
  const t = a.ctx.currentTime + 0.01

  // planting has no code sound of its own, so it uses the click
  if (name === "plant") name = "click"
  // same for buying, it uses the coin sound
  if (name === "buy") name = "coin"

  if (name === "click") {
    // soft low wooden tap. short and quiet since it plays on almost every button
    tone({ freq: 380, at: t, length: 0.045, type: "triangle", volume: 0.07, slide: 240 })
  } else if (name === "coin") {
    tone({ freq: 988, at: t, length: 0.09, type: "square", volume: 0.05, filter: 3000 })
    tone({ freq: 1319, at: t + 0.08, length: 0.22, type: "square", volume: 0.05, filter: 3000 })
  } else if (name === "pet") {
    // soft moo: low buzzy note that slides down (scaled by each carabao's voice pitch)
    tone({ freq: 190 * pitch, at: t, length: 0.55, type: "sawtooth", volume: 0.09, slide: 135 * pitch, filter: 700 })
    tone({ freq: 95 * pitch, at: t, length: 0.55, type: "triangle", volume: 0.08, slide: 70 * pitch })
  } else if (name === "eat") {
    for (let i = 0; i < 3; i++) noise({ at: t + i * 0.16, length: 0.07, volume: 0.2, kind: "bandpass", freq: 1800 })
  } else if (name === "scrub") {
    noise({ at: t, length: 0.12, volume: 0.06, kind: "highpass", freq: 2500, slide: 5000 })
  } else if (name === "sparkle") {
    const notes = [84, 88, 91, 96]
    notes.forEach((n, i) => tone({ freq: noteHz(n), at: t + i * 0.07, length: 0.3, volume: 0.05 }))
  } else if (name === "mud") {
    tone({ freq: 140, at: t, length: 0.3, volume: 0.18, slide: 55 })
    noise({ at: t, length: 0.35, volume: 0.15, kind: "lowpass", freq: 600, slide: 150 })
  } else if (name === "splash") {
    noise({ at: t, length: 0.45, volume: 0.18, kind: "bandpass", freq: 2200, slide: 700 })
  } else if (name === "plow") {
    tone({ freq: 110, at: t, length: 0.14, type: "triangle", volume: 0.2, slide: 50 })
    noise({ at: t, length: 0.12, volume: 0.08, kind: "lowpass", freq: 900 })
  } else if (name === "oops") {
    tone({ freq: 330, at: t, length: 0.25, type: "square", volume: 0.05, slide: 150, filter: 1500 })
  } else if (name === "win") {
    const notes = [72, 76, 79, 84]
    notes.forEach((n, i) => tone({ freq: noteHz(n), at: t + i * 0.1, length: 0.35, type: "square", volume: 0.04, filter: 2500 }))
  } else if (name === "bell") {
    tone({ freq: 1420, at: t, length: 0.6, volume: 0.04 })
    tone({ freq: 2130, at: t, length: 0.4, volume: 0.02 })
  } else if (name === "boot") {
    const notes = [60, 67, 72, 76]
    notes.forEach((n, i) => tone({ freq: noteHz(n), at: t + i * 0.12, length: 1.2, type: "triangle", volume: 0.06 }))
  } else if (name === "crate") {
    tone({ freq: 520, at: t, length: 0.06, type: "square", volume: 0.03, filter: 2200 })
  } else if (name === "jackpot") {
    const notes = [67, 71, 74, 79, 83, 86]
    notes.forEach((n, i) => tone({ freq: noteHz(n), at: t + i * 0.08, length: 0.5, type: "triangle", volume: 0.08 }))
  }
}


// ---------- the 4 radio tapes (little songs that loop forever) ----------

// each song gets called once per step (an 8th note) with the time it should play at
const SONGS = {
  // mud bath lo-fi: warm chords, a lazy arpeggio and a bit of record crackle
  1: {
    bpm: 72,
    start: out => loopNoise(out, "highpass", 6000, 0.012),
    play: (step, at, out, beat) => {
      const chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]
      const chord = chords[Math.floor(step / 8) % 4]
      if (step % 8 === 0) {
        chord.forEach(n => tone({ freq: noteHz(n), at: at, length: beat * 8, type: "triangle", volume: 0.03, filter: 1200, out: out }))
        tone({ freq: noteHz(chord[0] - 12), at: at, length: beat * 3, type: "sine", volume: 0.12, out: out })
      }
      if (step % 8 === 4) tone({ freq: noteHz(chord[0] - 12), at: at, length: beat * 3, type: "sine", volume: 0.09, out: out })
      if ([0, 2, 3, 5, 6].includes(step % 8)) {
        tone({ freq: noteHz(chord[step % 4] + 12), at: at + 0.03, length: 0.5, volume: 0.035, out: out })
      }
    }
  },
  // rice paddy rain: rain noise + random pentatonic plinks
  2: {
    bpm: 60,
    start: out => loopNoise(out, "lowpass", 1600, 0.09),
    play: (step, at, out, beat) => {
      const scale = [69, 72, 74, 76, 79, 81, 84]
      if (Math.random() < 0.35) {
        const n = scale[Math.floor(Math.random() * scale.length)]
        tone({ freq: noteHz(n), at: at, length: 1.4, type: "triangle", volume: 0.04, out: out })
      }
      if (step % 16 === 0) tone({ freq: noteHz(45), at: at, length: beat * 14, type: "sine", volume: 0.06, out: out })
    }
  },
  // plow day anthem: chiptune melody, bass and drums
  3: {
    bpm: 132,
    play: (step, at, out, beat) => {
      const melody = [67, 0, 67, 69, 71, 0, 69, 67, 64, 0, 64, 67, 69, 0, 67, 0,
        67, 0, 67, 69, 71, 0, 74, 72, 71, 0, 69, 0, 67, 0, 0, 0]
      const bass = [43, 43, 48, 48, 40, 40, 43, 43]
      const n = melody[step % 32]
      if (n) tone({ freq: noteHz(n), at: at, length: beat * 0.9, type: "square", volume: 0.03, filter: 2800, out: out })
      if (step % 2 === 0) tone({ freq: noteHz(bass[Math.floor(step / 4) % 8]), at: at, length: beat * 1.6, type: "triangle", volume: 0.1, out: out })
      if (step % 4 === 0) tone({ freq: 120, at: at, length: 0.12, type: "sine", volume: 0.25, slide: 45, out: out })
      noise({ at: at, length: 0.03, volume: step % 2 ? 0.02 : 0.035, kind: "highpass", freq: 7000, out: out })
    }
  },
  // carabao lullaby: slow music box
  4: {
    bpm: 56,
    play: (step, at, out, beat) => {
      const melody = [72, 76, 79, 76, 77, 74, 71, 74, 72, 76, 79, 84, 83, 79, 77, 74]
      const n = melody[step % 16]
      tone({ freq: noteHz(n), at: at, length: 1.6, volume: 0.05, out: out })
      tone({ freq: noteHz(n + 12), at: at, length: 0.8, volume: 0.012, out: out })
      if (step % 4 === 0) tone({ freq: noteHz(n - 24), at: at, length: beat * 4, type: "triangle", volume: 0.05, out: out })
    }
  }
}

// noise that loops forever (rain, crackle). gives back the source so we can stop it
function loopNoise(out, kind, freq, volume) {
  const a = getAudio()
  const source = a.ctx.createBufferSource()
  source.buffer = noiseBuffer()
  source.loop = true
  const filter = a.ctx.createBiquadFilter()
  filter.type = kind
  filter.frequency.value = freq
  const gain = a.ctx.createGain()
  gain.gain.value = volume
  source.connect(filter)
  filter.connect(gain)
  gain.connect(out)
  source.start()
  return source
}

function playTape(id) {
  stopTape()
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return

  // a real song file wins if there is one
  if (TAPE_FILES[id]) {
    const el = new Audio(TAPE_FILES[id])
    el.loop = true
    el.volume = soundSettings.muted ? 0 : soundSettings.volume
    el.play().catch(() => {})
    tape = { id: id, el: el }
    return
  }

  const a = getAudio()
  if (!a) return
  if (a.ctx.state === "suspended") a.ctx.resume()
  const song = SONGS[id]
  const out = a.ctx.createGain()
  out.gain.value = 0.9
  out.connect(a.master)
  const beat = 60 / song.bpm / 2
  let step = 0
  let next = a.ctx.currentTime + 0.1

  // look a little bit ahead and schedule notes right on time
  const timer = setInterval(() => {
    while (next < a.ctx.currentTime + 0.3) {
      song.play(step, next, out, beat)
      step++
      next += beat
    }
  }, 100)

  const extra = song.start ? song.start(out) : null
  tape = { id: id, timer: timer, out: out, extra: extra }
}

function stopTape() {
  if (!tape) return
  if (tape.el) tape.el.pause()
  if (tape.timer) clearInterval(tape.timer)
  if (tape.extra) tape.extra.stop()
  if (tape.out) {
    const a = getAudio()
    const out = tape.out
    out.gain.setTargetAtTime(0, a.ctx.currentTime, 0.08)
    setTimeout(() => out.disconnect(), 600)
  }
  tape = null
}
// [END AI ASSISTED]

// which tape is playing (or null)
function tapePlaying() {
  return tape ? tape.id : null
}
