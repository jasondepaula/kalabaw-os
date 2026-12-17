// art.jsx = crisp pixel svg artwork for mystery crates, gifts, boosts, and extra outfits
// keeps file sizes small and scales cleanly on both phones and desktops.

function RarityTag({ rarity }) {
  const r = RARITIES[rarity] || RARITIES.common
  return (
    <span className={`rarity-tag rarity-${r.id}`} style={{ color: r.color, backgroundColor: r.bg, borderColor: r.color }}>
      {r.label}
    </span>
  )
}

function PixelGraphic({ name, className }) {
  const cls = `pixel-svg ${className || ""}`

  if (name === "gift") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="4" y="1" width="3" height="2" fill="#e63946" />
        <rect x="9" y="1" width="3" height="2" fill="#e63946" />
        <rect x="2" y="3" width="12" height="3" fill="#ffe600" />
        <rect x="3" y="6" width="10" height="8" fill="#fff3cf" />
        <rect x="7" y="3" width="2" height="11" fill="#e63946" />
        <rect x="2" y="3" width="12" height="1" fill="#2b1a0e" />
        <rect x="2" y="6" width="12" height="1" fill="#2b1a0e" />
        <rect x="3" y="14" width="10" height="1" fill="#2b1a0e" />
        <rect x="2" y="3" width="1" height="11" fill="#2b1a0e" />
        <rect x="13" y="3" width="1" height="11" fill="#2b1a0e" />
      </svg>
    )
  }

  if (name === "crate_seed" || name === "crate") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="2" y="2" width="12" height="12" fill="#8f5d2f" />
        <rect x="3" y="3" width="10" height="10" fill="#c78e4d" />
        <rect x="2" y="6" width="12" height="4" fill="#556b2f" />
        <rect x="7" y="3" width="2" height="10" fill="#556b2f" />
        <rect x="6" y="7" width="4" height="2" fill="#9be564" />
        <rect x="2" y="2" width="12" height="1" fill="#2b1a0e" />
        <rect x="2" y="13" width="12" height="1" fill="#2b1a0e" />
      </svg>
    )
  }

  if (name === "crate_hat") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="2" y="3" width="12" height="11" fill="#5c3688" />
        <rect x="3" y="4" width="10" height="9" fill="#824fc2" />
        <rect x="2" y="7" width="12" height="2" fill="#ffd23f" />
        <rect x="7" y="6" width="2" height="4" fill="#ffe600" />
        <rect x="2" y="3" width="12" height="1" fill="#2b1a0e" />
        <rect x="2" y="13" width="12" height="1" fill="#2b1a0e" />
      </svg>
    )
  }

  if (name === "crate_gold") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="4" y="1" width="3" height="2" fill="#ff3b47" />
        <rect x="9" y="1" width="3" height="2" fill="#ff3b47" />
        <rect x="1" y="3" width="14" height="11" fill="#d98e04" />
        <rect x="2" y="4" width="12" height="9" fill="#ffd93b" />
        <rect x="7" y="3" width="2" height="11" fill="#ff3b47" />
        <rect x="1" y="7" width="14" height="2" fill="#ff3b47" />
        <rect x="3" y="5" width="2" height="1" fill="#ffffff" />
        <rect x="1" y="3" width="14" height="1" fill="#2b1a0e" />
        <rect x="1" y="13" width="14" height="1" fill="#2b1a0e" />
      </svg>
    )
  }

  if (name === "bolt") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <polygon points="9,1 4,9 8,9 7,15 12,7 8,7" fill="#ffe600" stroke="#2b1a0e" strokeWidth="1" />
      </svg>
    )
  }

  if (name === "clover") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="4" y="3" width="3" height="4" fill="#3bb24a" />
        <rect x="9" y="3" width="3" height="4" fill="#3bb24a" />
        <rect x="3" y="7" width="4" height="3" fill="#2c8f39" />
        <rect x="9" y="7" width="4" height="3" fill="#2c8f39" />
        <rect x="6" y="6" width="4" height="4" fill="#9be564" />
        <rect x="7" y="10" width="2" height="5" fill="#1e6627" />
      </svg>
    )
  }

  if (name === "lock") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="5" y="2" width="6" height="5" fill="none" stroke="#d98e04" strokeWidth="2" />
        <rect x="3" y="6" width="10" height="8" fill="#f7b731" stroke="#2b1a0e" strokeWidth="1" />
        <rect x="7" y="9" width="2" height="3" fill="#2b1a0e" />
      </svg>
    )
  }

  if (name === "mailbox") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="7" y="9" width="2" height="6" fill="#6b4423" />
        <rect x="3" y="4" width="10" height="6" fill="#3e64ff" />
        <rect x="4" y="3" width="8" height="2" fill="#5e84ff" />
        <rect x="4" y="6" width="3" height="1" fill="#ffffff" />
        <rect x="11" y="2" width="2" height="4" fill="#ff3b47" />
        <rect x="11" y="2" width="3" height="2" fill="#ff3b47" />
      </svg>
    )
  }

  if (name === "crown") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="2" y="10" width="12" height="3" fill="#e09f00" />
        <rect x="2" y="5" width="2" height="6" fill="#ffe600" />
        <rect x="7" y="3" width="2" height="8" fill="#ffe600" />
        <rect x="12" y="5" width="2" height="6" fill="#ffe600" />
        <rect x="4" y="7" width="8" height="4" fill="#ffd000" />
        <rect x="7" y="10" width="2" height="2" fill="#e63946" />
        <rect x="2" y="13" width="12" height="1" fill="#2b1a0e" />
      </svg>
    )
  }

  if (name === "ball") {
    return (
      <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="4" y="1" width="4" height="10" fill="#2b1a0e" />
        <rect x="2" y="2" width="8" height="8" fill="#2b1a0e" />
        <rect x="1" y="4" width="10" height="4" fill="#2b1a0e" />
        <rect x="4" y="2" width="4" height="8" fill="#d6b06a" />
        <rect x="2" y="3" width="8" height="6" fill="#d6b06a" />
        <rect x="2" y="4" width="8" height="4" fill="#d6b06a" />
        <rect x="3" y="3" width="2" height="2" fill="#fff2cf" />
        <rect x="5" y="2" width="2" height="8" fill="#9e6c32" />
        <rect x="2" y="5" width="8" height="2" fill="#9e6c32" />
        <rect x="3" y="8" width="6" height="1" fill="#7c5222" />
      </svg>
    )
  }

  if (name === "sun") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="7" y="0" width="2" height="2" fill="#ffbe2e" />
        <rect x="7" y="14" width="2" height="2" fill="#ffbe2e" />
        <rect x="0" y="7" width="2" height="2" fill="#ffbe2e" />
        <rect x="14" y="7" width="2" height="2" fill="#ffbe2e" />
        <rect x="2" y="2" width="2" height="2" fill="#ffd84a" />
        <rect x="12" y="2" width="2" height="2" fill="#ffd84a" />
        <rect x="2" y="12" width="2" height="2" fill="#ffd84a" />
        <rect x="12" y="12" width="2" height="2" fill="#ffd84a" />
        <rect x="5" y="3" width="6" height="10" fill="#ffbe2e" />
        <rect x="3" y="5" width="10" height="6" fill="#ffbe2e" />
        <rect x="4" y="4" width="8" height="8" fill="#ffd84a" />
        <rect x="6" y="5" width="4" height="5" fill="#fff8c8" />
      </svg>
    )
  }

  if (name === "moon") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="5" y="2" width="6" height="2" fill="#f4f0d4" />
        <rect x="3" y="4" width="6" height="2" fill="#f4f0d4" />
        <rect x="2" y="6" width="5" height="4" fill="#f4f0d4" />
        <rect x="3" y="10" width="6" height="2" fill="#f4f0d4" />
        <rect x="5" y="12" width="6" height="2" fill="#f4f0d4" />
        <rect x="11" y="3" width="2" height="2" fill="#d8d1a8" />
        <rect x="11" y="11" width="2" height="2" fill="#d8d1a8" />
        <rect x="3" y="6" width="2" height="4" fill="#fffbe8" />
      </svg>
    )
  }

  if (name === "cloud") {
    return (
      <svg viewBox="0 0 24 12" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="6" y="2" width="6" height="2" fill="var(--cloud-main, #ffffff)" />
        <rect x="4" y="4" width="11" height="2" fill="var(--cloud-main, #ffffff)" />
        <rect x="14" y="3" width="5" height="3" fill="var(--cloud-main, #ffffff)" />
        <rect x="2" y="6" width="20" height="3" fill="var(--cloud-main, #ffffff)" />
        <rect x="3" y="9" width="18" height="2" fill="var(--cloud-shade, #dce7f0)" />
      </svg>
    )
  }

  if (name === "bell") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="7" y="1" width="2" height="2" fill="#8f5d2f" />
        <rect x="5" y="3" width="6" height="2" fill="#ffe600" />
        <rect x="4" y="5" width="8" height="5" fill="#ffd23f" />
        <rect x="3" y="10" width="10" height="2" fill="#d98e04" />
        <rect x="7" y="12" width="2" height="2" fill="#2b1a0e" />
        <rect x="5" y="5" width="2" height="4" fill="#fff7b8" />
      </svg>
    )
  }

  if (name === "dream") {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
        <rect x="5" y="2" width="6" height="2" fill="#ffffff" />
        <rect x="3" y="4" width="10" height="6" fill="#ffffff" />
        <rect x="2" y="5" width="12" height="4" fill="#ffffff" />
        <rect x="4" y="9" width="8" height="2" fill="#dce7f0" />
        <rect x="7" y="4" width="2" height="4" fill="#7052b8" />
        <rect x="6" y="5" width="4" height="2" fill="#7052b8" />
        <rect x="7" y="5" width="2" height="2" fill="#ffe600" />
        <rect x="4" y="12" width="2" height="2" fill="#ffffff" />
        <rect x="2" y="14" width="2" height="1" fill="#ffffff" />
      </svg>
    )
  }

  // default coin / generic
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={cls} aria-hidden="true">
      <rect x="4" y="2" width="8" height="12" fill="#f2b705" />
      <rect x="2" y="4" width="12" height="8" fill="#ffe600" />
      <rect x="5" y="4" width="6" height="8" fill="#ffd000" />
      <rect x="7" y="5" width="2" height="6" fill="#fff7b8" />
    </svg>
  )
}

// every outfit icon (store, closet, crates). the pixel art comes from mockups/pixel-carabao
// (on the carabao itself, farm.jsx uses the matching see-through layers in images/game/wear/)
function OutfitArt({ outfit, className }) {
  if (!outfit) return null
  return <img src={`images/game/wear/${outfit.id}.png`} alt="" className={`pixel pixel-outfit ${className || ""}`} draggable="false" />
}
