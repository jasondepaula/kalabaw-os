// store.jsx = the sari-sari store + habitat upgrades + multi-slot wardrobe!

function getDeal(today) {
  const list = FOODS.filter(f => !f.seasonal)
  let total = 0
  for (const letter of today) total += letter.charCodeAt(0)
  return list[total % list.length].id
}

function ShopRow({ item, subtext, isFood, price, isDeal, count, canBuy, onBuy, rarity }) {
  return (
    <li className={isDeal ? "shop-row is-deal" : "shop-row"}>
      <img src={item.img} alt="" className="pixel shop-img" />
      <div className="shop-text">
        <strong>
          {item.name}
          {rarity && <> <RarityTag rarity={rarity} /></>}
          {isDeal && <span className="deal-tag">Half off today</span>}
        </strong>
        <span>{subtext || item.note}</span>
        {isFood && <span className="shop-stats">+{item.hunger} hunger, +{item.happy} happy</span>}
      </div>
      <span className="shop-owned">x{count}</span>
      <span className="price">
        {isDeal && <s>{item.price}</s>}
        <img src="images/icons/coin.png" alt="" className="pixel" />{price}
      </span>
      <button className="btn btn-small" onClick={onBuy} disabled={!canBuy}>Buy</button>
    </li>
  )
}

