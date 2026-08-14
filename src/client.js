return {
  name: 'dsh-plugin-market-client',
  apply(ctx) {
    const slots = ctx.get('slots')
    if (slots === undefined) return
    const workspaces = ctx.get('workspaces')
    const sessions = ctx.get('sessions')

    function createStore(initial) {
      let state = initial
      const listeners = new Set()
      return {
        get: () => state,
        set: (next) => {
          state = next
          listeners.forEach((l) => { try { l() } catch (e) {} })
        },
        subscribe: (l) => {
          listeners.add(l)
          return () => { listeners.delete(l) }
        },
      }
    }
    function useStore(store) {
      const [value, setValue] = React.useState(store.get())
      React.useEffect(() => store.subscribe(() => setValue(store.get())), [store])
      return value
    }

    const store = createStore({ open: false })

    function extIcon() {
      return React.createElement('svg', {
        width: '15', height: '15', viewBox: '0 0 16 16',
        fill: 'currentColor', 'aria-hidden': 'true',
      },
        React.createElement('rect', { x: '1', y: '1', width: '6', height: '6', rx: '1.5' }),
        React.createElement('rect', { x: '9', y: '1', width: '6', height: '6', rx: '1.5' }),
        React.createElement('rect', { x: '1', y: '9', width: '6', height: '6', rx: '1.5' }),
        React.createElement('rect', { x: '9', y: '9', width: '6', height: '6', rx: '1.5' }),
      )
    }

    styles.insert(`
      .dsh-market-trigger{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:6px 14px;margin:0 2px 4px;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-button-elevated-fill);color:var(--dsw-alias-label-primary);font-size:13px;font-weight:500;cursor:pointer}
      .dsh-market-trigger:hover{background:var(--dsw-alias-button-floating-hover)}
      .dsh-market-trigger-icon{display:inline-flex;align-items:center;line-height:1}
      .dsh-market-trigger-label{white-space:nowrap;overflow:hidden}
      .dsh-market-trigger-rail{width:36px;height:36px;padding:0;margin:0 0 4px;border-color:transparent;background:transparent}
      .dsh-market-trigger-rail:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .dsh-market-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.42);z-index:1200;display:flex;justify-content:flex-end;pointer-events:auto}
      .dsh-market-panel{position:relative;width:400px;max-width:92vw;height:100%;background:#1e1f24;color:#e8eaed;display:flex;flex-direction:column;box-shadow:-6px 0 28px rgba(0,0,0,.45);font-size:13px}
      .dsh-market-header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:16px;border-bottom:1px solid rgba(255,255,255,.08)}
      .dsh-market-heading{display:flex;flex-direction:column;gap:2px}
      .dsh-market-title{font-size:16px;font-weight:600}
      .dsh-market-subtitle{font-size:12px;color:#9aa0a6}
      .dsh-market-close{border:none;background:transparent;color:#9aa0a6;cursor:pointer;font-size:20px;line-height:1;padding:2px 6px;border-radius:6px}
      .dsh-market-close:hover{background:rgba(127,127,127,.16);color:#e8eaed}
      .dsh-market-search{display:flex;gap:8px;padding:12px 16px;border-bottom:1px solid rgba(255,255,255,.08)}
      .dsh-market-search-input{flex:1;background:#141518;border:1px solid rgba(255,255,255,.1);color:#e8eaed;border-radius:6px;padding:7px 10px;font-size:13px;outline:none}
      .dsh-market-search-input:focus{border-color:#5b8def}
      .dsh-market-search-btn{border:none;background:#3b7ae0;color:#fff;border-radius:6px;padding:0 12px;cursor:pointer;font-size:13px}
      .dsh-market-search-btn:disabled{opacity:.6;cursor:default}
      .dsh-market-notice{margin:10px 16px 0;padding:8px 10px;border-radius:6px;background:rgba(59,122,224,.15);color:#a8c7f7;font-size:12px;line-height:1.5}
      .dsh-market-body{flex:1;overflow-y:auto;padding:8px 0}
      .dsh-market-state{padding:28px 16px;color:#9aa0a6;display:flex;flex-direction:column;gap:8px;text-align:center}
      .dsh-market-hint{font-size:12px;color:#6f747c}
      .dsh-market-item{display:flex;flex-direction:column;gap:8px;padding:12px 16px;border-bottom:1px solid rgba(255,255,255,.05)}
      .dsh-market-item:hover{background:rgba(255,255,255,.03)}
      .dsh-market-item-name{font-weight:600;color:#e8eaed;font-size:14px}
      .dsh-market-item-desc{color:#b0b6bd;font-size:12px;line-height:1.5}
      .dsh-market-item-meta{color:#7f868e;font-size:12px}
      .dsh-market-item-actions{display:flex;gap:8px;align-items:center}
      .dsh-market-link{color:#7f9fe0;text-decoration:none;font-size:12px}
      .dsh-market-link:hover{text-decoration:underline}
      .dsh-market-install{border:1px solid #3b7ae0;background:#2b4a80;color:#fff;border-radius:6px;padding:5px 14px;cursor:pointer;font-size:12px;margin-left:auto}
      .dsh-market-install:hover{background:#3b7ae0}
      .dsh-market-install:disabled{opacity:.6;cursor:default}
      .dsh-market-footer{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;border-top:1px solid rgba(255,255,255,.08);color:#7f868e;font-size:12px}
    `)

    function MarketPanel(props) {
      const state = useStore(store)
      const [query, setQuery] = React.useState('')
      const [loading, setLoading] = React.useState(false)
      const [error, setError] = React.useState(null)
      const [items, setItems] = React.useState([])
      const [total, setTotal] = React.useState(0)
      const [installing, setInstalling] = React.useState(null)
      const [notice, setNotice] = React.useState(null)

      const recentWorkspaceId = props.useWorkspaces((s) => s.recentWorkspaceId)
      const workspaceItems = props.useWorkspaces((s) => s.items)
      const currentSessionId = props.useSessions((s) => s.current)

      function resolveWorkspaceId() {
        if (currentSessionId) {
          const ws = workspaceItems.find((w) => w && w.sessionIds && w.sessionIds.indexOf(currentSessionId) !== -1)
          if (ws) return ws.workspaceId
        }
        return recentWorkspaceId
      }

      function buildPrompt(item) {
        const url = item.htmlUrl || ''
        const name = item.fullName || item.name || url
        const desc = (item.description || '').trim()
        return [
          '请帮我把下面这个 GitHub 仓库作为 DSH（DeepSeek Harness）插件安装到当前环境。',
          '',
          '仓库地址：' + url,
          '仓库名：' + name,
          desc ? '简介：' + desc : '',
          '',
          '请先确认它是 DSH 插件，再按 README 安装，完成后验证并汇报结果。如果不是 DSH 插件，请说明并停止。',
        ].filter((x) => x !== '').join('\n')
      }

      function copyPrompt(text) {
        try {
          if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text)
          }
        } catch (e) {}
      }

      async function runSearch(q) {
        setLoading(true)
        setError(null)
        setItems([])
        setTotal(0)
        try {
          const res = await host.call('market.search', { query: q })
          if (res && res.ok) {
            setItems(res.items || [])
            setTotal(res.total || 0)
          } else {
            setError((res && res.error) || '搜索失败')
          }
        } catch (e) {
          setError(String(e && e.message ? e.message : e))
        } finally {
          setLoading(false)
        }
      }

      React.useEffect(() => {
        if (state.open) runSearch('')
      }, [state.open])

      async function install(item) {
        if (installing) return
        setInstalling(item.fullName)
        setNotice(null)
        try {
          if (!workspaces || !sessions) {
            setNotice('当前环境缺少工作区/会话服务，无法自动新建会话。')
            return
          }
          const workspaceId = resolveWorkspaceId()
          if (!workspaceId) {
            setNotice('没有可用工作区，无法新建会话。')
            return
          }
          const sessionId = await workspaces.connectWorkspace(workspaceId)
          sessions.open(sessionId)
          const res = await host.call('market.send', {
            sessionId: sessionId,
            repoUrl: item.htmlUrl,
            fullName: item.fullName,
            description: item.description,
          })
          if (res && res.ok) {
            store.set({ open: false })
          } else {
            copyPrompt((res && res.prompt) || buildPrompt(item))
            setNotice('已新建会话，但自动发送失败：' + ((res && res.error) || '未知错误') + '。安装指令已复制到剪贴板，粘贴发送即可。')
          }
        } catch (e) {
          setNotice('安装失败：' + String(e && e.message ? e.message : e))
        } finally {
          setInstalling(null)
        }
      }

      if (!state.open) return null

      const header = React.createElement('div', { className: 'dsh-market-header' },
        React.createElement('div', { className: 'dsh-market-heading' },
          React.createElement('div', { className: 'dsh-market-title' }, '插件市场'),
          React.createElement('div', { className: 'dsh-market-subtitle' }, '发现并安装 GitHub 上的 DSH 插件'),
        ),
        React.createElement('button', {
          className: 'dsh-market-close', type: 'button', title: '关闭',
          onClick: () => store.set({ open: false }),
        }, '×'),
      )

      const search = React.createElement('form', {
        className: 'dsh-market-search',
        onSubmit: (e) => { e.preventDefault(); runSearch(query) },
      },
        React.createElement('input', {
          className: 'dsh-market-search-input', type: 'text',
          placeholder: '搜索 GitHub 仓库，例如 deepseek harness plugin …',
          value: query,
          onChange: (e) => setQuery(e.target.value),
        }),
        React.createElement('button', { className: 'dsh-market-search-btn', type: 'submit', disabled: loading },
          loading ? '搜索中…' : '搜索'),
      )

      let body
      if (error) {
        body = React.createElement('div', { className: 'dsh-market-state' },
          React.createElement('div', null, error),
          React.createElement('div', { className: 'dsh-market-hint' }, '请确认当前环境能访问 api.github.com，或更换搜索词。'),
        )
      } else if (loading) {
        body = React.createElement('div', { className: 'dsh-market-state' }, '正在从 GitHub 搜索…')
      } else if (items.length === 0) {
        body = React.createElement('div', { className: 'dsh-market-state' },
          React.createElement('div', null, '没有找到相关插件。'),
          React.createElement('div', { className: 'dsh-market-hint' }, '换个关键词试试，或直接在上方搜索框输入仓库主题。'),
        )
      } else {
        body = React.createElement('div', { className: 'dsh-market-body' },
          items.map((item) => React.createElement('div', {
            className: 'dsh-market-item', key: item.fullName || item.htmlUrl,
          },
            React.createElement('div', { className: 'dsh-market-item-name' }, item.fullName || item.name),
            React.createElement('div', { className: 'dsh-market-item-desc' }, item.description || '（无简介）'),
            React.createElement('div', { className: 'dsh-market-item-meta' },
              '★ ' + item.stars + (item.language ? ' · ' + item.language : '')),
            React.createElement('div', { className: 'dsh-market-item-actions' },
              React.createElement('a', {
                className: 'dsh-market-link', href: item.htmlUrl,
                target: '_blank', rel: 'noopener noreferrer', title: '打开 GitHub 页面',
              }, 'GitHub'),
              React.createElement('button', {
                className: 'dsh-market-install', type: 'button',
                disabled: installing === item.fullName,
                onClick: () => install(item),
              }, installing === item.fullName ? '处理中…' : '安装'),
            ),
          )),
        )
      }

      const noticeEl = notice
        ? React.createElement('div', { className: 'dsh-market-notice' }, notice)
        : null

      const footer = React.createElement('div', { className: 'dsh-market-footer' },
        total > 0 ? React.createElement('span', null, '共 ' + total + ' 个结果') : React.createElement('span', null),
        React.createElement('span', null, '点「安装」会在新会话中让 DSH 智能体安装'),
      )

      return React.createElement('div', { className: 'dsh-market-backdrop', onClick: () => store.set({ open: false }) },
        React.createElement('div', { className: 'dsh-market-panel', onClick: (e) => e.stopPropagation() },
          header, search, noticeEl, body, footer,
        ),
      )
    }

    slots.inject('shell.overlay', () => slots.register(
      { name: 'shell.overlay', id: 'dsh-market-panel' },
      (props) => React.createElement(MarketPanel, props),
    ))

    slots.inject('sidebar.footer.action', () => slots.register(
      { name: 'sidebar.footer.action', id: 'dsh-market', order: 50 },
      (props) => {
        const wide = props && props.wide
        return React.createElement('button', {
          className: wide ? 'dsh-market-trigger' : 'dsh-market-trigger dsh-market-trigger-rail',
          type: 'button', title: '插件市场', 'aria-label': '插件市场',
          onClick: () => store.set({ open: !store.get().open }),
        },
          React.createElement('span', { className: 'dsh-market-trigger-icon' }, extIcon()),
          wide ? React.createElement('span', { className: 'dsh-market-trigger-label' }, '插件市场') : null,
        )
      },
    ))
  },
}
