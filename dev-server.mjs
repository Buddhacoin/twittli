// Twittli's community preview. All state lives in one browser tab.
import { createServer } from 'node:http'
import { existsSync, readFileSync } from 'node:fs'
import { english } from './english.mjs'

function sandbox() {
  const name = ru ? 'Строитель' : 'Builder'
  const player = { id: 1, name, pet:['sprout','onyx','jade','bunny'][Math.floor(Math.random()*4)], look: null, skill: null, history: [], items: [] }
  const blocks = new Map(), digs = new Map()
  const record = step => {
    player.history.unshift(step)
    player.history.length = Math.min(10, player.history.length)
    return { ok: true }
  }
  key = 'sandbox'
  login = profile = () => {
    modal(player.name, ru ? 'Локальная игра до перезагрузки страницы.' : 'Local preview. Reload to reset.', [
      [ru ? 'Играть' : 'Play', close],
      [ru ? 'EN' : 'RU', () => location.search = ru ? '?lang=en' : '?lang=ru']
    ])
  }
  $('team').onclick = profile
  $('support').hidden = true
  $('support').style.display = 'none'
  api = async (op, { x, y, z, material, skill, look } = {}) => {
    const cell = [x, y, z].join(), column = [x, z].join()
    switch (op) {
      case 'login':
      case 'log':
        return player
      case 'sync':
        return { peers: [], blocks: [...blocks.values()], digs: [...digs.values()] }
      case 'dress':
        player.look = look.slice()
        return { look: player.look }
      case 'place':
        if (material === -1) {
          if (!blocks.delete(cell)) throw Error('Empty cell')
        } else {
          if (blocks.has(cell)) throw Error('Occupied')
          blocks.set(cell, { x, y, z, material, owner: player.id })
        }
        return record({ x, y, z, material })
      case 'dig': {
        const depth = digs.get(column)?.depth || 0
        if (!ground.canDig(x, z) || depth >= Math.min(3, ground.surface(x, z)) ||
            [...blocks.values()].some(b => b.x === x && b.z === z)) throw Error('Cannot dig here')
        digs.set(column, { x, z, depth: depth + 1 })
        return record({ x, y: ground.surface(x, z) - depth - 1, z, material: -2 })
      }
      case 'learn': {
        const steps = player.history.slice(0, skill).reverse()
        if (steps.length < 2 || steps.some(b => b.material < 0)) throw Error('Build at least two blocks')
        const start = steps[0]
        player.skill = steps.map(b => [b.x - start.x, b.y - start.y, b.z - start.z, b.material])
        return { pattern: player.skill }
      }
      default:
        throw Error('Unavailable in preview')
    }
  }
}

const assets = new Set(['index.html', 'vendor/three.min.js', 'ground.js', 'figures.js', 'valley.js',
  'world.js', 'wardrobe.js', 'shop.js', 'twittli.svg', 'orb.svg'])
if (existsSync(new URL('orb.png', import.meta.url))) assets.add('orb.png')
const types = { png: 'image/png', js: 'text/javascript', html: 'text/html', svg: 'image/svg+xml' }
const host = '127.0.0.1'
const server = createServer((req, res) => {
  const [pathname, query] = req.url.split('?')
  const file = pathname === '/' ? 'index.html' : pathname.replace(/^\/(ru\/)?/, '')
  if (req.headers.host !== host + ':' + server.address().port ||
      !['HEAD', 'GET'].includes(req.method) || !assets.has(file)) {
    res.writeHead(404).end()
    return
  }
  const russian = pathname.startsWith('/ru/') || new URLSearchParams(query).get('lang') === 'ru'
  const type = types[file.split('.').pop()]
  let body = file === 'shop.js' ? '(' + sandbox.toString() + ')()' : readFileSync(new URL(file, import.meta.url), file.endsWith('.png') ? null : 'utf8')
  if (['world.js', 'wardrobe.js', 'index.html'].includes(file) && !russian) {
    body = english(body).replace('lang="ru"', 'lang="en"')
  }
  if (file === 'index.html' && russian) body = body.replace(/src="(?!\/)/g, 'src="/ru/')
  res.writeHead(200, {
    'Content-Type': type + '; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'self'; connect-src 'none'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
  })
  res.end(body)
})
server.listen(Number(process.env.PORT ?? 8787), host, () => {
  console.log('Twittli preview http://' + host + ':' + server.address().port)
})
export { server }
