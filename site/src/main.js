import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import sizes from './sizes.json'
import { patternURL } from './pattern.js'

gsap.registerPlugin(ScrollTrigger)
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const root = document.documentElement

/* ---------- images: native-resolution WebP, never upscaled ---------- */
function setImg(img, name, cssW) {
  const [nw, nh] = sizes[name]
  const big = name.startsWith('sjefen') ? 900 : 1600
  const small = big / 2
  const wBig = Math.min(big, nw), wSmall = Math.min(small, nw)
  img.src = `img/${name}-${small}.webp`
  img.srcset = wSmall < wBig ? `img/${name}-${small}.webp ${wSmall}w, img/${name}-${big}.webp ${wBig}w` : `img/${name}-${big}.webp ${wBig}w`
  img.sizes = `${cssW}px`
  img.width = nw; img.height = nh
  img.decoding = 'async'
  img.draggable = false
}
const makeImg = (name, cssW, cls = '') => { const i = new Image(); setImg(i, name, cssW); if (cls) i.className = cls; i.alt = ''; return i }
$$('img[data-img]').forEach(i => setImg(i, i.dataset.img, +i.dataset.w || 400))

$('#pattern').style.webkitMaskImage = patternURL
$('#pattern').style.maskImage = patternURL

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ lerp: RM ? 1 : 0.1, smoothWheel: !RM })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add(t => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)
lenis.stop()
window.__lenis = lenis
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]')
  if (!a) return
  const t = document.querySelector(a.getAttribute('href'))
  if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: 0, duration: 1.6 }) }
})

/* ---------- ingredients + stacking ---------- */
// w: width vs stack, s: how far it sinks into the layer below, k: how much height it adds
const ING = {
  bunB: { n: 'Brioche bun', img: 'bun-bottom', w: .9, s: 0, k: .6, p: 0 },
  patty: { n: 'Smashed patty', img: 'patty', w: 1, s: .34, k: .74, p: 45 },
  cheese: { n: 'American cheese', img: 'cheese', w: 1, s: .56, k: .62, p: 15 },
  bacon: { n: 'Crispy bacon', img: 'bacon', w: .98, s: .45, k: .62, p: 25 },
  onion: { n: 'Red onion', img: 'onion', w: .88, s: .5, k: .62, p: 10 },
  pickles: { n: 'Pickles', img: 'pickles', w: .8, s: .5, k: .62, p: 10 },
  jalapeno: { n: 'Jalapeños', img: 'jalapeno', w: .84, s: .5, k: .62, p: 17 },
  tomato: { n: 'Tomato', img: 'tomato', w: .9, s: .45, k: .62, p: 10 },
  lettuce: { n: 'Iceberg', img: 'lettuce', w: 1.02, s: .45, k: .6, p: 0 },
  bunT: { n: 'Sesame brioche', img: 'bun-top', w: .92, s: .42, k: 1, p: 0 }
}

function layout(keys, W) {
  let cum = 0
  return keys.map((k, i) => {
    const g = ING[k], w = W * g.w, h = w * sizes[g.img][1] / sizes[g.img][0]
    const bottom = i === 0 ? 0 : cum - h * g.s
    cum = bottom + h * g.k
    return { k, w, h, bottom, top: bottom + h }
  })
}
const stackHeight = L => Math.max(...L.map(l => l.top))

