import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import sizes from './sizes.json'
import bsizes from './bsizes.json'

gsap.registerPlugin(ScrollTrigger)
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches
const MOBILE = matchMedia('(max-width: 760px)').matches
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]

/* ---------- images: native-resolution WebP, never upscaled ---------- */
function bImg(img, name, cssW) {
  const [nw, nh, ws] = bsizes[name]
  img.srcset = ws.map(w => `b/${name}-${w}.webp ${w}w`).join(', ')
  img.src = `b/${name}-${ws[ws.length - 1]}.webp`
  img.sizes = `${cssW}px`; img.width = nw; img.height = nh
  img.decoding = 'async'; img.draggable = false
  return img
}
function fImg(img, name, cssW) {
  const [nw, nh] = sizes[name]
  const big = Math.min(1600, nw), small = Math.min(800, nw)
  img.src = `img/${name}-800.webp`
  img.srcset = small < big ? `img/${name}-800.webp ${small}w, img/${name}-1600.webp ${big}w` : `img/${name}-1600.webp ${big}w`
  img.sizes = `${cssW}px`; img.width = nw; img.height = nh
  img.decoding = 'async'; img.draggable = false
  return img
}
const newF = (name, w, cls) => { const i = fImg(new Image(), name, w); i.alt = ''; if (cls) i.className = cls; return i }
$$('img[data-b]').forEach(i => bImg(i, i.dataset.b, +i.dataset.w || 400))

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ lerp: RM ? 1 : 0.1, smoothWheel: !RM })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add(t => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)
lenis.stop()
window.__lenis = lenis
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return
  const t = document.querySelector(a.getAttribute('href'))
  if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: 0, duration: 1.6 }) }
})

/* ---------- header: colour follows the section, hides on scroll down ---------- */
const hdr = $('#hdr')
$$('[data-hdr]').forEach(s => ScrollTrigger.create({
  trigger: s, start: 'top 60', end: 'bottom 60',
  onToggle: self => self.isActive && hdr.classList.toggle('dark', s.dataset.hdr === 'dark')
}))
let lastY = 0
lenis.on('scroll', ({ scroll }) => { hdr.classList.toggle('hide', scroll > 400 && scroll > lastY + 2); if (scroll < lastY - 2 || scroll < 400) hdr.classList.remove('hide'); lastY = scroll })

