#!/usr/bin/env node

const port = Number(process.env.DSH_CDP_PORT || process.argv[2] || 9333)
const baseUrl = `http://127.0.0.1:${port}`

async function findDshTarget() {
  const response = await fetch(`${baseUrl}/json/list`)
  if (!response.ok) throw new Error(`CDP target list returned ${response.status}`)
  const targets = await response.json()
  const target = targets.find(item => item.type === 'page' && item.url?.startsWith('http://127.0.0.1:3080/'))
  if (!target?.webSocketDebuggerUrl) throw new Error('No DSH page target found')
  return target
}

function createCdpClient(webSocketUrl) {
  const socket = new WebSocket(webSocketUrl)
  const pending = new Map()
  let nextId = 1

  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data)
    if (!message.id || !pending.has(message.id)) return
    const { resolve, reject } = pending.get(message.id)
    pending.delete(message.id)
    if (message.error) reject(new Error(`${message.error.code}: ${message.error.message}`))
    else resolve(message.result)
  })

  const ready = new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true })
    socket.addEventListener('error', () => reject(new Error('CDP WebSocket connection failed')), { once: true })
  })

  return {
    async send(method, params = {}) {
      await ready
      const id = nextId
      nextId += 1
      const response = new Promise((resolve, reject) => pending.set(id, { resolve, reject }))
      socket.send(JSON.stringify({ id, method, params }))
      return response
    },
    close() { socket.close() },
  }
}

async function main() {
  const target = await findDshTarget()
  const cdp = createCdpClient(target.webSocketDebuggerUrl)

  async function evaluate(expression) {
    const response = await cdp.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    })
    if (response.exceptionDetails) {
      throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text)
    }
    return response.result.value
  }

  async function waitFor(expression, message, timeoutMs = 20_000) {
    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline) {
      if (await evaluate(expression)) return
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    throw new Error(message)
  }

  try {
    await cdp.send('Runtime.enable')
    await waitFor(
      `Boolean(document.querySelector('#dsh-market-workspace-trigger'))`,
      'Plugin market trigger did not appear',
    )
    const shell = await evaluate(`({
      title: document.title,
      triggerLabel: document.querySelector('#dsh-market-workspace-trigger')?.getAttribute('aria-label')
    })`)

    await evaluate(`document.querySelector('#dsh-market-workspace-trigger').click()`)
    await waitFor(
      `Boolean(document.querySelector('.dsh-market-item'))`,
      'Plugin market search results did not appear',
    )

    await evaluate(`document.querySelector('.dsh-market-search-input').focus()`)
    await cdp.send('Input.insertText', { text: 'deepseek harness plugin' })
    const insertedQuery = await evaluate(`document.querySelector('.dsh-market-search-input').value`)
    await evaluate(`document.querySelector('.dsh-market-search').requestSubmit()`)
    await waitFor(
      `Boolean(document.querySelector('.dsh-market-item')) && !document.querySelector('.dsh-market-search-btn').disabled`,
      'Explicit GitHub search did not complete',
    )

    const list = await evaluate(`(() => {
      const body = document.querySelector('.dsh-market-body')
      body.scrollTop = 240
      return {
        panelTitle: document.querySelector('.dsh-market-title')?.textContent,
        query: document.querySelector('.dsh-market-search-input')?.value,
        itemCount: document.querySelectorAll('.dsh-market-item').length,
        firstItem: document.querySelector('.dsh-market-item-name')?.textContent,
        hasPreviewButton: [...document.querySelectorAll('.dsh-market-preview')].some(node => node.textContent === '预览'),
        scrollTop: body.scrollTop,
      }
    })()`)

    await evaluate(`document.querySelector('.dsh-market-item-name').click()`)
    await waitFor(
      `Boolean(document.querySelector('.dsh-market-detail'))`,
      'Repository detail did not appear',
    )
    const detail = await evaluate(`({
      panelTitle: document.querySelector('.dsh-market-title')?.textContent,
      repository: document.querySelector('.dsh-market-detail-name')?.textContent,
      backLabel: document.querySelector('.dsh-market-back')?.textContent?.trim(),
      stats: [...document.querySelectorAll('.dsh-market-stat-value')].map(node => node.textContent),
      topics: [...document.querySelectorAll('.dsh-market-topic')].slice(0, 5).map(node => node.textContent),
      readmeHeading: document.querySelector('.dsh-market-readme-label')?.textContent,
      readmeTextLength: document.querySelector('.dsh-market-readme')?.innerText?.length || 0,
      githubAction: document.querySelector('.dsh-market-detail-actions a')?.textContent,
    })`)

    await evaluate(`document.querySelector('.dsh-market-back').click()`)
    await waitFor(
      `Boolean(document.querySelector('.dsh-market-search-input')) && document.querySelector('.dsh-market-body')?.scrollTop > 0`,
      'Plugin market list or its scroll position was not restored',
      5_000,
    )
    const returned = await evaluate(`({
      panelTitle: document.querySelector('.dsh-market-title')?.textContent,
      query: document.querySelector('.dsh-market-search-input')?.value,
      itemCount: document.querySelectorAll('.dsh-market-item').length,
      firstItem: document.querySelector('.dsh-market-item-name')?.textContent,
      scrollTop: document.querySelector('.dsh-market-body')?.scrollTop,
    })`)
    await evaluate(`document.querySelector('.dsh-market-close').click()`)

    const result = { shell, insertedQuery, list, detail, returned }
    if (shell.triggerLabel !== '插件市场') throw new Error('Unexpected market trigger label')
    if (insertedQuery !== 'deepseek harness plugin') throw new Error('Input.insertText did not update the search field')
    if (list.panelTitle !== '插件市场' || !list.hasPreviewButton || list.itemCount < 1) throw new Error('Market list verification failed')
    if (detail.panelTitle !== '项目预览' || detail.readmeHeading !== 'README' || detail.readmeTextLength < 10) {
      throw new Error('Repository detail verification failed')
    }
    if (returned.query !== list.query || returned.itemCount !== list.itemCount || returned.firstItem !== list.firstItem) {
      throw new Error('Market list state was not preserved')
    }
    if (returned.scrollTop !== list.scrollTop) throw new Error('Market scroll position was not preserved')
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`)
  } finally {
    cdp.close()
  }
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error.message || String(error)}\n`)
  process.exitCode = 1
})