/* ---------- theme washes: one stage, colours blend over half a screen ---------- */
const T = {
  dark: { '--hl': '#ffc414', '--hlc': '#111111', '--bg': '#120f0d', '--fg': '#f6ecd9', '--pat': 'rgba(255,196,20,0.075)', '--glow': 'rgba(255,140,40,0.22)' },
  grill: { '--hl': '#ffc414', '--hlc': '#111111', '--bg': '#17110d', '--fg': '#f6ecd9', '--pat': 'rgba(255,196,20,0.07)', '--glow': 'rgba(255,150,60,0.2)' },
  yellow: { '--hl': '#111111', '--hlc': '#ffc414', '--bg': '#ffc414', '--fg': '#111111', '--pat': 'rgba(17,17,17,0.09)', '--glow': 'rgba(255,255,255,0.35)' },
  cream: { '--hl': '#ffc414', '--hlc': '#111111', '--bg': '#f6ecd9', '--fg': '#111111', '--pat': 'rgba(236,106,88,0.17)', '--glow': 'rgba(255,196,20,0.25)' },
  night: { '--hl': '#ffc414', '--hlc': '#111111', '--bg': '#0e0c0b', '--fg': '#f6ecd9', '--pat': 'rgba(255,196,20,0.06)', '--glow': 'rgba(255,196,20,0.12)' }
}
const SIG = [
  { id: 'sig-smash', name: 'Oklahoma Smash', word: 'Oklahoma', desc: 'Two lacy patties with onions smashed right into the beef, American cheese, pickles and Shack sauce.', price: 169, th: { '--bg': '#b3301d', '--fg': '#fff4e6', '--pat': 'rgba(255,220,170,0.1)', '--glow': 'rgba(255,150,80,0.4)' } },
  { id: 'sig-chicken', name: 'Crispy Chicken', word: 'Chicken', desc: 'Buttermilk fried chicken, extra crunchy, iceberg, pickles and garlic mayo.', price: 159, th: { '--bg': '#d8701a', '--fg': '#fff6ea', '--pat': 'rgba(255,240,200,0.12)', '--glow': 'rgba(255,210,120,0.4)' } },
  { id: 'sig-veggie', name: 'Green Smash', word: 'Veggie', desc: 'Crispy plant patty, cheese, tomato, red onion and a punchy green herb sauce.', price: 155, th: { '--bg': '#2d7238', '--fg': '#f3fbe9', '--pat': 'rgba(230,255,200,0.1)', '--glow': 'rgba(200,255,150,0.28)' } },
  { id: 'sig-legend', name: 'The Legend', word: 'Legend', desc: 'Triple smash, triple cheese and crispy bacon. Not for the faint-hearted.', price: 219, th: { '--bg': '#1a130e', '--fg': '#f6ecd9', '--pat': 'rgba(255,196,20,0.09)', '--glow': 'rgba(255,196,20,0.3)' } }
]
gsap.set(root, T.dark)
function wash(trigger, from, to, start = 'top 85%', end = 'top 30%') {
  gsap.fromTo(root, { ...from }, { ...to, ease: 'none', immediateRender: false, scrollTrigger: { trigger, start, end, scrub: true } })
}

/* ---------- 01 HERO ---------- */
const HERO_KEYS = ['bunB', 'patty', 'cheese', 'patty', 'cheese', 'onion', 'pickles', 'lettuce', 'bunT']
const HERO_LABELS = { bunB: 'Toasted brioche', patty: '2x smashed patty', cheese: 'Melty American cheese', onion: 'Red onion', pickles: 'Dill pickles', lettuce: 'Crisp iceberg', bunT: 'Sesame brioche' }
const heroStack = $('#heroStack')
const heroLayers = HERO_KEYS.map(k => {
  const d = document.createElement('div'); d.className = 'layer'
  const im = makeImg(ING[k].img, 560); if (k === 'patty' && heroStack.querySelector('.layer[data-k=patty]')) im.style.transform = 'scaleX(-1)'
  d.dataset.k = k; d.appendChild(im); heroStack.appendChild(d); return d
})
const heroLabels = []
{
  const seen = new Set()
  HERO_KEYS.forEach((k, i) => {
    if (seen.has(k)) return; seen.add(k)
    const l = document.createElement('p'); l.className = 'label'; l.textContent = HERO_LABELS[k]; l.dataset.i = i
    heroStack.appendChild(l); heroLabels.push(l)
  })
}
let heroGap = 0
function layoutHero() {
  const W = heroStack.clientWidth, L = layout(HERO_KEYS, W)
  heroGap = Math.min(window.innerHeight * 0.052, W * 0.11)
  heroStack.style.height = stackHeight(L) + 'px'
  L.forEach((l, i) => Object.assign(heroLayers[i].style, { width: l.w + 'px', bottom: l.bottom + 'px', zIndex: i + 1 }))
  heroLabels.forEach((lab, j) => {
    const i = +lab.dataset.i, l = L[i], side = j % 2 ? 'r' : 'l'
    lab.className = 'label ' + side
    const y = l.bottom + l.h * 0.45 + i * heroGap
    Object.assign(lab.style, side === 'l' ? { right: `calc(50% + ${l.w * 0.46}px)`, left: 'auto' } : { left: `calc(50% + ${l.w * 0.46}px)`, right: 'auto' })
    lab.style.bottom = y + 'px'
  })
}
layoutHero()

