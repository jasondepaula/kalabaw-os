// store.jsx = the sari-sari store. buy food, seedlings and outfits with coins.
// one food is half off every day, so it's worth checking in.

function getDeal(today) {
  let total = 0
  for (const letter of today) total += letter.charCodeAt(0)
  return FOODS[total % FOODS.length].id
}

function Store({ game, onUpdate, onClose }) {
  const today = dayKey(new Date())
  const dealId = getDeal(today)
  const deal = FOODS.find(f => f.id === dealId)
  const [message, setMessage] = React.useState(`Bili na! ${deal.name} is half off today.`)

  function priceOf(item) {
    if (item.id === dealId) return Math.ceil(item.price / 2)
    return item.price
  }

  function buy(item) {
    const price = priceOf(item)
    if (game.coins < price) {
      setMessage(`You need ${price - game.coins} more coins for that. Try plowing!`)
      return
    }
    onUpdate(g => ({
      coins: g.coins - price,
      inventory: { ...g.inventory, [item.id]: (g.inventory[item.id] || 0) + 1 }
    }))
    setMessage(`Salamat! One ${item.name.toLowerCase()}.`)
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
      diary: [{ date: new Date().toLocaleDateString([], { month: "short", day: "numeric" }), text: `got a new ${outfit.name.toLowerCase()} today. i look so good.` }, ...g.diary].slice(0, 30)
    }))
    setMessage(`Bagay sa kanya! (It suits him!)`)
  }

  function toggleWear(outfit) {
    const isOn = game.wearing[outfit.slot] === outfit.id
    onUpdate(g => ({ wearing: { ...g.wearing, [outfit.slot]: isOn ? null : outfit.id } }))
  }

  function ShopRow({ item, isFood }) {
    const price = priceOf(item)
    return (
      <li className="shop-row">
        <img src={item.img} alt="" className="pixel shop-img" />
        <div className="shop-text">
          <strong>{item.name}</strong>
          <span>{item.note}</span>
          {isFood && <span className="shop-stats">+{item.hunger} hunger, +{item.happy} happy</span>}
        </div>
        <span className="shop-owned">x{game.inventory[item.id] || 0}</span>
        <span className="price">
          {item.id === dealId && <s>{item.price}</s>}
          <img src="images/icons/coin.png" alt="" className="pixel" />{price}
        </span>
        <button className="btn btn-small" onClick={() => buy(item)} disabled={game.coins < price}>Buy</button>
      </li>
    )
  }

  return (
    <FloatWindow id="store" title="Tindahan.exe - Sari-sari Store" icon="images/icons/coin.png" onClose={onClose}>
      <div className="store-scene">
        <img src="images/game/farm-bg.png" alt="" className="pixel scene-bg" />
        <img src="images/game/sari-stall.png" alt="A little sari-sari store stand in the rice field" className="pixel store-stall" />
        <span className="store-sign">SARI-SARI</span>
        <p className="speech store-speech" aria-live="polite">{message}</p>
        <span className="wallet-chip"><img src="images/icons/coin.png" alt="" className="pixel" />{game.coins}</span>
      </div>

      <h3 className="shop-heading">Food</h3>
      <ul className="shop-list">
        {FOODS.map(food => <ShopRow key={food.id} item={food} isFood={true} />)}
      </ul>

      <h3 className="shop-heading">Farm</h3>
      <ul className="shop-list">
        <ShopRow item={SEEDS} isFood={false} />
      </ul>

      <h3 className="shop-heading">Outfits</h3>
      <ul className="shop-list">
        {OUTFITS.map(outfit => {
          const owned = game.owned.includes(outfit.id)
          const wearing = game.wearing[outfit.slot] === outfit.id
          return (
            <li key={outfit.id} className="shop-row">
              <img src={outfit.img} alt="" className="pixel shop-img" />
              <div className="shop-text">
                <strong>{outfit.name}</strong>
                <span>{outfit.note}</span>
              </div>
              <span className="shop-owned">{owned ? (wearing ? "Wearing" : "Owned") : ""}</span>
              <span className="price"><img src="images/icons/coin.png" alt="" className="pixel" />{outfit.price}</span>
              {owned ? (
                <button className="btn btn-small" onClick={() => toggleWear(outfit)}>{wearing ? "Take off" : "Wear"}</button>
              ) : (
                <button className="btn btn-small" onClick={() => buyOutfit(outfit)} disabled={game.coins < outfit.price}>Buy</button>
              )}
            </li>
          )
        })}
      </ul>
    </FloatWindow>
  )
}