/* ---------- Sjefen portal: he climbs out of a circle, talks, dives back in ---------- */
function typeText(el, text) {
  el.textContent = ''
  const chars = [...text]; let i = 0
  clearInterval(el._t)
  el._t = setInterval(() => { el.textContent += chars[i++] || ''; if (i >= chars.length) clearInterval(el._t) }, 26)
  return chars.length * 26
}
class Portal {
  constructor(el) {
    this.el = el; this.char = $('.char', el); this.sayEl = $('.say', el); this.clip = $('.clip', el)
    this.state = 'in'; this.cur = null
    this.setPose(el.dataset.pose || 'hello')
    this.layout(); addEventListener('resize', () => this.layout())
    gsap.set(this.char, { y: this.hiddenY() })
    if (!RM) {
      this.breath = gsap.to(this.char, { scaleY: 1.025, scaleX: .99, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut', paused: true })
    }
  }
  size() { return this.el.offsetWidth }
  layout() {
    const s = this.size(), W = s * 1.8, cy = s * 1.4 + s / 2, cx = W / 2, r = s / 2 - 2
    this.clip.style.clipPath = `path('M0 0 H${W} V${cy} H${cx + r} A${r} ${r} 0 0 1 ${cx - r} ${cy} H0 Z')`
    this.char.style.width = s * 1.04 + 'px'
    this.char.style.bottom = -s * .52 + 'px'
  }
  hiddenY() { return this.size() * 1.9 }
  setPose(p) {
    if (p === this.cur) return
    this.cur = p
    bImg(this.char, 'pose-' + p, Math.round(this.size() * 1.1 || 240))
  }
  show(delay = 0) {
    if (this.state === 'out') return gsap.delayedCall(delay, () => {})
    this.state = 'out'
    gsap.killTweensOf(this.char, 'y')
    this.breath && this.breath.pause()
    return gsap.timeline({ delay, onComplete: () => this.breath && this.breath.play() })
      .to(this.char, { y: -this.size() * .18, duration: .7, ease: 'back.out(1.9)' })
      .fromTo(this.char, { scaleY: 1.12, scaleX: .92 }, { scaleY: 1, scaleX: 1, duration: .6, ease: 'elastic.out(1,.45)' }, '<.15')
  }
  hide() {
    if (this.state === 'in') return
    this.state = 'in'; this.breath && this.breath.pause()
    gsap.to(this.sayEl, { opacity: 0, duration: .2 })
    gsap.timeline()
      .to(this.char, { y: -this.size() * .32, scaleY: 1.06, duration: .2, ease: 'power2.out' })
      .to(this.char, { y: this.hiddenY(), scaleY: .94, duration: .5, ease: 'power3.in' })
  }
  pose(p) {
    if (p === this.cur) return gsap.fromTo(this.char, { scaleY: .9, scaleX: 1.06 }, { scaleY: 1, scaleX: 1, duration: .6, ease: 'elastic.out(1,.4)' })
    const base = this.state === 'out' ? -this.size() * .18 : this.hiddenY()
    gsap.timeline()
      .to(this.char, { y: base + this.size() * .22, scaleY: .88, scaleX: 1.08, duration: .14, ease: 'power2.in' })
      .add(() => this.setPose(p))
      .to(this.char, { y: base - this.size() * .06, scaleY: 1.1, scaleX: .94, duration: .2, ease: 'power2.out' })
      .to(this.char, { y: base, scaleY: 1, scaleX: 1, duration: .55, ease: 'elastic.out(1,.45)' })
  }
  say(text, pose, back = 'hello', hold = 2600) {
    if (this.state !== 'out') this.show()
    if (pose) this.pose(pose)
    clearTimeout(this._h)
    gsap.fromTo(this.sayEl, { opacity: 0, y: 14, scale: .85 }, { opacity: 1, y: 0, scale: 1, duration: .45, ease: 'back.out(2.4)' })
    const dur = typeText(this.sayEl, text)
    if (!RM) gsap.fromTo(this.char, { rotation: -2 }, { rotation: 2, duration: .11, repeat: Math.max(2, Math.round(dur / 110)), yoyo: true, ease: 'sine.inOut', onComplete: () => gsap.to(this.char, { rotation: 0, duration: .2 }) })
    this._h = setTimeout(() => { gsap.to(this.sayEl, { opacity: 0, y: -8, duration: .3 }); if (back && this.state === 'out') this.pose(back) }, dur + hold)
  }
  lean(clientX) {
    if (RM || this.state !== 'out') return
    const r = this.el.getBoundingClientRect(), dx = (clientX - (r.left + r.width / 2)) / innerWidth
    gsap.to(this.el.querySelector('.clip'), { x: gsap.utils.clamp(-14, 14, dx * 40), duration: .8, ease: 'power3.out' })
    gsap.to(this.char, { rotation: gsap.utils.clamp(-8, 8, dx * 18), duration: .8, ease: 'power3.out', overwrite: 'auto' })
  }
}

/* ---------- video portals with a rotating ring of type ---------- */
$$('.portal.vid').forEach((p, k) => {
  const v = $('video', p), name = p.dataset.video
  v.poster = `b/${name}.jpg`
  const ring = $('.ring', p)
  const id = 'ringPath' + k
  ring.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="${id}" d="M100,100 m-88,0 a88,88 0 1,1 176,0 a88,88 0 1,1 -176,0"/></defs><text><textPath href="#${id}">SJEFEN ✦ THE SHACK ✦ SMASHED HOT ✦ SJEFEN ✦ THE SHACK ✦ SMASHED HOT ✦</textPath></text></svg>`
  if (!RM) gsap.to($('svg', ring), { rotation: 360, duration: 26, repeat: -1, ease: 'none', transformOrigin: '50% 50%' })
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!v.src) v.src = `b/${name}.mp4`; v.play().catch(() => {}) } else v.pause()
  }, { rootMargin: '200px' }).observe(p)
  gsap.from($('.disc', p), { scale: .5, rotation: -25, opacity: 0, duration: 1.1, ease: 'back.out(1.7)', scrollTrigger: { trigger: p, start: 'top 88%' } })
})

/* ---------- 01 HERO ---------- */
const WAVE = 'Smashed hot on the flat top ✦ Crispy lacy edges ✦ Loaded bites ✦ Legendary days ✦ '
$('#waveText').textContent = WAVE.repeat(4)
const waveTP = $('#waveText')
let waveOff = 0, waveBoost = 0
lenis.on('scroll', ({ velocity }) => { waveBoost = gsap.utils.clamp(-30, 30, velocity) })
if (!RM) gsap.ticker.add(() => {
  waveOff -= .045 + Math.abs(waveBoost) * .012; waveBoost *= .92
  if (waveOff < -25) waveOff += 25
  waveTP.setAttribute('startOffset', waveOff + '%')
})
const heroP = new Portal($('#heroPortal'))
const heroLines = [
  ['point', 'Psst. Build your own burger below!'],
  ['spatula', 'Every patty is smashed to order.'],
  ['wow', 'That crust though!'],
  ['think', 'Double or triple? Tough one.'],
  ['burger', 'This one has your name on it.']
]
let heroLine = 0
const pokeHero = () => { const [p, t] = heroLines[heroLine++ % heroLines.length]; heroP.say(t, p) }
$('#heroPortal').addEventListener('click', pokeHero)
$('#heroPortal').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pokeHero() } })

/* the burger: exploded on arrival, scroll stacks it layer by layer */
const HERO_KEYS = ['bunB', 'patty', 'cheese', 'patty', 'cheese', 'onion', 'pickles', 'lettuce', 'bunT']
const HERO_LAB = ['Toasted brioche', 'Smashed patty', 'American cheese', 'Second smash', 'More cheese', 'Red onion', 'Dill pickles', 'Crisp iceberg', 'Sesame brioche']
const HERO_ING = {
  bunB: ['bun-bottom', .9, 0, .6], patty: ['patty', 1, .34, .74], cheese: ['cheese', 1, .56, .62],
  onion: ['onion', .88, .5, .62], pickles: ['pickles', .8, .5, .62], lettuce: ['lettuce', 1.02, .45, .6], bunT: ['bun-top', .92, .42, 1]
}
const heroStack = $('#heroStack')
const heroLayers = HERO_KEYS.map((k, i) => {
  const d = document.createElement('div'); d.className = 'hl'
  const im = newF(HERO_ING[k][0], 520); if (i === 3) im.style.transform = 'scaleX(-1)'
  d.appendChild(im)
  { const l = document.createElement('p'); l.className = 'lab ' + (i % 2 ? 'l' : 'r'); l.innerHTML = '<b></b>'; l.firstChild.textContent = HERO_LAB[i]; d.appendChild(l) }
  heroStack.appendChild(d); return d
})
const heroLabs = heroLayers.map(d => $('.lab', d))
let heroGap = 40
function layoutHero() {
  const W = heroStack.clientWidth
  let cum = 0, top = 0
  HERO_KEYS.forEach((k, i) => {
    const [img, wf, sf, kf] = HERO_ING[k], [nw, nh] = sizes[img]
    const w = W * wf, h = w * nh / nw, bottom = i === 0 ? 0 : cum - h * sf
    cum = bottom + h * kf; top = Math.max(top, bottom + h)
    Object.assign(heroLayers[i].style, { width: w + 'px', left: (W - w) / 2 + 'px', bottom: bottom + 'px', zIndex: i + 1 })
  })
  heroStack.style.height = top + 'px'
  const r = $('#heroBurger').getBoundingClientRect(), hero = $('#hero').getBoundingClientRect()
  const ceiling = MOBILE ? $('.hero-copy').getBoundingClientRect().bottom - hero.top + 34 : 150
  const roomAbove = (r.bottom - hero.top) - top - ceiling
  heroGap = gsap.utils.clamp(10, W * .13, roomAbove / (HERO_KEYS.length - 1))
}
gsap.set('#heroBurger', { xPercent: -50 })
layoutHero()
const explodeY = i => -i * heroGap
const explodeR = i => (i % 2 ? -1 : 1) * (2 + (i % 3) * 1.5) * (i === 0 ? 0 : 1)
gsap.set(heroLayers, { y: explodeY, rotation: explodeR })
const bobs = heroLayers.map((d, i) => RM ? null : gsap.to($('img', d), { y: -7, duration: 1.6 + (i % 3) * .35, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: i * .12, paused: true }))
let stacked = false
const heroTL = gsap.timeline({
  scrollTrigger: {
    trigger: '#hero', start: 'top top', end: () => '+=' + innerHeight * 1.3, pin: true, scrub: .8, invalidateOnRefresh: true,
    onRefreshInit: layoutHero,
    onUpdate: st => {
      const p = st.progress
      bobs.forEach(b => b && (p > .02 ? b.pause() : b.resume()))
      if (p > .02) gsap.to(heroLayers.map(d => $('img', d)), { y: 0, duration: .3, overwrite: 'auto' })
      if (p > .94 && !stacked) { stacked = true; heroP.say('Stacked! Now build your own.', 'wow') }
      if (p < .6) stacked = false
    },
    onLeave: () => heroP.hide(),
    onEnterBack: () => { heroP.show(); setTimeout(() => heroP.say('Welcome back!', 'hello'), 500) }
  }
})
heroTL
  .to(['.hero-copy', '#stackHint'], { opacity: 0, y: -20, duration: .12 }, 0)
  .to('.cloud', { opacity: 0, scale: .6, duration: .12 }, 0)
  .to(heroLabs, { opacity: 1, duration: .1, stagger: .02 }, .04)
  .to('.hero-type img', { scale: .9, transformOrigin: '50% 0%', duration: 1 }, 0)
HERO_KEYS.forEach((k, i) => {
  const at = .14 + i * .085
  heroTL.to(heroLayers[i], { y: 0, rotation: 0, duration: .22, ease: 'power2.in' }, at)
  heroTL.to(heroLabs[i], { opacity: 0, x: (i % 2 ? -12 : 12), duration: .08 }, at + .2)
})
heroTL.to('#heroBurger', { scaleY: .94, scaleX: 1.03, transformOrigin: '50% 100%', duration: .05, ease: 'power2.out' }, .98)
  .to('#heroBurger', { scaleY: 1, scaleX: 1, duration: .1, ease: 'elastic.out(1,.4)' }, 1.03)
  .to('.cloud', { opacity: 1, scale: 1, duration: .1 }, 1.03)
  .to({}, { duration: .1 })

function heroIntro() {
  const tl = gsap.timeline()
  tl.from('.hero-type img', { yPercent: 40, scale: 1.12, opacity: 0, duration: 1.1, ease: 'power4.out' })
    .from(heroLayers.map(d => $('img', d)), { opacity: 0, scale: .6, y: 60, duration: .8, ease: 'back.out(1.6)', stagger: .07 }, '-=.8')
    .from('.hero-copy > *', { y: 30, opacity: 0, stagger: .1, duration: .7, ease: 'power3.out' }, '-=.7')
    .from('.cloud', { scale: 0, rotation: -20, duration: .8, ease: 'back.out(2)' }, '-=.5')
    .from('#heroPortal .disc, #heroPortal .rim', { scale: 0, duration: .7, ease: 'back.out(1.8)' }, '-=.7')
    .add(() => bobs.forEach(b => b && heroTL.scrollTrigger.progress < .02 && b.play()))
    .add(() => heroP.show(), '-=.2')
    .add(() => heroP.say('Hei! I\'m Sjefen. Scroll and I\'ll stack it.', 'talk'), '+=.5')
  if (!RM) gsap.to('.cloud', { y: -8, rotation: 3, duration: 2.1, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2 })
}
if (!RM && !MOBILE) {
  const hero = $('#hero')
  hero.addEventListener('pointermove', e => {
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5
    gsap.to('.hero-type img', { x: -nx * 24, y: -ny * 12, duration: 1, ease: 'power3.out' })
    gsap.to(heroStack, { x: nx * 22, rotation: nx * 3, duration: 1, ease: 'power3.out' })
    heroP.lean(e.clientX)
  })
}

/* ---------- 02 MENU showcase ---------- */
const ING_ICON = { patty: 'patty', cheese: 'cheese', onion: 'onion', pickles: 'pickles', bacon: 'bacon', lettuce: 'lettuce', tomato: 'tomato', jalapeno: 'jalapeno' }
const MENU = [
  { img: 'sig-smash', tag: 'Bestseller', name: 'Oklahoma Smash', heat: 1, price: 169, desc: 'Two patties smashed with thin onions straight into the beef, American cheese, pickles and Shack sauce on a soft brioche.', ings: ['patty', 'cheese', 'onion', 'pickles'], more: 1, nut: [1120, 64, 58] },
  { img: 'sig-legend', tag: 'New', name: 'The Legend', heat: 2, price: 219, desc: 'Triple smashed beef, double cheese, crispy bacon and our smoky Legende sauce. For the ones who earned the chain.', ings: ['patty', 'cheese', 'bacon', 'onion'], more: 2, nut: [1490, 96, 86] },
  { img: 'sig-chicken', tag: 'Crispy', name: 'Crispy Chicken', heat: 3, price: 159, desc: 'Buttermilk fried chicken thigh, extra crunchy, with iceberg, pickles and garlic mayo with a little kick.', ings: ['lettuce', 'pickles', 'tomato', 'jalapeno'], more: 1, nut: [980, 48, 44] },
  { img: 'sig-veggie', tag: 'Plant based', name: 'Green Smash', heat: 1, price: 155, desc: 'A crispy plant patty smashed just as hard, with cheese, tomato, red onion and a punchy herb sauce.', ings: ['tomato', 'onion', 'lettuce', 'cheese'], more: 1, nut: [860, 41, 32] }
]
const FLAME = on => `<svg viewBox="0 0 16 20" class="${on ? '' : 'off'}"><path d="M8 1c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-5 1-8z" fill="#EC6A58" stroke="#111" stroke-width="1.4"/></svg>`
let mi = 0, mBusy = false
const mBurger = $('#mBurger'), mPeek = $('#mPeek')
MENU.forEach((m, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', m.name)
  b.appendChild(newF(m.img, 70)); b.addEventListener('click', () => goMenu(i)); $('#mThumbs').appendChild(b)
})
function fillMenu(m) {
  $('#mTag').textContent = m.tag; $('#mName').textContent = m.name; $('#mDesc').textContent = m.desc
  $('#mHeat').innerHTML = [0, 1, 2, 3, 4].map(i => FLAME(i < m.heat)).join('') + `<span>${['', 'Mild', 'Warm', 'Spicy'][m.heat] || 'Hot'}</span>`
  $('#mIngs').innerHTML = m.ings.map(k => `<span style="background-image:url(img/${ING_ICON[k]}-800.webp)" title="${k}"></span>`).join('') + `<span>+${m.more}</span>`
  $('#mPrice').textContent = m.price + ',-'
  $('#mNut').innerHTML = [['Calories', 'kcal', m.nut[0]], ['Fat', 'g', m.nut[1]], ['Protein', 'g', m.nut[2]]].map(([a, b, c]) => `<div><small>${a}</small><em>${b}</em><b>${c}</b></div>`).join('')
  $$('#mThumbs button').forEach((b, i) => b.setAttribute('aria-current', i === mi ? 'true' : 'false'))
}
function goMenu(i, dir = i > mi ? 1 : -1) {
  if (mBusy || i === mi && mBurger.firstChild) return
  mBusy = true
  const old = mBurger.firstChild
  mi = (i + MENU.length) % MENU.length
  const m = MENU[mi], img = newF(m.img, 620)
  const next = MENU[(mi + 1) % MENU.length]
  const tl = gsap.timeline({ onComplete: () => { mBusy = false } })
  if (old) {
    tl.to(old, { xPercent: -70 * dir, rotation: -14 * dir, opacity: 0, scale: .8, duration: .5, ease: 'power3.in', onComplete: () => old.remove() })
      .to('.mc-left > *', { y: -16, opacity: 0, stagger: .03, duration: .25, ease: 'power2.in' }, 0)
  }
  tl.add(() => { mBurger.appendChild(img); fillMenu(m) })
    .fromTo(img, { xPercent: 70 * dir, rotation: 16 * dir, scale: .75, opacity: 0 }, { xPercent: 0, rotation: 0, scale: 1, opacity: 1, duration: .9, ease: 'back.out(1.4)' })
    .fromTo('.mc-left > *', { y: 22, opacity: 0 }, { y: 0, opacity: 1, stagger: .05, duration: .55, ease: 'power3.out' }, '<.1')
    .fromTo('#mNut > div', { y: -40 }, { y: 0, stagger: .07, duration: .7, ease: 'bounce.out' }, '<')
  const pk = newF(next.img, 400); gsap.to(mPeek, { opacity: 0, x: 40, duration: .3, onComplete: () => { mPeek.replaceChildren(pk); gsap.to(mPeek, { opacity: .95, x: 0, duration: .6, ease: 'power3.out' }) } })
}
mi = -1; goMenu(0, 1)
$('#mNext').addEventListener('click', () => { stopAuto(); goMenu(mi + 1, 1) })
$('#mPrev').addEventListener('click', () => { stopAuto(); goMenu(mi - 1, -1) })
let auto = setInterval(() => ScrollTrigger.isInViewport($('#mcard'), .4) && goMenu(mi + 1, 1), 6000)
const stopAuto = () => clearInterval(auto)
$('#mThumbs').addEventListener('click', stopAuto)
$('#mOrder').addEventListener('click', () => addCart(mBurger.firstChild, MENU[mi].name))
if (!RM) gsap.to(mBurger, { y: -12, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' })
gsap.from('.mh-t > *', { y: 60, opacity: 0, stagger: .12, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: '.menu-head', start: 'top 85%' } })
gsap.from('#mcard', { y: 100, opacity: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: '#mcard', start: 'top 90%' } })

/* ---------- 03 BUILD with Sjefen rising from the bottom ---------- */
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
const price = () => BASE + (state.patties - 1) * ING.patty.p + (state.cheese ? state.patties * ING.cheese.p : 0) + [...state.tops].reduce((a, t) => a + ING[t].p, 0)
let built = false
function renderBuild(animate = true) {
  const list = buildKeys(), W = wrapEl.clientWidth, L = layout(list.map(x => x[0]), W)
  gsap.to(stackEl, { height: Math.max(...L.map(l => l.top)), duration: animate ? .45 : 0, ease: 'power2.out' })
  const keep = new Set(list.map(x => x[1]))
  nodes.forEach((n, id) => { if (!keep.has(id)) { nodes.delete(id); gsap.to(n, { y: -160, rotation: gsap.utils.random(-30, 30), opacity: 0, duration: .4, ease: 'power2.in', onComplete: () => n.remove() }) } })
  list.forEach(([k, id], i) => {
    const l = L[i]
    let n = nodes.get(id), fresh = false
    if (!n) {
      n = document.createElement('div'); n.className = 'layer'; n.dataset.k = k
      const im = newF(ING[k].img, 420); if (/[13]$/.test(id)) im.style.transform = 'scaleX(-1)'
      n.appendChild(im); n.title = ING[k].n
      stackEl.appendChild(n); nodes.set(id, n); fresh = true
    }
    n.style.zIndex = i + 1
    if (fresh) {
      gsap.set(n, { width: l.w, bottom: l.bottom })
      if (animate) gsap.fromTo(n, { y: -innerHeight * .5, opacity: 0, rotation: gsap.utils.random(-12, 12) }, { y: 0, opacity: 1, rotation: 0, duration: .85, ease: 'bounce.out', delay: built ? 0 : i * .08 })
    } else gsap.to(n, { width: l.w, bottom: l.bottom, duration: animate ? .5 : 0, ease: 'back.out(1.6)' })
  })
  const pr = $('#price'), from = +pr.textContent || 0, to = price(), o = { v: from }
  gsap.to(o, { v: to, duration: .5, ease: 'power2.out', onUpdate: () => { pr.textContent = Math.round(o.v) } })
  syncChips()
}
const chipsEls = []
const chip = (label, sub, on, fn) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'
  b.innerHTML = '<span></span><small></small>'; b.firstChild.textContent = label; b.lastChild.textContent = sub || ''
  b.addEventListener('click', fn); b._on = on; chipsEls.push(b); return b
}
function syncChips() { chipsEls.forEach(c => c.setAttribute('aria-pressed', c._on() ? 'true' : 'false')) }

// the riser: Sjefen pops up from behind the ticker to react, then ducks
const riser = $('#riser'), rImg = $('#riserImg'), rSay = $('#riserSay')
let rUp = false, rPose = '', rTimer
bImg(rImg, 'pose-hello', 260); rPose = 'hello'
gsap.set(rImg, { yPercent: 110 })
function rSet(p) { if (p !== rPose) { rPose = p; bImg(rImg, 'pose-' + p, 260) } }
function react(p, text, hold = 2600) {
  clearTimeout(rTimer)
  const tl = gsap.timeline()
  if (rUp) tl.to(rImg, { yPercent: 18, scaleY: .9, duration: .14, ease: 'power2.in' })
  tl.add(() => rSet(p))
    .to(rImg, { yPercent: -6, scaleY: 1.08, scaleX: .95, duration: .26, ease: 'power2.out' })
    .to(rImg, { yPercent: 0, scaleY: 1, scaleX: 1, duration: .6, ease: 'elastic.out(1,.45)' })
  rUp = true
  gsap.fromTo(rSay, { opacity: 0, y: 16, scale: .85 }, { opacity: 1, y: 0, scale: 1, duration: .45, ease: 'back.out(2.4)' })
  const dur = typeText(rSay, text)
  if (!RM) gsap.fromTo(rImg, { rotation: -2 }, { rotation: 2, duration: .11, repeat: Math.max(2, Math.round(dur / 110)), yoyo: true, ease: 'sine.inOut', delay: .3, onComplete: () => gsap.to(rImg, { rotation: 0, duration: .2 }) })
  rTimer = setTimeout(() => { gsap.to(rSay, { opacity: 0, y: -8, duration: .3 }); rSet('think') }, dur + hold)
}
function duck() {
  if (!rUp) return
  rUp = false; clearTimeout(rTimer)
  gsap.to(rSay, { opacity: 0, duration: .2 })
  gsap.timeline().to(rImg, { yPercent: -8, duration: .18, ease: 'power2.out' }).to(rImg, { yPercent: 110, duration: .45, ease: 'power3.in' })
}
;[['Single', 1], ['Double', 2], ['Triple', 3]].forEach(([l, n]) => $('#pattyChips').appendChild(chip(l, n > 1 ? '+' + (n - 1) * 45 : '', () => state.patties === n, () => {
  state.patties = n; renderBuild()
  n === 3 ? react('wow', 'Triple?! Stand back, I\'m smashing.') : react(n === 1 ? 'think' : 'spatula', n === 1 ? 'Single and proud.' : 'Double. The sweet spot.')
})))
;[['American', true], ['No cheese', false]].forEach(([l, v]) => $('#cheeseChips').appendChild(chip(l, v ? '+15 per patty' : '', () => state.cheese === v, () => {
  state.cheese = v; renderBuild(); v ? react('point', 'Melty. Good call.') : react('think', 'No cheese? Brave.')
})))
const LINES = { bacon: ['wow', 'Bacon! Crispy choice.'], onion: ['point', 'Classic. Respect.'], pickles: ['spatula', 'Pickles are elite.'], jalapeno: ['wow', 'Spicy! I like you.'], tomato: ['point', 'Fresh choice.'], lettuce: ['think', 'A bit of green. Nice.'] }
TOPS.forEach(t => $('#topChips').appendChild(chip(ING[t].n, ING[t].p ? '+' + ING[t].p : '', () => state.tops.has(t), () => {
  const add = !state.tops.has(t)
  add ? state.tops.add(t) : state.tops.delete(t); renderBuild()
  if (add && state.tops.size >= 5) react('dance', 'Okay, Legend. That\'s a tower.')
  else if (add) react(...LINES[t])
  else react('think', 'Off it goes.')
})))
stackEl.addEventListener('click', e => {
  const n = e.target.closest('.layer'); if (!n) return
  const k = n.dataset.k
  if (TOPS.includes(k)) { state.tops.delete(k); renderBuild(); react('think', 'Off it goes.') }
  else if (k === 'cheese') { state.cheese = false; renderBuild(); react('think', 'No cheese? Brave.') }
  else if (k === 'patty' && state.patties > 1) { state.patties--; renderBuild(); react('point', 'One less patty, noted.') }
})
$('#surprise').addEventListener('click', () => {
  state.patties = 1 + Math.floor(Math.random() * 3); state.cheese = Math.random() > .15
  state.tops = new Set(TOPS.filter(() => Math.random() > .5)); if (!state.tops.size) state.tops.add('pickles')
  nodes.forEach(n => n.remove()); nodes.clear(); built = false; renderBuild(); built = true
  react('spatula', 'Trust me on this one.')
})
$('#reset').addEventListener('click', () => { state.patties = 1; state.cheese = false; state.tops.clear(); renderBuild(); react('think', 'Clean slate. Let\'s go again.') })
const TIPS = ['Every patty is smashed to order.', 'That crust has a name: Maillard. I call it magic.', 'Tap a layer to take it off.', 'Allergen info? Just ask the crew.']
let tip = 0
const poke = () => react('talk', TIPS[tip++ % TIPS.length])
riser.addEventListener('click', poke)
riser.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke() } })
$('#build').addEventListener('pointermove', e => {
  if (RM || !rUp) return
  const r = riser.getBoundingClientRect(), dx = (e.clientX - (r.left + r.width / 2)) / innerWidth
  gsap.to(riser, { rotation: gsap.utils.clamp(-7, 7, dx * 16), x: gsap.utils.clamp(-20, 20, dx * 50), duration: .8, ease: 'power3.out' })
})
ScrollTrigger.create({
  trigger: '#build', start: 'top 55%', once: true,
  onEnter: () => { renderBuild(true); built = true }
})
ScrollTrigger.create({
  trigger: '#build', start: 'top 40%', end: 'bottom 60%',
  onEnter: () => setTimeout(() => react('hello', 'Let\'s build a legend!'), 500),
  onEnterBack: () => react('hello', 'Back for more?'),
  onLeave: duck, onLeaveBack: duck
})
const TK = ['Build it', 'Smash it', 'Stack it', 'Sauce it', 'Love it', 'Repeat']
$('#ticker').innerHTML = [...TK, ...TK, ...TK, ...TK].map(t => `<span>${t} ✦</span>`).join('')
if (!RM) gsap.to('#ticker', { xPercent: -50, duration: 22, repeat: -1, ease: 'none' })
gsap.from('.b-head > *', { y: 60, opacity: 0, stagger: .1, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: '#build', start: 'top 70%' } })
gsap.from('.grp, .b-actions, .total', { y: 40, opacity: 0, stagger: .07, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.b-grid', start: 'top 80%' } })
gsap.from('.plate', { scale: .4, duration: 1.1, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.b-grid', start: 'top 80%' } })
addEventListener('resize', () => built && renderBuild(false))

/* ---------- cart + order confirmed ---------- */
let cart = 0
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200) }
function addCart(fromEl, label) {
  cart++; $('#cartCount').textContent = cart
  if (fromEl) {
    const r = fromEl.getBoundingClientRect(), c = $('#cartBtn').getBoundingClientRect()
    const f = fromEl.cloneNode(true); f.className = 'flyer'; f.removeAttribute('id')
    Object.assign(f.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' })
    document.body.appendChild(f)
    gsap.to(f, { x: c.left + c.width / 2 - r.left - r.width / 2, y: c.top - r.top - r.height / 2 + 10, scale: .1, rotation: 30, duration: .8, ease: 'power3.in', onComplete: () => { f.remove(); gsap.fromTo('#cartBtn', { scale: 1.15 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.4)' }) } })
  }
  if (label) toast(label + ' added')
}
$('#addBurger').addEventListener('click', () => {
  addCart(stackEl, null); react('burger', 'Legend move incoming!', 1200)
  setTimeout(openConfirm, 1100)
})
function openConfirm() {
  const m = $('#confirm'); m.hidden = false; lenis.stop()
  gsap.fromTo('.cf-card', { y: 80, scale: .8, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .7, ease: 'back.out(1.8)' })
  gsap.fromTo('.cf-card img', { y: 60, rotation: -12 }, { y: 0, rotation: 0, duration: .9, ease: 'elastic.out(1,.5)', delay: .15 })
  $('#confirmClose').focus()
}
function closeConfirm() { $('#confirm').hidden = true; lenis.start(); $('#addBurger').focus() }
$('#confirmClose').addEventListener('click', closeConfirm)
$('#confirm').addEventListener('click', e => { if (e.target.id === 'confirm') closeConfirm() })
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#confirm').hidden) closeConfirm() })
$('#cartBtn').addEventListener('click', () => toast(cart ? `${cart} item${cart > 1 ? 's' : ''} in your order` : 'Your order is empty. Build a burger!'))

/* ---------- 04 SHACK LIFE ---------- */
gsap.from('.w-head h2, .w-head p, .w-head .kicker', { y: 50, opacity: 0, stagger: .1, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: '.w-head', start: 'top 80%' } })
$$('.w').forEach((w, i) => {
  gsap.fromTo(w, { clipPath: 'inset(100% 0 0 0 round 26px)', y: 60 }, { clipPath: 'inset(0% 0 0 0 round 26px)', y: 0, duration: 1.1, ease: 'power4.out', delay: (i % 4) * .08, scrollTrigger: { trigger: w, start: 'top 92%' } })
  const v = $('video', w)
  if (v) new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}) } else v.pause() }, { rootMargin: '200px' }).observe(w)
  const im = $('img', w)
  if (im && !RM) gsap.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: true } })
})

/* ---------- 05 LEGENDE ---------- */
const lgP = new Portal($('#lgPortal'))
const tiers = $$('#tiers li')
let tierOn = -1
function setTier(i) {
  if (i === tierOn) return
  tierOn = i
  tiers.forEach((t, k) => t.classList.toggle('on', k === i))
  lgP.say(tiers[i].dataset.say, tiers[i].dataset.pose, null, 3000)
}
gsap.from('.lg-copy > *', { y: 50, opacity: 0, stagger: .12, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: '#legend', start: 'top 70%' } })
gsap.from('.lg-phone .ph', { y: 120, rotation: 8, opacity: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '#legend', start: 'top 70%' } })
gsap.from('.tiers li', { x: 60, opacity: 0, stagger: .1, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '#legend', start: 'top 65%' } })
if (!MOBILE) {
  ScrollTrigger.create({
    trigger: '#legend', start: 'top top', end: '+=160%', pin: true, scrub: true,
    onUpdate: s => { gsap.set('#lgBar', { scaleX: s.progress }); setTier(s.progress < .34 ? 0 : s.progress < .68 ? 1 : 2) },
    onEnter: () => lgP.show(), onLeaveBack: () => { lgP.hide(); tierOn = -1; tiers.forEach(t => t.classList.remove('on')) }
  })
} else {
  ScrollTrigger.create({ trigger: '#legend', start: 'top 60%', onEnter: () => lgP.show() })
  tiers.forEach((t, i) => ScrollTrigger.create({ trigger: t, start: 'top 75%', onEnter: () => setTier(i), onEnterBack: () => setTier(i) }))
}

/* ---------- 06 FIND US ---------- */
const LOCS = [['Haugesund', 'Smedasundet'], ['Mariero', 'Stavanger'], ['Sandnes', 'Langgata'], ['Bryne', 'Jæren']]
const now = new Date(), hr = now.getHours() + now.getMinutes() / 60, sunday = now.getDay() === 0
const openNow = sunday ? hr >= 13 && hr < 21 : hr >= 11 && hr < 22
LOCS.forEach(([n, a]) => {
  const li = document.createElement('li')
  li.innerHTML = '<div><h4></h4><small></small></div><span class="st"></span>'
  $('h4', li).textContent = n; $('small', li).textContent = a + (sunday ? ' · 13 to 21' : ' · 11 to 22')
  const st = $('.st', li); st.textContent = openNow ? 'Open now' : 'Opens ' + (sunday ? '13:00' : '11:00'); st.classList.add(openNow ? 'open' : 'closed')
  $('#locList').appendChild(li)
})
gsap.fromTo('#locList li', { x: 50, opacity: 0 }, { x: 0, opacity: 1, stagger: .08, duration: .7, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '#locList', start: 'top 85%' } })
gsap.from('.f-list h2, .f-list .kicker', { y: 50, opacity: 0, stagger: .1, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: '#find', start: 'top 75%' } })
const findP = new Portal($('#findPortal'))
const findLines = [['wow', 'Four hot plates and counting!'], ['spatula', 'Fresh smash, every single order.'], ['think', 'Closest one? Tap a Shack.'], ['dance', 'See you there!']]
let fl = 0
const pokeFind = () => { const [p, t] = findLines[fl++ % findLines.length]; findP.say(t, p, 'point') }
$('#findPortal').addEventListener('click', pokeFind)
$('#findPortal').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pokeFind() } })
$$('#locList li').forEach((li, i) => {
  const n = LOCS[i][0]
  const line = () => findP.say(openNow ? n + ' is open. Go go go!' : n + ' fires up at ' + (sunday ? '13' : '11') + '.', i % 2 ? 'point' : 'hello', 'point', 1800)
  li.addEventListener('mouseenter', line); li.addEventListener('click', line)
})
ScrollTrigger.create({
  trigger: '.f-mascot', start: 'top 65%', end: 'bottom 15%',
  onEnter: () => { findP.show(.2); setTimeout(() => findP.say('Hungry? Pick your Shack.', 'point', 'point'), 900) },
  onEnterBack: () => findP.show(),
  onLeave: () => findP.hide(), onLeaveBack: () => findP.hide()
})
gsap.from('#findPortal .disc, #findPortal .rim', { scale: 0, duration: .8, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.f-mascot', start: 'top 75%' } })
if (!RM && !MOBILE) $('#find').addEventListener('pointermove', e => findP.lean(e.clientX))

/* ---------- footer ---------- */
gsap.from('.ft-word img', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '.ft-word', start: 'top 95%' } })
gsap.from('.ft-bye > *', { y: 40, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '#footer', start: 'top 75%' } })
$('#news').addEventListener('submit', e => { e.preventDefault(); $('button', e.target).textContent = 'You\'re in!' })

/* ---------- preloader ---------- */
const critical = $$('#hero img, #loader img')
let loaded = 0
const bar = $('.ld-bar i')
const tick = () => { loaded++; gsap.to(bar, { width: Math.min(100, loaded / critical.length * 100) + '%', duration: .3 }) }
const imgReady = Promise.all(critical.map(i => i.complete ? (tick(), 0) : new Promise(r => { i.addEventListener('load', () => { tick(); r() }, { once: true }); i.addEventListener('error', r, { once: true }) })))
gsap.from('.ld-char', { yPercent: 70, duration: .8, ease: 'back.out(1.7)', delay: .1 })
gsap.from('.ld-logo', { scale: .6, opacity: 0, duration: .7, ease: 'back.out(2)', delay: .25 })
Promise.all([imgReady, document.fonts.ready, new Promise(r => setTimeout(r, 1100))]).then(() => {
  gsap.to(bar, { width: '100%', duration: .2 })
  gsap.timeline({ delay: .2 })
    .to('.ld-char', { yPercent: 80, duration: .35, ease: 'power3.in' })
    .to('#loader', { yPercent: -100, duration: .8, ease: 'power4.inOut' }, '-=.05')
    .add(heroIntro, '-=.35')
    .add(() => { $('#loader').remove(); lenis.start(); ScrollTrigger.refresh() })
})