function heroIntro() {
  const tl = gsap.timeline()
  tl.from('.hero-title .ln>span', { yPercent: 110, duration: 1, ease: 'power4.out', stagger: .1 })
  tl.from(heroLayers, { y: () => -window.innerHeight * 0.9, opacity: 0, duration: .75, ease: 'bounce.out', stagger: .085 }, .1)
  tl.from(['.hero-sub', '.hero-cta', '.scroll-hint', 'header'], { y: 30, opacity: 0, duration: .8, ease: 'power3.out', stagger: .08 }, .5)
  return tl
}

const heroTL = gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=230%', pin: true, scrub: 1, invalidateOnRefresh: true } })
heroTL
  .to('.scroll-hint', { opacity: 0, duration: .1 }, 0)
  .to(heroLayers, { y: (i) => -i * heroGap, ease: 'power2.inOut', duration: 1 }, 0)
  .to(heroStack, { x: () => { const r = heroStack.getBoundingClientRect(); return window.innerWidth / 2 - (r.left + r.width / 2) }, scale: .84, transformOrigin: '50% 100%', ease: 'power2.inOut', duration: 1 }, 0)
  .to('.hero-title', { xPercent: -6, opacity: .1, duration: 1 }, 0)
  .to(['.hero-sub', '.hero-cta'], { opacity: 0, y: 20, duration: .5 }, 0)
  .to(heroLabels, { opacity: 1, duration: .4, stagger: .06 }, .55)
  .to({}, { duration: .6 })
  .to(heroLabels, { opacity: 0, duration: .25 }, '>')
  .to(heroLayers, { y: 0, ease: 'power4.in', duration: .55 }, '<')
  .to(heroLayers, { scaleY: .93, duration: .08, yoyo: true, repeat: 1, transformOrigin: '50% 100%' }, '>')
  .to('.hero-title', { opacity: 0, y: -60, duration: .5 }, '>')
  .to(heroStack, { y: () => window.innerHeight * 0.6, opacity: 0, duration: .5, ease: 'power2.in' }, '<')
ScrollTrigger.addEventListener('refreshInit', layoutHero)

/* ---------- 02 MANIFESTO ---------- */
gsap.from('.mf .w', { yPercent: 120, rotation: 8, opacity: 0, duration: 1, ease: 'power4.out', stagger: .1, scrollTrigger: { trigger: '#manifesto', start: 'top 92%' } })
gsap.from('.mf-copy p', { y: 40, opacity: 0, duration: .9, stagger: .15, ease: 'power3.out', scrollTrigger: { trigger: '.mf-copy', start: 'top 85%' } })
const mq = gsap.to('.mq-track', { xPercent: -50, repeat: -1, duration: 22, ease: 'none' })
ScrollTrigger.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onUpdate: s => mq.timeScale(1 + Math.min(Math.abs(s.getVelocity()) / 400, 4) * (s.direction)) })

