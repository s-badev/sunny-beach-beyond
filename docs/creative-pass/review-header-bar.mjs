// Temporary contact sheets for manual visual review; no images are written to the repository.
import os from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from './browser.mjs'

const b = await browser()
const routes = ['/', '/discover', '/plan']
const widths = [360, 390, 768, 1440, 1920]
const targets = ['.coast-chapters__intro', '.discover-controls__heading', '#map']
const output = []
try {
  for (const width of widths) {
    const tileWidth = Math.min(width, 390)
    const tileHeight = Math.round(900 * tileWidth / width)
    for (const position of ['top', 'middle', 'bottom']) {
      const layers = []
      for (const [row, language] of ['bg', 'en'].entries()) for (const [column, route] of routes.entries()) {
        await b.viewport(width)
        await b.nav(route)
        await b.lang(language)
        await sleep(450)
        if (position === 'middle') {
          await b.evaluate(`document.querySelector(${JSON.stringify(targets[column])}).scrollIntoView({block:'start',behavior:'instant'})`)
          await sleep(100)
        }
        if (position === 'bottom') {
          await b.evaluate('window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})')
          await sleep(100)
        }
        const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 72, captureBeyondViewport: false })
        const image = await sharp(Buffer.from(shot.data, 'base64')).resize(tileWidth, tileHeight).jpeg({quality:75}).toBuffer()
        layers.push({input:image,left:column*tileWidth,top:row*tileHeight})
      }
      const name = path.join(os.tmpdir(), `sunny-header-review-${width}-${position}.jpg`)
      await sharp({create:{width:tileWidth*3,height:tileHeight*2,channels:3,background:'#082A3C'}}).composite(layers).jpeg({quality:78}).toFile(name)
      output.push(name)
    }
  }
} finally { b.close() }
console.log(output.join('\n'))
