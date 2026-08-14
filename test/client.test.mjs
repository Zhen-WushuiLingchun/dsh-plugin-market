import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import React from 'react'
import {
  buildInstallPrompt, findWorkspaceActionBar, mountWorkspaceTrigger,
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
