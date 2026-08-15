import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import React from 'react'
import {
  buildInstallPrompt, fetchRepositoryPreview, findWorkspaceActionBar,
  mountWorkspaceTrigger, normalizeRepositoryDetail, parseMarkdownBlocks,
  repositoryApiPath, resolveReadmeUrl,
} from '../src/client.js'

function workspaceDocument() {
  return new JSDOM(`<!doctype html><html><head></head><body>
    <section>
      <span>工作区</span>
      <div class="search-slot"><div><button aria-label="搜索会话" aria-expanded="false"></button></div></div>
      <div class="actions" style="max-width: 60px"><button aria-label="筛选"></button><button aria-label="添加工作区"></button></div>
    </section>
  </body></html>`).window.document
}

test('finds the native action group immediately after workspace search', () => {
  const document = workspaceDocument()
  const found = findWorkspaceActionBar(document)
  assert.equal(found?.actionBar.className, 'actions')
})

test('mounts a fourth header icon, toggles the store, and cleans up', () => {
  const document = workspaceDocument()
  let state = { open: false }
  const store = { get: () => state, set: next => { state = next } }
  const dispose = mountWorkspaceTrigger(store, document)
  const button = document.querySelector('#dsh-market-workspace-trigger')
  assert.ok(button)
  assert.equal(button.parentElement?.className, 'actions')
  assert.equal(button.parentElement?.style.maxWidth, '92px')
  button.click()
  assert.deepEqual(state, { open: true })
  dispose()
  assert.equal(document.querySelector('#dsh-market-workspace-trigger'), null)
  assert.equal(document.querySelector('.actions')?.style.maxWidth, '60px')
})

test('installation prompt carries the exact repository and fail-closed rules', () => {
  const prompt = buildInstallPrompt({
    htmlUrl: 'https://github.com/example/plugin',
    fullName: 'example/plugin',
    description: 'Example DSH plugin',
  })
  assert.match(prompt, /https:\/\/github\.com\/example\/plugin/)
  assert.match(prompt, /profile web/)
  assert.match(prompt, /不要臆造/)
})

test('validates and encodes GitHub repository path segments', () => {
  assert.equal(repositoryApiPath('deepseek-ai/deepseek harness'), 'deepseek-ai/deepseek%20harness')
  assert.throws(() => repositoryApiPath('missing-slash'), /owner\/repository/)
  assert.throws(() => repositoryApiPath('../repository'), /owner\/repository/)
})

test('normalizes GitHub repository metadata for the detail view', () => {
  const detail = normalizeRepositoryDetail({
    full_name: 'deepseek-ai/deepseek-harness',
    name: 'deepseek-harness',
    html_url: 'https://github.com/deepseek-ai/deepseek-harness',
    description: 'Everything is a Plugin.',
    stargazers_count: 101976,
    forks_count: 1234,
    open_issues_count: 56,
    language: 'TypeScript',
    default_branch: 'main',
    license: { spdx_id: 'MIT', name: 'MIT License' },
    topics: ['deepseek-harness', 'agent'],
    updated_at: '2026-08-15T01:02:03Z',
    homepage: 'https://example.com',
  })
  assert.deepEqual(detail, {
    fullName: 'deepseek-ai/deepseek-harness',
    name: 'deepseek-harness',
    htmlUrl: 'https://github.com/deepseek-ai/deepseek-harness',
    description: 'Everything is a Plugin.',
    stars: 101976,
    forks: 1234,
    openIssues: 56,
    language: 'TypeScript',
    defaultBranch: 'main',
    license: 'MIT',
    topics: ['deepseek-harness', 'agent'],
    updatedAt: '2026-08-15T01:02:03Z',
    homepage: 'https://example.com',
  })
})

test('resolves README links while rejecting unsafe schemes and remote tracking images', () => {
  const detail = {
    fullName: 'example/plugin',
    defaultBranch: 'main',
    readmePath: 'docs/README.md',
  }
  assert.equal(
    resolveReadmeUrl('../LICENSE', detail, 'link'),
    'https://github.com/example/plugin/blob/main/LICENSE',
  )
  assert.equal(
    resolveReadmeUrl('./preview.png', detail, 'image'),
    'https://raw.githubusercontent.com/example/plugin/main/docs/preview.png',
  )
  assert.equal(resolveReadmeUrl('javascript:alert(1)', detail, 'link'), null)
  assert.equal(resolveReadmeUrl('https://tracker.example/pixel.gif', detail, 'image'), null)
  assert.equal(
    resolveReadmeUrl('https://raw.githubusercontent.com/example/plugin/main/preview.png', detail, 'image'),
    'https://raw.githubusercontent.com/example/plugin/main/preview.png',
  )
})

