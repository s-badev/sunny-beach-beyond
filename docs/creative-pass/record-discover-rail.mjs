// Records a short scroll through Beaches (headless screencast, normal motion) and samples the frames into
// docs/creative-pass/discover-approved/8-rail-…jpg together with the paused prelude frames.
// `node docs/creative-pass/record-discover-rail.mjs` — a headless frame sample, not a device smoothness test.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from './browser.mjs'
const dir = path.join(process.cwd(), 'docs/creative-pass/discover-approved')
const b = await browser()
try {
  await b.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  // Prelude, paused at fixed times after a fresh entry from the view controls.
  await b.nav('http://127.0.0.1:4173/discover?view=areas'); await b.lang('en')
  await b.evaluate(`document.querySelector('.discover-view[data-view="beaches"]').click()`); await sleep(60)
  const prelude = []
  for (const t of [0, 300, 650, 1000, 1500]) {
    await b.evaluate(`document.getAnimations().filter(a => a.id === 'shoreline-prelude').forEach(a => { a.pause(); a.currentTime = ${t} })`); await sleep(60)
    prelude.push(Buffer.from((await b.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
  }
  await b.evaluate(`document.getAnimations().filter(a => a.id === 'shoreline-prelude').forEach(a => a.finish())`); await sleep(300)
  // Scroll recording: smooth wheel-sized steps, frames timestamped by the browser.
  const frames = []
  let first = null
  b.on('Page.screencastFrame', f => { first ??= f.metadata.timestamp; frames.push({ t: (f.metadata.timestamp - first) * 1000, data: f.data }); void b.send('Page.screencastFrameAck', { sessionId: f.sessionId }) })
  await b.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 720, maxHeight: 450, everyNthFrame: 1 })
  for (let i = 0; i < 80; i++) { await b.evaluate(`scrollBy({ top: 36, behavior: 'instant' })`); await sleep(33) }
  await sleep(400)
  await b.send('Page.stopScreencast'); b.on('Page.screencastFrame', null)
  console.log(JSON.stringify({ frames: frames.length, ms: Math.round(frames.at(-1)?.t ?? 0), active: await b.evaluate(`[...document.querySelectorAll('.shoreline-rail__dots button')].findIndex(e => e.getAttribute('aria-current') === 'true')`) }))
  const pick = frames.filter((_, i, all) => i % Math.max(1, Math.floor(all.length / 7)) === 0).slice(0, 7)
  const tiles = await Promise.all([...prelude, ...pick.map(f => Buffer.from(f.data, 'base64'))].map(t => sharp(t).resize(576, 360).toBuffer()))
  await sharp({ create: { width: 4 * 584 - 8, height: Math.ceil(tiles.length / 4) * 368 - 8, channels: 3, background: '#666' } }).composite(tiles.map((input, i) => ({ input, left: (i % 4) * 584, top: Math.floor(i / 4) * 368 }))).jpeg({ quality: 76, mozjpeg: true }).toFile(path.join(dir, '8-rail-prelude-0-300-650-1000-1500ms-and-recorded-scroll.jpg'))
  fs.writeFileSync(path.join(dir, 'rail-recording.json'), JSON.stringify({ frames: frames.length, ms: Math.round(frames.at(-1)?.t ?? 0), timestamps: frames.map(f => Math.round(f.t)) }, null, 2) + '\n')
} finally { b.close() }