/* ---------- 03 SIGNATURE WORLDS ---------- */
const sigStage = $('.sig-stage'), sigNames = $('.sig-names'), sigInfo = $('.sig-info'), sigBits = $('.sig-bits')
const BITS = [['pickles', 'onion', 'cheese'], ['lettuce', 'pickles', 'tomato'], ['tomato', 'onion', 'lettuce'], ['bacon', 'cheese', 'patty']]
const BIT_POS = [[8, 22, -18, 150], [16, 84, 22, 130], [62, 90, 12, 140], [36, 12, -10, 120]]
const sigEls = SIG.map((s, i) => {
  const img = makeImg(s.id, 620); sigStage.appendChild(img)
  const nm = document.createElement('p'); nm.textContent = s.word; sigNames.appendChild(nm)
  const c = document.createElement('div'); c.className = 'sig-card'
  c.innerHTML = `<h3></h3><p></p><p class="price"></p><a class="btn y" href="#build">Order</a>`
  c.querySelector('h3').textContent = s.name; c.querySelector('p').textContent = s.desc; c.querySelector('.price').textContent = s.price + ',-'
  sigInfo.appendChild(c)
  const bits = BITS[i].map((b, j) => {
    const p = BIT_POS[(i + j) % 4], el = makeImg(ING[b].img, p[3])
    Object.assign(el.style, { left: p[0] + '%', top: p[1] + '%', width: p[3] + 'px', transform: `translate(-50%,-50%) rotate(${p[2]}deg)` })
    sigBits.appendChild(el); return el
  })
  return { img, nm, c, bits }
})
sigEls.forEach((e, i) => { if (i) gsap.set([e.img, e.nm, e.c, ...e.bits], { opacity: 0 }) })
wash('#signature', T.dark, SIG[0].th, 'top 90%', 'top 15%')
const sigTL = gsap.timeline({ scrollTrigger: { trigger: '#signature', start: 'top top', end: '+=320%', pin: true, scrub: 1 }, onUpdate: () => { const t = sigTL.time(); let n = 0; for (let i = 1; i < SIG.length; i++) if (t >= i * 1.4 - .05) n = i; $('.sig-count b').textContent = '0' + (n + 1) } })
sigTL.fromTo(sigEls[0].img, { rotation: -6, yPercent: 6 }, { rotation: 4, yPercent: -4, duration: 1, ease: 'none' })
sigEls.forEach((e, i) => {
  if (!i) return
  const p = sigEls[i - 1], at = i * 1.4 - .4
  sigTL
    .to(p.img, { xPercent: -70, rotation: -22, opacity: 0, scale: .8, duration: .6, ease: 'power2.in' }, at)
    .to([p.nm, p.c], { opacity: 0, y: -30, duration: .4 }, at)
    .to(p.bits, { opacity: 0, y: -120, duration: .5, stagger: .04 }, at)
    .fromTo(root, { ...SIG[i - 1].th }, { ...SIG[i].th, duration: .32, ease: 'none', immediateRender: false }, at + .3)
    .fromTo(e.img, { xPercent: 70, rotation: 22, opacity: 0, scale: .8 }, { xPercent: 0, rotation: 0, opacity: 1, scale: 1, duration: .7, ease: 'power3.out' }, at + .35)
    .fromTo([e.nm, e.c], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .5 }, at + .5)
    .fromTo(e.bits, { opacity: 0, y: 160 }, { opacity: 1, y: 0, duration: .6, stagger: .05 }, at + .45)
    .to(e.img, { yPercent: -4, rotation: 3, duration: .7, ease: 'none' }, at + 1.05)
})
sigEls.forEach((e, i) => e.bits.forEach((b, j) => gsap.to(b, { y: '+=' + (j % 2 ? -18 : 18), rotation: '+=' + (j % 2 ? 8 : -8), duration: 2.4 + j * .4, yoyo: true, repeat: -1, ease: 'sine.inOut' })))

/* ---------- 04 BUILD WITH SJEFEN ---------- */
wash('#build', SIG[3].th, T.grill, 'top 95%', 'top 40%')
const state = { patties: 2, cheese: true, tops: new Set(['onion', 'pickles']) }
const TOPS = ['bacon', 'onion', 'pickles', 'jalapeno', 'tomato', 'lettuce']
const BASE = 109
const stackEl = $('#buildStack'), wrapEl = $('.stack-wrap')
const nodes = new Map()
function buildKeys() {
  const out = [['bunB', 'bunB']]
  for (let p = 0; p < state.patties; p++) { out.push(['patty', 'patty' + p]); if (state.cheese) out.push(['cheese', 'cheese' + p]) }
  TOPS.forEach(t => state.tops.has(t) && out.push([t, t]))
  out.push(['bunT', 'bunT'])
  return out
}
function price() {
  return BASE + (state.patties - 1) * ING.patty.p + (state.cheese ? state.patties * ING.cheese.p : 0) + [...state.tops].reduce((a, t) => a + ING[t].p, 0)
}
let built = false
function renderBuild(animate = true) {
  const list = buildKeys(), W = wrapEl.clientWidth, L = layout(list.map(x => x[0]), W)
  const H = stackHeight(L)
  gsap.to(stackEl, { height: H, duration: animate ? .45 : 0, ease: 'power2.out' })
  const keep = new Set(list.map(x => x[1]))
  nodes.forEach((n, id) => { if (!keep.has(id)) { nodes.delete(id); gsap.to(n, { y: -140, opacity: 0, duration: .35, ease: 'power2.in', onComplete: () => n.remove() }) } })
  list.forEach(([k, id], i) => {
    const l = L[i]
    let n = nodes.get(id), fresh = false
    if (!n) {
      n = document.createElement('div'); n.className = 'layer'; n.dataset.k = k; n.dataset.id = id
      const im = makeImg(ING[k].img, 440); if (/[13]$/.test(id)) im.style.transform = 'scaleX(-1)'
      n.appendChild(im); n.title = ING[k].n
      stackEl.appendChild(n); nodes.set(id, n); fresh = true
    }
    n.style.zIndex = i + 1
    if (fresh) {
      gsap.set(n, { width: l.w, bottom: l.bottom })
      if (animate) gsap.fromTo(n, { y: -window.innerHeight * 0.45, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'bounce.out', delay: built ? 0 : i * .09 })
    } else gsap.to(n, { width: l.w, bottom: l.bottom, duration: animate ? .5 : 0, ease: 'back.out(1.6)' })
  })
  $('#price').textContent = price()
  syncChips()
}

