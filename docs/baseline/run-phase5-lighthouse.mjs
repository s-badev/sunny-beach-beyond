import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const chromeExe = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const lighthouseModule = process.env.LIGHTHOUSE_MODULE
if (!lighthouseModule) throw new Error('Set LIGHTHOUSE_MODULE to lighthouse/core/index.js')
const lighthouse = (await import(pathToFileURL(lighthouseModule).href)).default
const desktopConfig = (await import(pathToFileURL(path.join(path.dirname(lighthouseModule), 'config/desktop-config.js')).href)).default
const names = { '/': 'home', '/discover': 'discover', '/plan': 'plan' }
const base = 'http://127.0.0.1:4173'
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

for (const [route, name] of Object.entries(names)) {
  for (const profile of ['mobile', 'desktop']) {
    const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'sunny-lh-'))
    const chrome = spawn(chromeExe, [
      '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-extensions',
      '--no-first-run', '--remote-debugging-port=0', '--user-data-dir=' + userData,
      '--host-resolver-rules=MAP fonts.googleapis.com ~NOTFOUND,MAP fonts.gstatic.com ~NOTFOUND',
      'about:blank'
    ], { stdio: 'ignore', windowsHide: true })
    try {
      const portFile = path.join(userData, 'DevToolsActivePort')
      let port
      for (let i = 0; i < 100; i++) {
        if (fs.existsSync(portFile)) {
          port = Number(fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0])
          break
        }
        await sleep(100)
      }
      if (!port) throw new Error('Chrome DevTools port unavailable')
      const options = {
        port, hostname: '127.0.0.1', onlyCategories: ['performance', 'accessibility'],
        maxWaitForLoad: 30000, throttlingMethod: 'simulate'
      }
      if (profile === 'mobile') {
        options.formFactor = 'mobile'
        options.screenEmulation = { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false }
      } else {
        options.formFactor = 'desktop'
        options.screenEmulation = { mobile: false, width: 1440, height: 900, deviceScaleFactor: 1, disabled: false }
      }
      const result = await lighthouse(base + route, options, profile === 'desktop' ? desktopConfig : undefined)
      const output = path.join(root, 'docs/baseline', 'phase-5-lighthouse-' + name + '-' + profile + '-final.json')
      fs.writeFileSync(output, JSON.stringify(result.lhr))
      const lhr = result.lhr
      console.log(JSON.stringify({
        route, profile, performance: lhr.categories.performance.score,
        accessibility: lhr.categories.accessibility.score,
        lcp: lhr.audits['largest-contentful-paint'].numericValue,
        cls: lhr.audits['cumulative-layout-shift'].numericValue,
        bytes: lhr.audits['total-byte-weight'].numericValue,
        output
      }))
    } finally {
      chrome.kill()
      await sleep(400)
    }
  }
}
