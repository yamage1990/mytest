import { addFollowup, createCustomer, getState, patchCustomer, patchTodo, searchSkill } from './store.js'

export function workbenchPlugin() {
  return {
    name: 'workbench-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || '/', 'http://127.0.0.1')
        if (!url.pathname.startsWith('/api/')) return next()
        try {
          await handle(req, res, url)
        } catch (error) {
          send(res, error.status || 500, { error: error.message || '服务器错误' })
        }
      })
    },
  }
}

async function handle(req, res, url) {
  const { pathname } = url
  const method = req.method || 'GET'

  if (method === 'GET' && pathname === '/api/state') {
    send(res, 200, await getState())
    return
  }

  if (method === 'POST' && pathname === '/api/customers') {
    const body = await readBody(req)
    send(res, 201, await createCustomer(body))
    return
  }

  const customerMatch = pathname.match(/^\/api\/customers\/([^/]+)$/)
  if (customerMatch && method === 'PATCH') {
    const body = await readBody(req)
    send(res, 200, await patchCustomer(decodeURIComponent(customerMatch[1]), body))
    return
  }

  const followMatch = pathname.match(/^\/api\/customers\/([^/]+)\/followups$/)
  if (followMatch && method === 'POST') {
    const body = await readBody(req)
    send(res, 201, await addFollowup(decodeURIComponent(followMatch[1]), body))
    return
  }

  const todoMatch = pathname.match(/^\/api\/todos\/([^/]+)$/)
  if (todoMatch && method === 'PATCH') {
    const body = await readBody(req)
    send(res, 200, await patchTodo(decodeURIComponent(todoMatch[1]), body))
    return
  }

  if (method === 'POST' && pathname === '/api/search') {
    const body = await readBody(req)
    send(res, 200, await searchSkill(body))
    return
  }

  send(res, 404, { error: '没有这个接口' })
}

function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => {
      if (!chunks.length) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(Object.assign(new Error('请求不是合法 JSON'), { status: 400 }))
      }
    })
    req.on('error', reject)
  })
}