const chip = (label, sub, on, fn) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'
  b.innerHTML = '<span></span><small></small>'; b.firstChild.textContent = label; b.lastChild.textContent = sub || ''
  b.addEventListener('click', fn); b._on = on; return b
}
const chipsEls = []
;[['Single', 1], ['Double', 2], ['Triple', 3]].forEach(([l, n]) => {
  const c = chip(l, n > 1 ? '+' + (n - 1) * 45 : '', () => state.patties === n, () => {
    state.patties = n; renderBuild()
    n === 3 ? react('focused', 'Triple?! Stand back, I\'m smashing.') : react('happy', n === 1 ? 'Single and proud.' : 'Double. The sweet spot.')
  })
  $('#pattyChips').appendChild(c); chipsEls.push(c)
})
;[['American', true], ['No cheese', false]].forEach(([l, v]) => {
  const c = chip(l, v ? '+15 per patty' : '', () => state.cheese === v, () => {
    state.cheese = v; renderBuild(); v ? react('happy', 'Melty. Good call.') : react('oops', 'No cheese? Brave.')
  })
  $('#cheeseChips').appendChild(c); chipsEls.push(c)
})
const LINES = { bacon: 'Crispy choice.', onion: 'Classic. Respect.', pickles: 'Pickles are elite.', jalapeno: 'Spicy! I like you.', tomato: 'Fresh choice.', lettuce: 'A bit of green. Nice.' }
TOPS.forEach(t => {
  const c = chip(ING[t].n, ING[t].p ? '+' + ING[t].p : '', () => state.tops.has(t), () => {
    state.tops.has(t) ? state.tops.delete(t) : state.tops.add(t); renderBuild()
    if (state.tops.size >= 5) react('cool', 'Okay, Legend.')
    else if (state.tops.has(t)) react('happy', LINES[t])
  })
  $('#topChips').appendChild(c); chipsEls.push(c)
})
function syncChips() { chipsEls.forEach(c => c.setAttribute('aria-pressed', c._on() ? 'true' : 'false')) }
stackEl.addEventListener('click', e => {
  const n = e.target.closest('.layer'); if (!n) return
  const k = n.dataset.k
  if (TOPS.includes(k)) { state.tops.delete(k); renderBuild(); react('oops', 'Off it goes.') }
  else if (k === 'cheese') { state.cheese = false; renderBuild(); react('oops', 'No cheese? Brave.') }
  else if (k === 'patty' && state.patties > 1) { state.patties--; renderBuild(); react('happy', 'One less patty, noted.') }
})
$('#surprise').addEventListener('click', () => {
  state.patties = 1 + Math.floor(Math.random() * 3); state.cheese = Math.random() > .15
  state.tops = new Set(TOPS.filter(() => Math.random() > .5)); if (!state.tops.size) state.tops.add('pickles')
  nodes.forEach(n => n.remove()); nodes.clear(); built = false; renderBuild(); built = true
  react('thumbs', 'Trust me on this one.')
})
$('#reset').addEventListener('click', () => {
  state.patties = 1; state.cheese = false; state.tops.clear(); renderBuild(); react('oops', 'Clean slate. Let\'s go again.')
})