test('parses README blocks as text without creating an HTML execution path', () => {
  const blocks = parseMarkdownBlocks([
    '# Plugin title',
    '',
    '<script>alert("not executed")</script>',
    '',
    '- safe item',
    '- another item',
    '',
    '```js',
    'const comparison = left < right',
    '```',
  ].join('\n'))
  assert.deepEqual(blocks.map(block => block.type), ['heading', 'paragraph', 'list', 'code'])
  assert.equal(blocks[1].text, '<script>alert("not executed")</script>')
  assert.equal(blocks[3].text, 'const comparison = left < right')
})

test('fetches repository metadata and treats a missing README as an empty preview', async () => {
  const requests = []
  const fetchImpl = async (url, init) => {
    requests.push({ url: String(url), accept: init?.headers?.Accept })
    if (requests.length === 1) {
      return new Response(JSON.stringify({
        full_name: 'example/plugin', name: 'plugin', html_url: 'https://github.com/example/plugin',
        default_branch: 'main', stargazers_count: 7,
      }), { status: 200, headers: { 'content-type': 'application/json' } })
    }
    return new Response('', { status: 404 })
  }
  const preview = await fetchRepositoryPreview({ fullName: 'example/plugin' }, fetchImpl)
  assert.equal(requests[0].url, 'https://api.github.com/repos/example/plugin')
  assert.equal(requests[1].url, 'https://api.github.com/repos/example/plugin/readme')
  assert.equal(preview.fullName, 'example/plugin')
  assert.equal(preview.readme, '')
  assert.equal(preview.readmeMissing, true)
})

test('decodes GitHub README JSON and preserves its directory for relative assets', async () => {
  const responses = [
    new Response(JSON.stringify({
      full_name: 'example/plugin', name: 'plugin', html_url: 'https://github.com/example/plugin',
      default_branch: 'develop', topics: ['deepseek-harness'],
    }), { status: 200, headers: { 'content-type': 'application/json' } }),
    new Response(JSON.stringify({
      path: 'docs/README.md', encoding: 'base64',
      content: Buffer.from('# Preview\n\n![shot](./shot.png)', 'utf8').toString('base64'),
    }), { status: 200, headers: { 'content-type': 'application/json' } }),
  ]
  const preview = await fetchRepositoryPreview(
    { fullName: 'example/plugin' },
    async () => responses.shift(),
  )
  assert.equal(preview.readme, '# Preview\n\n![shot](./shot.png)')
  assert.equal(preview.readmePath, 'docs/README.md')
  assert.equal(preview.readmeMissing, false)
  assert.equal(
    resolveReadmeUrl('./shot.png', preview, 'image'),
    'https://raw.githubusercontent.com/example/plugin/develop/docs/shot.png',
  )
})

test('built client artifact registers through the DSH module loader', async () => {
  const [client, host] = await Promise.all([
    readFile(new URL('../lib/client.js', import.meta.url), 'utf8'),
    readFile(new URL('../lib/index.js', import.meta.url), 'utf8'),
  ])
  assert.match(client, /window\.__ModuleLoader__\.load/)
  assert.match(client, /@hydrogenoxide18\/dsh-plugin-market/)
  assert.match(host, /function apply/)

  let registration
  const window = { __ModuleLoader__: { load: value => { registration = value } } }
  new Function('window', client)(window)
  assert.equal(registration.id, '@hydrogenoxide18/dsh-plugin-market')
  const clientModule = registration.factory(specifier => {
    if (specifier === 'react') return React
    throw new Error(`unexpected client external: ${specifier}`)
  })
  assert.equal(clientModule.name, 'dsh-plugin-market-client')
  assert.deepEqual(clientModule.inject, ['slots', 'sessions', 'workspaces'])
})
