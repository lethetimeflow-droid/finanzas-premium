(() => {
  const tabs = document.getElementById('tabs')
  const panels = [...document.querySelectorAll('.panels > article')]
  const buttons = panels.map((panel, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.id = 'tab-' + panel.id
    button.textContent = panel.dataset.title
    button.setAttribute('role', 'tab')
    button.setAttribute('aria-controls', panel.id)
    panel.setAttribute('role', 'tabpanel')
    panel.setAttribute('aria-labelledby', button.id)
    button.addEventListener('click', () => show(index))
    button.addEventListener('keydown', event => {
      const total = panels.length
      const next = { ArrowRight: (index + 1) % total, ArrowLeft: (index + total - 1) % total,
        Home: 0, End: total - 1 }[event.key]
      if (typeof next !== 'number') return
      event.preventDefault()
      show(next)
      buttons[next].focus()
    })
    tabs.append(button)
    return button
  })
  function show(current) {
    panels.forEach((panel, n) => {
      const active = n === current
      panel.hidden = !active
      buttons[n].tabIndex = active ? 0 : -1
      buttons[n].setAttribute('aria-selected', String(active))
    })
  }
  tabs.setAttribute('role', 'tablist')
  show(0)
  tabs.hidden = false
  const byId = id => document.getElementById(id)
  const region = byId('region')
  const currency = byId('currency')
  const regionalFormat = byId('format-region')
  // La región de presentación es independiente de la moneda del patrimonio.
  regionalFormat.replaceChildren(...Array.from(region.options, item => new Option(item.textContent, item.value)))
  const options = document.querySelectorAll('input[name="destino"]')
  function preview() {
    const linked = document.querySelector('input[name="destino"]:checked').value === 'cuenta'
    const money = new Intl.NumberFormat('es-' + regionalFormat.value, {
      style: 'currency', currency: currency.value, currencyDisplay: 'code', maximumFractionDigits: 2
    })
    const format = value => money.format(value)
    byId('demo-assets').textContent = format(12500.5)
    byId('demo-debts').textContent = format(2500)
    byId('demo-net').textContent = format(10000.5)
    byId('debit').textContent = format(-18)
    byId('saldo').textContent = format(linked ? 3622 : 3640)
    byId('efecto').textContent = linked
      ? 'El gasto queda en el historial y se restan ' + format(18) + ' de la cuenta.'
      : 'El gasto queda en el historial y el saldo no cambia.'
  }
  function chooseRegion(keep) {
    const { local, name } = region.selectedOptions[0].dataset
    const available = new Map([[local, name], ['USD', 'Dólar estadounidense'], ['EUR', 'Euro']])
    const selected = keep && available.has(currency.value) ? currency.value : local
    currency.replaceChildren(...Array.from(available, ([code, label]) => new Option(code + ' · ' + label, code)))
    currency.value = selected
    if (!keep || !regionalFormat.value) regionalFormat.value = region.value
    preview()
  }
  region.addEventListener('change', () => chooseRegion(false))
  currency.addEventListener('change', preview)
  regionalFormat.addEventListener('change', preview)
  options.forEach(input => input.addEventListener('change', preview))
  window.addEventListener('pageshow', () => chooseRegion(true))
  chooseRegion(false)
  byId('selectors').hidden = false
})()