// Sjefen: reacts, then settles back to his hello pose
const sj = $('#sjefen'), sjImg = $('#sjefenImg'), bubble = $('#bubble')
setImg(sjImg, 'sjefen-happy', 320)
let sjTimer
function react(expr, text, hold = 2600) {
  clearTimeout(sjTimer)
  setImg(sjImg, 'sjefen-' + expr, 320)
  bubble.textContent = text
  gsap.fromTo(sj, { scaleY: .9, scaleX: 1.06, y: 6 }, { scaleY: 1, scaleX: 1, y: 0, duration: .7, ease: 'elastic.out(1,.45)' })
  gsap.fromTo(bubble, { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(2.5)' })
  sjTimer = setTimeout(() => setImg(sjImg, 'sjefen-happy', 320), hold)
}
const FACTS = ['Every patty is smashed to order.', 'That crust has a name: Maillard. I call it magic.', 'Allergen info? Just ask the crew.', 'Double is the sweet spot. Triple is a lifestyle.']
let fact = 0
const poke = () => react('wink', FACTS[fact++ % FACTS.length])
sj.addEventListener('click', poke)
sj.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke() } })
$('#build').addEventListener('pointermove', e => {
  if (RM) return
  const r = sj.getBoundingClientRect(), dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth
  gsap.to(sj, { rotation: gsap.utils.clamp(-7, 7, dx * 16), duration: .8, ease: 'power3.out' })
})

