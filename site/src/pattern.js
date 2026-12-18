// Hand-drawn food doodle tile, used as a CSS mask so its colour can follow the scroll.
// Drawn on a 420 x 420 tile, single stroke weight, round caps, so it reads like sticker doodles.

const burger = `
  <path d="M-30 2a30 24 0 0 1 60 0z"/>
  <path d="M-14-10l3 1M0-14l3 1M12-9l3 1M-6-4l3 1M8-3l3 1"/>
  <path d="M-33 9q5 6 11 0t11 0 11 0 11 0 11 0 11 0"/>
  <rect x="-31" y="14" width="62" height="10" rx="5"/>
  <path d="M-30 29h60q0 11-11 11h-38q-11 0-11-11z"/>`

const fries = `
  <path d="M-20-4l6 40h28l6-40z"/>
  <path d="M-13-4l-4-26M-5-4l-1-32M3-4l2-30M11-4l5-24"/>
  <path d="M-6 13q6 6 12 0"/><circle cx="-7" cy="6" r="1.6"/><circle cx="7" cy="6" r="1.6"/>`

const pickle = `
  <circle r="17"/><circle r="11"/>
  <path d="M0-6v-2M5 3l2 1M-5 3l-2 1M4-4l1-1M-4-4l-1-1"/>`

const cup = `
  <path d="M-15-18l4 42h22l4-42z"/><path d="M-19-18h38"/><path d="M-17-24h34v6h-34z"/>
  <path d="M3-24l7-22h9"/><path d="M-9 0h18"/>`

const bolt = `<path d="M5-26l-16 28h12l-6 24 18-30h-12z"/>`

const sparkle = `<path d="M0-13q2 11 13 13-11 2-13 13-2-11-13-13 11-2 13-13z"/>`

const spatula = `
  <rect x="-13" y="-34" width="26" height="24" rx="4"/>
  <path d="M-5-29v14M0-29v14M5-29v14M0-10v40"/>`

const cheese = `<path d="M-22-10h44v13q-4 11-8 1-3-5-6 6-4 11-8 0-3-7-8 2-4 7-7-4-3 6-7-3z"/>`

const bottle = `
  <path d="M-11-6q0-10 6-14v-10h10v10q6 4 6 14v34h-22z"/><path d="M-7-36h14"/>
  <path d="M-11 6h22"/>`

const smile = `<circle r="15"/><circle cx="-5" cy="-3" r="1.8"/><circle cx="5" cy="-3" r="1.8"/><path d="M-7 4q7 7 14 0"/>`

const seeds = `<path d="M-14 0l5 2M0-8l5 2M10 6l5 2M-4 12l5 2"/>`

const items = [
  [burger, 70, 70, -12], [pickle, 205, 48, 0], [fries, 330, 82, 10],
  [sparkle, 145, 150, 0], [cup, 255, 175, -8], [bolt, 380, 190, 14],
  [cheese, 60, 215, 6], [spatula, 170, 270, 24], [seeds, 300, 268, 0],
  [smile, 385, 300, 0], [bottle, 60, 345, -14], [burger, 255, 360, 9],
  [sparkle, 370, 395, 0], [pickle, 140, 395, 0], [seeds, 10, 140, 30]
]

const g = items.map(([d, x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${d}</g>`).join('')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 420 420" fill="none" stroke="#000" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${g}</svg>`

export const patternURL = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' '))}")`