// dev menu: see DEV_ACTIONS entries in dev.jsx
function Store({ game, startTab, tryOn, onTryOn, onUpdate, onStamp, onUpgrade, onOpenGifts, onOpenCloset, onPlaceDecor, onClose }) {
  const today = dayKey(getNow())
  const dealId = getDeal(today)
  const deal = FOODS.find(f => f.id === dealId)
  const p = pronounsFor(game)
  const petName = game.name || "your kalabaw"
  const [tab, setTab] = React.useState(startTab || "food")
  const season = getSeason(getNow())
  const [message, setMessage] = React.useState(`Bili na! ${deal.name} is half off today.`)

  function priceOf(item) {
    if (item.id === dealId) return Math.ceil(item.price / 2)
    return item.price
  }

  function buy(itemId, itemName, price) {
    if (game.coins < price) {
      setMessage(`You need ${price - game.coins} more coins for that. Try farming!`)
      return
    }
    onUpdate(g => ({
      coins: g.coins - price,
      inventory: { ...g.inventory, [itemId]: (g.inventory[itemId] || 0) + 1 }
    }))
    playSfx("buy")
    setMessage(`Salamat! One ${itemName.toLowerCase()}.`)
  }

  function buyOutfit(outfit) {
    if (game.coins < outfit.price) {
      setMessage(`You need ${outfit.price - game.coins} more coins for the ${outfit.name.toLowerCase()}.`)
      return
    }
    onUpdate(g => ({
      coins: g.coins - outfit.price,
      owned: [...g.owned, outfit.id],
      wearing: { ...g.wearing, [outfit.slot]: outfit.id },
      diary: addDiary(g, `got a new ${outfit.name.toLowerCase()} today. i look so good.`)
    }))
    onTryOn(null)
    onStamp("dressed_up")
    playSfx("win")
    setMessage(`Bagay sa ${p.them === "them" ? "kanila" : "kanya"}! (It suits ${p.them}!)`)
  }

  function toggleWear(outfit) {
    const isOn = game.wearing[outfit.slot] === outfit.id
    onUpdate(g => ({ wearing: { ...g.wearing, [outfit.slot]: isOn ? null : outfit.id } }))
    if (!isOn) onStamp("dressed_up")
    playSfx("click")
  }

  function buyDecor(item) {
    if (game.coins < item.price) {
      setMessage(`You need ${item.price - game.coins} more coins for the ${item.name.toLowerCase()}.`)
      return
    }
    onUpdate(g => ({
      coins: g.coins - item.price,
      decor: { ...g.decor, owned: { ...g.decor.owned, [item.id]: (g.decor.owned?.[item.id] || 0) + 1 } }
    }))
    playSfx("win")
    setMessage(`Salamat! Tap "Place in yard" to put the ${item.name.toLowerCase()} somewhere.`)
  }

  function tryOutfit(outfit) {
    const trying = tryOn && tryOn[outfit.slot] === outfit.id
    onTryOn(trying ? null : { [outfit.slot]: outfit.id })
    if (!trying) setMessage(`Ooh, the ${outfit.name.toLowerCase()}! Take a look at ${petName}.`)
  }

  function buyBackdrop(region) {
    if (game.coins < region.price) {
      setMessage(`You need ${region.price - game.coins} more coins to visit ${region.place}!`)
      return
    }
    onUpdate(g => {
      const sc = g.scenery || { owned: ["ph"], active: "ph", style: "photo" }
      const owned = sc.owned.includes(region.id) ? sc.owned : [...sc.owned, region.id]
      return {
        coins: g.coins - region.price,
        scenery: { ...sc, owned, active: region.id },
        diary: addDiary(g, `packed our bags and traveled to ${region.name.toLowerCase()} (${region.place})!!`)
      }
    })
    if (region.id !== "ph") onStamp("world_traveler")
    playSfx("jackpot")
    setMessage(`Welcome to ${region.place}! Both Photo-pixel and Pixel Grid styles are unlocked!`)
  }

  function selectBackdrop(region) {
    onUpdate(g => ({
      scenery: { ...(g.scenery || { owned: ["ph"], active: "ph", style: "photo" }), active: region.id }
    }))
    if (region.id !== "ph") onStamp("world_traveler")
    playSfx("click")
    setMessage(`Set yard scenery to ${region.name} (${region.place})!`)
  }

  function setBackdropStyle(style) {
    onUpdate(g => ({
      scenery: { ...(g.scenery || { owned: ["ph"], active: "ph", style: "photo" }), style }
    }))
    playSfx("click")
    setMessage(style === "pixel" ? "Switched scenery to pure Code-drawn Pixel Grid!" : "Switched scenery to classic Photo-pixel Collage!")
  }

  const tabs = [
    { id: "food", label: "Food", icon: "images/icons/grass.png" },
    { id: "farm", label: "Farm", icon: "images/game/shop-seeds.png" },
    { id: "outfits", label: "Outfits", icon: "images/game/shop-salakot.png" },
    { id: "decor", label: "Decor", icon: "images/game/pixel-decor-santan.png" },
    { id: "scenery", label: "Scenery", icon: "images/favicon.png" },
    { id: "upgrades", label: "Upgrades", icon: "images/game/pixel-mud-pit.png" }
  ]
  const preview = tryOn ? { ...game.wearing, ...tryOn } : game.wearing
  const storeCrops = CROPS.filter(c => !c.crateOnly)

  return (
    <Modal id="store" title="Tindahan - Sari-sari Store" icon="images/icons/coin.png" onClose={onClose} className="store-modal">
      <div className="store-scene">
        <img src="images/game/farm-bg-pixel.png" alt="" className="pixel scene-bg" />
        <img src="images/game/pixel-sari-stall.png" alt="A little sari-sari store stand in the rice field" className="pixel store-stall" />
        <p className="speech store-speech" aria-live="polite">{message}</p>
        <span className="wallet-chip"><img src="images/icons/coin.png" alt="" className="pixel" />{game.coins}</span>
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} label="Store sections" />

      <div className="tab-page" role="tabpanel" id={`page-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "food" && (
          <ul className="shop-list">
            {FOODS.filter(food => !food.seasonal || season.pasko).map(food => (
              <ShopRow key={food.id} item={food} isFood={true} price={priceOf(food)} isDeal={food.id === dealId}
                count={game.inventory[food.id] || 0} canBuy={game.coins >= priceOf(food)} onBuy={() => buy(food.id, food.name, priceOf(food))} />
            ))}
          </ul>
        )}

        {tab === "farm" && (
          <>
            <ul className="shop-list">
              {storeCrops.map(crop => (
                <ShopRow key={crop.id} item={{ ...crop, name: crop.seedName }} rarity={crop.rarity} subtext={crop.note} isFood={false} price={crop.price} isDeal={false}
                  count={game.inventory[crop.seedKey] || 0} canBuy={game.coins >= crop.price} onBuy={() => buy(crop.seedKey, crop.seedName, crop.price)} />
              ))}
            </ul>
            <div className="crate-promo">
              <span>Want Epic Ube or Legendary Pearl Palay (+320c) seeds?</span>
              <button className="btn btn-small btn-yellow" onClick={() => onOpenGifts("crates")}>Roll Seed Crates</button>
            </div>
          </>
        )}

        {tab === "outfits" && (
          <>
            <div className="tryon">
              <div className="tryon-stage">
                <div className="tryon-figure">
                  <CarabaoFigure age={getStage(game.daysCared).age} coat={game.look?.coat} poseName="stand" wearing={preview} dirt={0} foam={0} />
                </div>
              </div>
              <div className="tryon-side">
                <p className="tryon-note">
                  {tryOn ? `Trying it on! Look at ${petName} in the yard too.` : `Equip up to 4 slots at once on ${petName}!`}{" "}
                  {onOpenCloset && <button type="button" className="link-btn" onClick={onOpenCloset}>Open Wardrobe</button>}
                </p>
                <div className="wear-slots">
                  {["head", "face", "neck", "back"].map(slot => {
                    const eqId = game.wearing?.[slot]
                    const prevId = preview?.[slot]
                    const tryingThis = Boolean(tryOn && prevId && prevId !== eqId)
                    const item = prevId ? OUTFITS.find(o => o.id === prevId) : null
                    return (
                      <span key={slot} className={`wear-slot-chip ${tryingThis ? "is-trying" : ""}`}>
                        <strong>{slot}:</strong> {item ? item.name : "none"}{tryingThis ? " (trying)" : ""}
                        {item && (
                          <button
                            type="button"
                            className="slot-clear"
                            onClick={() => (tryingThis ? onTryOn(null) : toggleWear(item))}
                            aria-label={tryingThis ? `Stop trying ${item.name}` : `Remove ${item.name}`}
                          >
                            ×
                          </button>
                        )}
                      </span>
                    )
                  })}
                </div>
              </div>
            </div>

            <ul className="shop-list">
              {OUTFITS.map(outfit => {
                const owned = game.owned.includes(outfit.id)
                const wearing = game.wearing[outfit.slot] === outfit.id
                const trying = tryOn && tryOn[outfit.slot] === outfit.id
                return (
                  <li key={outfit.id} className={`${trying ? "shop-row is-trying" : "shop-row"} rarity-row-${outfit.rarity}`}>
                    <div className="shop-img"><OutfitArt outfit={outfit} /></div>
                    <div className="shop-text">
                      <strong>{outfit.name} <RarityTag rarity={outfit.rarity} /></strong>
                      <span>{outfit.note.replace("{them}", p.them)}</span>
                      <span className="shop-perk">[{outfit.slot}] {outfit.perk}</span>
                    </div>
                    <span className="shop-owned">{owned ? (wearing ? "Wearing" : "Owned") : (outfit.crateOnly ? "Crate drop" : "")}</span>
                    {!owned && !outfit.crateOnly && (
                      <span className="price"><img src="images/icons/coin.png" alt="" className="pixel" />{outfit.price}</span>
                    )}
                    {owned ? (
                      <button className="btn btn-small" onClick={() => toggleWear(outfit)}>{wearing ? "Take off" : "Wear"}</button>
                    ) : outfit.crateOnly ? (
                      <span className="shop-buttons">
                        <button className="btn btn-small" onClick={() => tryOutfit(outfit)} aria-pressed={trying}>{trying ? "Stop" : "Try on"}</button>
                        <button className="btn btn-small btn-yellow" onClick={() => onOpenGifts("crates")}>Roll crates</button>
                      </span>
                    ) : (
                      <span className="shop-buttons">
                        <button className="btn btn-small" onClick={() => tryOutfit(outfit)} aria-pressed={trying}>{trying ? "Stop" : "Try on"}</button>
                        <button className="btn btn-small btn-yellow" onClick={() => buyOutfit(outfit)} disabled={game.coins < outfit.price}>Buy</button>
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </>
        )}

        {tab === "decor" && (
          <>
            <p className="today-note decor-note">
              Decorations make the yard cozy. Cozy raises how happy {petName} can get: <strong>+{cozyBonus(game)}/{MAX_COZY}</strong> right now.
            </p>
            <ul className="shop-list">
              {DECOR.filter(d => !d.seasonal || season.pasko || (game.decor?.owned?.[d.id] || 0) > 0).map(item => {
                const owned = game.decor?.owned?.[item.id] || 0
                const left = decorLeft(game, item.id)
                return (
                  <li key={item.id} className="shop-row">
                    <img src={item.img} alt="" className="pixel shop-img" />
                    <div className="shop-text">
                      <strong>{item.name}{item.seasonal && <span className="deal-tag">December</span>}</strong>
                      <span>{item.note}</span>
                      <span className="shop-perk">+{item.cozy} cozy</span>
                    </div>
                    <span className="shop-owned">{owned > 0 ? `${left} to place` : ""}</span>
                    {!item.seasonal && (
                      <span className="price"><img src="images/icons/coin.png" alt="" className="pixel" />{item.price}</span>
                    )}
                    <span className="shop-buttons">
                      {left > 0 && <button className="btn btn-small" onClick={() => onPlaceDecor(item.id)}>Place in yard</button>}
                      {!item.seasonal && <button className="btn btn-small btn-yellow" onClick={() => buyDecor(item)} disabled={game.coins < item.price}>Buy</button>}
                    </span>
                  </li>
                )
              })}
            </ul>
          </>
        )}

        {tab === "scenery" && (() => {
          const sc = game.scenery || { owned: ["ph"], active: "ph", style: "photo" }
          const styleMode = sc.style === "pixel" ? "pixel" : "photo"
          const ownedList = sc.owned || ["ph"]
          return (
            <>
              <div className="scenery-bar">
                <div>
                  <strong>Art style:</strong>{" "}
                  <span>Travel to pastures on every continent (except Antarctica). Each unlock gives both styles!</span>
                </div>
                <div className="scenery-style-btns" role="group" aria-label="Backdrop style">
                  <button type="button" className={`btn btn-small ${styleMode === "photo" ? "btn-yellow" : ""}`}
                    aria-pressed={styleMode === "photo"} onClick={() => setBackdropStyle("photo")}>
                    Photo-pixel
                  </button>
                  <button type="button" className={`btn btn-small ${styleMode === "pixel" ? "btn-yellow" : ""}`}
                    aria-pressed={styleMode === "pixel"} onClick={() => setBackdropStyle("pixel")}>
                    Pixel grid
                  </button>
                </div>
              </div>
              <ul className="shop-list">
                {BACKDROPS.map(b => {
                  const owned = b.price === 0 || ownedList.includes(b.id)
                  const active = (sc.active || "ph") === b.id
                  const img = styleMode === "pixel" ? b.pixelImg : b.photoImg
                  return (
                    <li key={b.id} className={`shop-row ${active ? "is-deal" : ""}`}>
                      <span className="scenery-thumb">
                        <img src={img} alt="" className="pixel" />
                      </span>
                      <div className="shop-text">
                        <strong>{b.name} <span className="deal-tag">{b.continent}</span></strong>
                        <span>{b.place} &bull; {b.note}</span>
                      </div>
                      <span className="shop-owned">{active ? "Active" : (owned ? "Unlocked" : "")}</span>
                      {!owned && (
                        <span className="price"><img src="images/icons/coin.png" alt="" className="pixel" />{b.price}</span>
                      )}
                      {owned ? (
                        <button type="button" className={`btn btn-small ${active ? "" : "btn-yellow"}`} disabled={active} onClick={() => selectBackdrop(b)}>
                          {active ? "Using" : "Visit"}
                        </button>
                      ) : (
                        <button type="button" className="btn btn-small btn-yellow" disabled={game.coins < b.price} onClick={() => buyBackdrop(b)}>
                          Unlock
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </>
          )
        })()}

        {tab === "upgrades" && (
          <ul className="shop-list">
            {UPGRADES.map(up => {
              const curLvl = game.upgrades?.[up.id] || 1
              const cur = up.levels.find(l => l.level === curLvl) || up.levels[0]
              const next = up.levels.find(l => l.level === curLvl + 1)
              const maxed = !next
              return (
                <li key={up.id} className={`shop-row ${maxed ? "is-deal" : ""}`}>
                  <img src={up.icon} alt="" className="pixel shop-img" />
                  <div className="shop-text">
                    <strong>{up.name} <span className="deal-tag">Lv.{curLvl}/{up.levels.length}</span></strong>
                    <span>Now: <strong>{cur.name}</strong> ({cur.perk})</span>
                    {!maxed ? (
                      <span className="shop-perk">Next: {next.name} &rarr; {next.perk}</span>
                    ) : (
                      <span className="shop-perk">Max level! Your {up.name.toLowerCase()} is luxury tier!</span>
                    )}
                  </div>
                  {!maxed ? (
                    <>
                      <span className="price"><img src="images/icons/coin.png" alt="" className="pixel" />{next.cost}</span>
                      <button
                        className="btn btn-small btn-yellow"
                        disabled={game.coins < next.cost}
                        onClick={() => {
                          onUpgrade(up.id)
                          setMessage(`Whoa!! Upgraded ${up.name.toLowerCase()} to ${next.name}!`)
                        }}
                      >
                        Upgrade
                      </button>
                    </>
                  ) : (
                    <span className="task-claimed">Maxed!</span>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </Modal>
  )
}