ScrollTrigger.create({
  trigger: '#build', start: 'top 55%', once: true,
  onEnter: () => { renderBuild(true); built = true; setTimeout(() => react('happy', 'Let\'s build a legend.'), 600) }
})
gsap.from('.build-head > *', { y: 50, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '#build', start: 'top 65%' } })
gsap.from('.build-controls .grp, .build-actions, .build-side > *', { y: 40, opacity: 0, stagger: .07, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.build-grid', start: 'top 75%' } })
window.addEventListener('resize', () => built && renderBuild(false))

/* ---------- cart + order confirmed ---------- */
let cart = 0
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200) }
function addCart(fromEl, label) {
  cart++; $('#cartCount').textContent = cart
  const r = fromEl.getBoundingClientRect(), c = $('#cartBtn').getBoundingClientRect()
  const f = fromEl.cloneNode(true); f.className = 'flyer'; f.removeAttribute('id')
  Object.assign(f.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' })
  document.body.appendChild(f)
  gsap.to(f, { x: c.left + c.width / 2 - r.left - r.width / 2, y: c.top - r.top - r.height / 2 + 10, scale: .12, rotation: 30, duration: .8, ease: 'power3.in', onComplete: () => { f.remove(); gsap.fromTo('#cartBtn', { scale: 1.15 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.4)' }) } })
  if (label) toast(label + ' added')
}
$('#addBurger').addEventListener('click', () => {
  addCart(stackEl, null)
  react('cheer', 'Legend move incoming!', 1400)
  setTimeout(openConfirm, 1100)
})
function openConfirm() {
  const m = $('#confirm'); m.hidden = false; lenis.stop()
  gsap.fromTo('.modal-card', { y: 60, scale: .9, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .6, ease: 'back.out(1.8)' })
  $('#confirmClose').focus()
}
function closeConfirm() { $('#confirm').hidden = true; lenis.start(); $('#addBurger').focus() }
$('#confirmClose').addEventListener('click', closeConfirm)
$('#confirm').addEventListener('click', e => { if (e.target.id === 'confirm') closeConfirm() })
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#confirm').hidden) closeConfirm() })
$('#cartBtn').addEventListener('click', () => toast(cart ? `${cart} item${cart > 1 ? 's' : ''} ready. Checkout connects to the ordering system.` : 'Your order is empty. Build something!'))

/* ---------- 05 SIDES + 06 DEALS: same counter, sliding on ---------- */
const SIDES = [['fries', 'Shack fries', 49], ['dips', 'Dips', 19], ['drink', 'Ice cold soda', 39]]
SIDES.forEach(([img, n, p]) => {
  const a = document.createElement('article'); a.className = 'side'
  const im = makeImg(img, 360)
  const meta = document.createElement('div'); meta.className = 'side-meta'
  meta.innerHTML = '<div><b></b><span></span></div><button class="plus" type="button">+</button>'
  meta.querySelector('b').textContent = n; meta.querySelector('span').textContent = p + ',-'
  meta.querySelector('button').setAttribute('aria-label', 'Add ' + n)
  meta.querySelector('button').addEventListener('click', () => addCart(im, n))
  a.append(im, meta); $('#sidesRow').appendChild(a)
})
gsap.from('.side', { x: () => window.innerWidth * 0.5, opacity: 0, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '#sides', start: 'top 85%', end: 'top 25%', scrub: 1 } })
gsap.from('#sides .sec-head > *', { y: 40, opacity: 0, stagger: .1, duration: .8, scrollTrigger: { trigger: '#sides', start: 'top 70%' } })
gsap.from('.deal', { y: 120, rotation: (i) => [-4, 3, -2][i], opacity: 0, stagger: .12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.deals-row', start: 'top 85%' } })
gsap.from('#deals .sec-head > *', { y: 40, opacity: 0, stagger: .1, duration: .8, scrollTrigger: { trigger: '#deals', start: 'top 70%' } })

// cheese drip floods the whole screen yellow, then the stage is yellow underneath
const drip = $('#dripPath'), flood = $('#flood')
const DR = [[70, 34, 260], [210, 26, 380], [360, 40, 220], [520, 30, 420], [690, 38, 300], [860, 24, 460], [1010, 36, 260], [1170, 30, 390], [1330, 40, 240]]
function dripPath(p) {
  const y0 = Math.pow(p, 1.25) * 1000, grow = Math.min(1, p * 2.2)
  let d = `M0 0H1440V${y0}`
  for (let i = DR.length - 1; i >= 0; i--) {
    const [x, w, len] = DR[i], L = len * grow
    d += `Q${x + w * 2.2} ${y0 + 14} ${x + w} ${y0}C${x + w * .3} ${y0 + L * .45} ${x + w * .85} ${y0 + L} ${x} ${y0 + L}C${x - w * .85} ${y0 + L} ${x - w * .3} ${y0 + L * .45} ${x - w} ${y0}`
  }
  return d + `Q40 ${y0 + 12} 0 ${y0}Z`
}
ScrollTrigger.create({
  trigger: '#legend', start: 'top 100%', end: 'top top', scrub: true,
  onUpdate: s => {
    const p = s.progress
    drip.setAttribute('d', dripPath(p))
    flood.style.visibility = p > 0.001 && p < 0.999 ? 'visible' : 'hidden'
    gsap.set(root, p >= 0.999 ? T.yellow : T.grill)
  }
})

/* ---------- 07 BLI LEGENDE ---------- */
const TIERS = [['Kalv', 'happy'], ['Okse', 'thumbs'], ['Legende', 'cool']]
const lgImg = $('.lg-sjefen'), lgLevel = $('.lg-level'), tiers = $$('.lg-tiers li')
let tier = -1
function setTier(t) {
  if (t === tier) return; tier = t
  tiers.forEach((li, i) => li.classList.toggle('on', i <= t))
  setImg(lgImg, 'sjefen-' + TIERS[t][1], 380); lgLevel.textContent = TIERS[t][0]
  gsap.fromTo(lgImg, { scale: .75, rotation: -8 }, { scale: 1, rotation: 0, duration: .8, ease: 'elastic.out(1,.45)' })
  gsap.fromTo(lgLevel, { scale: 1.4 }, { scale: 1, duration: .5, ease: 'back.out(3)' })
}
setTier(0)
const lgTL = gsap.timeline({ scrollTrigger: { trigger: '#legend', start: 'top top', end: '+=200%', pin: true, scrub: 1, onUpdate: s => setTier(s.progress < .38 ? 0 : s.progress < .72 ? 1 : 2) } })
lgTL.to('.lg-bar i', { scaleX: 1, ease: 'none', duration: 1 }, 0).to('.lg-ring', { rotation: 30, duration: 1, ease: 'none' }, 0)
gsap.from('.lg-copy > *', { y: 50, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '#legend', start: 'top 60%' } })

/* ---------- 08 LOCATIONS: the Legende pendant becomes the first pin ---------- */
wash('#locations', T.yellow, T.cream, 'top 90%', 'top 40%')
const LOCS = [
  ['Haugesund', 'Smedasundet', 30, 20], ['Mariero', 'Stavanger', 44, 60], ['Sandnes', 'Langgata', 56, 72], ['Bryne', 'Jæren', 38, 84]
]
const now = new Date(), hr = now.getHours() + now.getMinutes() / 60, sunday = now.getDay() === 0
const openNow = sunday ? hr >= 13 && hr < 21 : hr >= 11 && hr < 22
const list = $('#locList'), pins = $('#pins')
LOCS.forEach(([n, a, x, y], i) => {
  const li = document.createElement('li'); li.tabIndex = 0
  li.innerHTML = '<div><b></b><small></small></div><span class="open"></span>'
  li.querySelector('b').textContent = n; li.querySelector('small').textContent = a + (sunday ? ' · 13 to 21' : ' · 11 to 22')
  const o = li.querySelector('.open'); o.textContent = openNow ? 'Open now' : 'Opens ' + (sunday || hr >= 22 ? (sunday ? '13:00' : '11:00') : '11:00')
  if (!openNow) o.classList.add('closed')
  list.appendChild(li)
  const p = document.createElement('button'); p.type = 'button'; p.className = 'pin'; p.style.left = x + '%'; p.style.top = y + '%'; p.setAttribute('aria-label', n)
  p.innerHTML = '<svg viewBox="0 0 34 44"><path d="M17 42C8 30 3 23 3 16a14 14 0 0 1 28 0c0 7-5 14-14 26z"/><circle cx="17" cy="16" r="5" fill="#111"/></svg><span></span>'
  p.querySelector('span').textContent = n; pins.appendChild(p)
  const on = v => { li.classList.toggle('on', v); p.classList.toggle('on', v) }
  ;[li, p].forEach(el => { el.addEventListener('mouseenter', () => on(true)); el.addEventListener('mouseleave', () => on(false)); el.addEventListener('focus', () => on(true)); el.addEventListener('blur', () => on(false)) })
})
gsap.from('.pin', { y: -260, opacity: 0, duration: 1, ease: 'bounce.out', stagger: .14, scrollTrigger: { trigger: '#map', start: 'top 70%' } })
gsap.from('.loc-list li', { x: -60, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '#locList', start: 'top 80%' } })
gsap.from('#locations .sec-head > *', { y: 40, opacity: 0, stagger: .1, duration: .8, scrollTrigger: { trigger: '#locations', start: 'top 70%' } })

/* ---------- 09 PERKS + 10 FOOTER ---------- */
gsap.from('.perk', { y: 120, rotation: (i) => [-5, 4, -3][i], opacity: 0, stagger: .1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.perks-row', start: 'top 85%' } })
wash('#footer', T.cream, T.night, 'top 90%', 'top 35%')
gsap.from('.ft-word', { yPercent: 70, ease: 'none', scrollTrigger: { trigger: '.ft-word', start: 'top bottom', end: 'bottom bottom', scrub: true } })
gsap.from('.ft-top > *', { y: 50, opacity: 0, stagger: .1, duration: .9, scrollTrigger: { trigger: '#footer', start: 'top 60%' } })

/* ---------- stage-wide: pattern drift + progress rail ---------- */
gsap.to('#pattern', { y: 420, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } })
gsap.to('#rail i', { scaleY: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } })

/* ---------- PRELOADER: the first smash ---------- */
const imgs = $$('img').filter(i => !i.closest('#loader'))
let done = 0
const num = $('.ld-num span'), press = $('.press'), lp = $('.ld-patty')
const prog = { v: 0 }
const tick = () => {
  const target = done / imgs.length
  gsap.to(prog, { v: target, duration: .4, overwrite: true, onUpdate: () => {
    num.textContent = Math.round(prog.v * 100)
    gsap.set(press, { y: -40 + prog.v * 62 }); gsap.set(lp, { scaleY: 1 - prog.v * .22, scaleX: 1 + prog.v * .04 })
  } })
}
const settle = img => new Promise(res => { if (img.complete && img.naturalWidth) return res(); img.addEventListener('load', res, { once: true }); img.addEventListener('error', res, { once: true }) })
const minTime = new Promise(r => setTimeout(r, RM ? 0 : 1400))
imgs.forEach(i => settle(i).then(() => { done++; tick() }))
Promise.all([Promise.all(imgs.map(settle)), minTime, document.fonts.ready]).then(() => {
  prog.v = 1; num.textContent = 100
  const tl = gsap.timeline({ onComplete: () => { $('#loader').remove(); lenis.start(); ScrollTrigger.refresh() } })
  tl.to(press, { y: 22, duration: .18, ease: 'power4.in' })
    .to(lp, { scaleY: .72, duration: .18, ease: 'power4.in' }, '<')
    .to(press, { y: -200, duration: .4, ease: 'power2.out' })
    .to(lp, { y: window.innerHeight, rotation: 12, duration: .6, ease: 'power3.in' }, '-=.2')
    .to('#loader', { opacity: 0, duration: .45 }, '-=.25')
    .add(heroIntro(), '-=.3')
})
