// rewards.jsx = Roblox-inspired retention & gacha screens inside Win98 chrome:
// 1. Free gifts (6-card session timer grid with sunbursts + claim popups)
// 2. Daily reward (7-day login streak ladder)
// 3. Mystery crates (spinner roulette, pity tracker, transparent odds, buy with coins)
// 4. Almanac (collection index across all 18 cosmetics & 10 crops)

function formatClockSec(sec) {
  const s = Math.max(0, Math.ceil(sec))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${m}:${rem < 10 ? "0" + rem : rem}`
}

function GiftsModal({
  game,
  tab,
  onTab,
  spinning,
  spinResult,
  onClaimPlayGift,
  onResetPlayRound,
  onClaimDaily,
  onBuyCrate,
  onOpenCrate,
  onEquipOutfit,
  onClose
}) {
  // dev menu: see DEV_ACTIONS entries in dev.jsx
  const today = dayKey(getNow())
  const playSec = game.playGifts?.seconds || 0
  const claimed = game.playGifts?.claimed || []
  const allPlayDone = claimed.length >= PLAYTIME_GIFTS.length
  const dailyDone = game.dailyClaimDay === today
  const streakDay = ((Math.max(1, game.streak) - 1) % 7) + 1
  const totalCrates = getTotalCrates(game)
  const mult = getMultipliers(game)

  const tabs = [
    { id: "free", label: "Free gifts", icon: "images/icons/sun.png" },
    { id: "daily", label: "Daily reward", icon: "images/icons/check.png" },
    { id: "crates", label: totalCrates > 0 ? `Boxes (${totalCrates})` : "Boxes", icon: "images/icons/coin.png" },
    { id: "almanac", label: "Index", icon: "images/icons/book.png" }
  ]

  return (
    <Modal id="gifts" title="Gifts - Rewards & Mystery Crates" icon="images/icons/heart.png" onClose={onClose} className="gifts-modal">
      <div className="gifts-banner">
        <div className="gifts-title-row">
          <div className="gifts-title-left">
            <PixelGraphic name="gift" className="gifts-hero-icon" />
            <div>
              <strong>Playtime gifts &amp; crates</strong>
              <p className="gifts-sub">Stay to unlock timed gifts, roll rarity crates &amp; grow faster!</p>
            </div>
          </div>
          <button
            className={`btn btn-small daily-shortcut ${!dailyDone ? "btn-yellow is-pulsing" : ""}`}
            onClick={() => { onTab("daily"); playSfx("click") }}
          >
            Daily reward {!dailyDone && <span className="pill-dot">!</span>}
          </button>
        </div>

        {(mult.coinsActive || mult.growthActive || mult.luckActive) && (
          <div className="gifts-active-bar">
            {mult.coinsActive && <span className="buff-pill"><PixelGraphic name="bolt" />2x Coins ({formatClockSec(((game.boosts?.coinsUntil || 0) - Date.now()) / 1000)})</span>}
            {mult.growthActive && <span className="buff-pill"><PixelGraphic name="clover" />2x Growth ({formatClockSec(((game.boosts?.growthUntil || 0) - Date.now()) / 1000)})</span>}
            {mult.luckActive && <span className="buff-pill"><PixelGraphic name="clover" />2x Luck ({formatClockSec(((game.boosts?.luckUntil || 0) - Date.now()) / 1000)})</span>}
          </div>
        )}
      </div>

      <Tabs tabs={tabs} active={tab} onChange={onTab} label="Reward sections" />

      <div className="tab-page" role="tabpanel" id={`page-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "free" && (
          <>
            <div className="gifts-meta">
              <span>Round {game.playGifts?.round || 1}: gifts unlock automatically while this page is open.</span>
              <span className="gifts-clock-chip">Time here: {formatClockSec(playSec)}</span>
            </div>

            {/* [AI ASSISTED BELOW] 3x2 grid for the 6 Roblox-style playtime gift cards */}
            <div className="playgift-grid">
              {PLAYTIME_GIFTS.map(gift => {
                const isClaimed = claimed.includes(gift.id)
                const ready = playSec >= gift.sec
                const left = Math.max(0, gift.sec - playSec)
                const r = RARITIES[gift.rarity] || RARITIES.common
                return (
                  <button
                    key={gift.id}
                    type="button"
                    className={`playgift-card rarity-${gift.rarity} ${isClaimed ? "is-claimed" : ""} ${ready && !isClaimed ? "is-ready" : ""}`}
                    style={{ "--r-color": r.color, "--r-bg": r.bg }}
                    disabled={isClaimed || !ready}
                    onClick={() => onClaimPlayGift(gift)}
                  >
                    <span className="playgift-top">
                      <span className="playgift-timer">{isClaimed ? "Claimed" : (ready ? "Ready!" : formatClockSec(left))}</span>
                      {!ready && !isClaimed && <span className="playgift-lock"><PixelGraphic name="lock" /></span>}
                    </span>
                    <span className="playgift-sunburst" aria-hidden="true"></span>
                    <span className="playgift-art"><PixelGraphic name={gift.icon} /></span>
                    <strong className="playgift-name">{gift.label}</strong>
                    <span className="playgift-sub">{gift.sub}</span>
                  </button>
                )
              })}
            </div>
            {/* [END AI ASSISTED] */}

            {allPlayDone && (
              <div className="gifts-round-done">
                <p>All 6 free gifts claimed today! Come back tomorrow for a fresh ladder.</p>
              </div>
            )}
          </>
        )}

        {tab === "daily" && (
          <>
            <div className="gifts-meta">
              <span>Streak: <strong>{game.streak}</strong> {game.streak === 1 ? "day" : "days"} in a row! Miss a day and the ladder resets.</span>
              {!dailyDone ? (
                <button className="btn btn-yellow btn-small" onClick={() => onClaimDaily(streakDay)}>Claim Day {streakDay}</button>
              ) : (
                <span className="task-claimed">Day {streakDay} claimed today!</span>
              )}
            </div>

            {/* [AI ASSISTED BELOW] responsive grid for 7-day login streak cards */}
            <div className="daily-grid">
              {DAILY_REWARDS.map(item => {
                const done = item.day < streakDay || (item.day === streakDay && dailyDone)
                const isToday = item.day === streakDay && !dailyDone
                const r = RARITIES[item.rarity] || RARITIES.common
                return (
                  <div
                    key={item.day}
                    className={`daily-card ${done ? "is-claimed" : ""} ${isToday ? "is-ready" : ""}`}
                    style={{ "--r-color": r.color, "--r-bg": r.bg }}
                  >
                    <div className="daily-card-head">
                      <strong>Day {item.day}</strong>
                      <RarityTag rarity={item.rarity} />
                    </div>
                    <div className="daily-card-icon"><PixelGraphic name={item.icon} /></div>
                    <strong className="daily-card-title">{item.title}</strong>
                    <span className="daily-card-sub">{item.sub}</span>
                    {isToday && (
                      <button className="btn btn-yellow btn-small daily-claim-btn" onClick={() => onClaimDaily(streakDay)}>Claim!</button>
                    )}
                    {done && <span className="daily-done-tag">Got it</span>}
                  </div>
                )
              })}
            </div>
            {/* [END AI ASSISTED] */}
          </>
        )}

        {tab === "crates" && (
          <>
            <div className="pity-panel">
              <div className="pity-row">
                <span>Rare+ pity guarantee: <strong>{Math.min(6, (game.pity?.rare || 0) + 1)}/6</strong></span>
                <span className="xp-bar"><span style={{ width: `${Math.min(100, (((game.pity?.rare || 0) + 1) / 6) * 100)}%` }}></span></span>
              </div>
              <div className="pity-row">
                <span>Legendary pity: <strong>{Math.min(18, (game.pity?.legendary || 0) + 1)}/18</strong></span>
                <span className="xp-bar"><span style={{ width: `${Math.min(100, (((game.pity?.legendary || 0) + 1) / 18) * 100)}%` }}></span></span>
              </div>
              <p className="pity-note">Current luck power: <strong>{mult.luck.toFixed(2)}x</strong> (boosts Rare, Epic &amp; Legendary odds)</p>
            </div>

            {spinning && (
              <div className={`crate-stage is-spinning rarity-${spinning.targetRarity}`}>
                <p className="crate-stage-title">Opening {spinning.crateName}...</p>
                <div className="spin-window">
                  <div className="spin-marker" aria-hidden="true"></div>
                  <div className="spin-reel">
                    {spinning.strip.map((slot, i) => (
                      <div key={i} className={`spin-cell rarity-${slot.rarity}`}>
                        {slot.outfit ? <OutfitArt outfit={slot.outfit} /> : <img src={slot.img} alt="" className="pixel" />}
                        <span>{slot.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!spinning && spinResult && (
              <div className={`crate-result rarity-${spinResult.rarity}`}>
                <div className="crate-result-head">
                  <RarityTag rarity={spinResult.rarity} />
                  <strong>You unboxed: {spinResult.headline}!</strong>
                </div>
                <div className="crate-result-items">
                  {spinResult.items.map((drop, i) => (
                    <div key={i} className="crate-drop-chip">
                      {drop.outfit ? <OutfitArt outfit={drop.outfit} /> : <img src={drop.img || "images/icons/coin.png"} alt="" className="pixel" />}
                      <div>
                        <strong>{drop.label}</strong>
                        <span>{drop.sub}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="crate-result-actions">
                  {spinResult.equipOutfit && (
                    <button className="btn btn-yellow btn-small" onClick={() => onEquipOutfit(spinResult.equipOutfit)}>Wear {spinResult.equipOutfit.name}</button>
                  )}
                  <span className="pity-note">{spinResult.subnote}</span>
                </div>
              </div>
            )}

            <ul className="crate-list">
              {CRATES.map(crate => {
                const owned = game.crates?.[crate.id] || 0
                return (
                  <li key={crate.id} className="crate-row">
                    <div className="crate-icon-wrap"><PixelGraphic name={crate.icon} /></div>
                    <div className="crate-info">
                      <strong>{crate.name} <span className="crate-owned">You have: {owned}</span></strong>
                      <p>{crate.note}</p>
                      <p className="crate-odds">
                        Drop rates: {RARITY_ORDER.filter(r => crate.weights[r] > 0).map(r => `${crate.weights[r]}% ${RARITIES[r].label}`).join(", ")}
                      </p>
                    </div>
                    <div className="crate-btns">
                      <button
                        className="btn btn-small btn-yellow"
                        disabled={owned <= 0 || Boolean(spinning)}
                        onClick={() => onOpenCrate(crate.id)}
                      >
                        Open ({owned})
                      </button>
                      <button
                        className="btn btn-small"
                        disabled={game.coins < crate.price || Boolean(spinning)}
                        onClick={() => onBuyCrate(crate.id)}
                      >
                        Buy <img src="images/icons/coin.png" alt="" className="pixel btn-coin" />{crate.price}
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}

        {tab === "almanac" && (
          <>
            <p className="almanac-bonus">
              Collection index bonus: <strong>+{Math.round((Math.floor((game.owned?.length || 0) / 5) + Math.floor((game.collection?.crops?.length || 0) / 4)) * 5)}%</strong> permanent coins (unlock every 5 outfits &amp; 4 crops!)
            </p>

            <h3 className="today-heading">Outfits wardrobe ({game.owned?.length || 0} / {OUTFITS.length})</h3>
            {/* [AI ASSISTED BELOW] responsive grid for cosmetic collection index */}
            <ul className="index-grid">
              {OUTFITS.map(outfit => {
                const has = (game.owned || []).includes(outfit.id)
                const wearing = game.wearing?.[outfit.slot] === outfit.id
                const r = RARITIES[outfit.rarity] || RARITIES.common
                return (
                  <li key={outfit.id} className={`index-card ${has ? "is-owned" : "is-locked"} rarity-${outfit.rarity}`}
                    style={has ? { "--r-color": r.color, "--r-bg": r.bg } : undefined}>
                    <div className="index-art">
                      {has ? <OutfitArt outfit={outfit} /> : <span className="stamp-ghost">?</span>}
                    </div>
                    <RarityTag rarity={outfit.rarity} />
                    <strong>{has ? outfit.name : "???"}</strong>
                    <span>{has ? outfit.perk : (outfit.crateOnly ? "Crate drop!" : `Store (${outfit.price}c)`)}</span>
                    {has && (
                      <button className="btn btn-small" onClick={() => onEquipOutfit(outfit)}>{wearing ? "Equipped" : "Wear"}</button>
                    )}
                  </li>
                )
              })}
            </ul>

            <h3 className="today-heading">Crop seed almanac ({game.collection?.crops?.length || 0} / {CROPS.length})</h3>
            <ul className="index-grid">
              {CROPS.map(crop => {
                const got = (game.collection?.crops || []).includes(crop.id)
                const r = RARITIES[crop.rarity] || RARITIES.common
                return (
                  <li key={crop.id} className={`index-card ${got ? "is-owned" : "is-locked"} rarity-${crop.rarity}`}
                    style={got ? { "--r-color": r.color, "--r-bg": r.bg } : undefined}>
                    <div className="index-art"><img src={crop.img} alt="" className="pixel" /></div>
                    <RarityTag rarity={crop.rarity} />
                    <strong>{crop.name}</strong>
                    <span>{crop.crateOnly ? "Crate / Mail drop" : `Store ${crop.price}c`} &rarr; +{crop.coins}c</span>
                  </li>
                )
              })}
            </ul>
            {/* [END AI ASSISTED] */}
          </>
        )}
      </div>
    </Modal>
  )
}

function ClosetModal({ game, onToggleOutfit, onClearAll, onOpenBoxes, onOpenStore, onClose }) {
  const [slotFilter, setSlotFilter] = React.useState("all")
  const petName = game.name || "your kalabaw"
  const owned = game.owned || []
  const wearing = game.wearing || {}
  const slots = ["head", "face", "neck", "back"]
  const totalBoxes = getTotalCrates(game) + (game.mail?.length || 0)

  let coinPct = 0
  let cropPct = 0
  let luckPct = 0
  for (const slot of slots) {
    const o = wearing[slot] ? OUTFITS.find(x => x.id === wearing[slot]) : null
    if (!o) continue
    coinPct += Math.round((o.coinMult || 0) * 100)
    cropPct += Math.round((o.cropMult || 0) * 100)
    luckPct += Math.round((o.luckBonus || 0) * 100)
  }

  const visibleOutfits = OUTFITS
    .filter(o => slotFilter === "all" || o.slot === slotFilter)
    .sort((a, b) => Number(owned.includes(b.id)) - Number(owned.includes(a.id)))

  return (
    <Modal id="closet" title={`Closet - Dress up ${petName}`} icon="images/game/shop-salakot.png" onClose={onClose} className="closet-modal">
      <div className="closet-hero">
        <div className="tryon-stage closet-stage">
          <div className="tryon-figure">
            <CarabaoFigure age={getStage(game.daysCared).age} coat={game.look?.coat} poseName="stand" wearing={wearing} dirt={0} foam={0} />
          </div>
        </div>
        <div className="closet-hero-info">
          <p><strong>Owned outfits:</strong> {owned.length} / {OUTFITS.length}</p>
          <p className="closet-bonuses">
            Outfit bonuses: <strong>+{coinPct}% coins</strong>, <strong>+{cropPct}% crop speed</strong>, <strong>+{luckPct}% luck</strong>
          </p>
          <div className="wear-slots">
            {slots.map(slot => {
              const item = wearing[slot] ? OUTFITS.find(o => o.id === wearing[slot]) : null
              return (
                <span key={slot} className="wear-slot-chip">
                  <strong>{slot}:</strong> {item ? item.name : "none"}
                  {item && <button type="button" className="slot-clear" onClick={() => onToggleOutfit(item)} aria-label={`Take off ${item.name}`}>×</button>}
                </span>
              )
            })}
          </div>
          <div className="closet-hero-btns">
            <button type="button" className="btn btn-small" onClick={onClearAll} disabled={!slots.some(s => wearing[s])}>Take off all</button>
            <button type="button" className="btn btn-small btn-yellow" onClick={onOpenBoxes}>Open boxes ({totalBoxes})</button>
            <button type="button" className="btn btn-small" onClick={onOpenStore}>Store</button>
          </div>
        </div>
      </div>

      <div className="closet-filters" role="tablist" aria-label="Filter closet by slot">
        {["all", ...slots].map(s => (
          <button
            key={s}
            type="button"
            className={`btn btn-small ${slotFilter === s ? "btn-yellow" : ""}`}
            onClick={() => { setSlotFilter(s); playSfx("click") }}
          >
            {s === "all" ? "All slots" : s[0].toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {/* [AI ASSISTED BELOW] responsive grid for 1-click wardrobe cards */}
      <ul className="closet-grid">
        {visibleOutfits.map(outfit => {
          const has = owned.includes(outfit.id)
          const isWearing = wearing[outfit.slot] === outfit.id
          return (
            <li key={outfit.id} className={`closet-card ${has ? "is-owned" : "is-locked"} ${isWearing ? "is-wearing" : ""} rarity-${outfit.rarity}`}>
              <div className="closet-art"><OutfitArt outfit={outfit} /></div>
              <RarityTag rarity={outfit.rarity} />
              <strong>{outfit.name}</strong>
              <span className="closet-slot">[{outfit.slot}] {outfit.perk}</span>
              {has ? (
                <button type="button" className={`btn btn-small ${isWearing ? "" : "btn-yellow"}`} onClick={() => onToggleOutfit(outfit)}>
                  {isWearing ? "Take off" : "Wear"}
                </button>
              ) : (
                <button type="button" className="btn btn-small" onClick={outfit.crateOnly ? onOpenBoxes : onOpenStore}>
                  {outfit.crateOnly ? "Mystery box" : `${outfit.price}c in Store`}
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {/* [END AI ASSISTED] */}
    </Modal>
  )
}
