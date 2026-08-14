return {
  name: 'dsh-plugin-market-host',
  apply(ctx) {
    const agents = ctx.get('agents')

    function makeId() {
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
    }

    function buildInstallPrompt(repo) {
      const url = repo.htmlUrl || repo.cloneUrl || ''
      const name = repo.fullName || repo.name || url
      const desc = (repo.description || '').trim()
      const lines = [
        '请帮我把下面这个 GitHub 仓库作为 DSH（DeepSeek Harness）插件安装到当前环境。',
        '',
        '仓库地址：' + url,
        '仓库名：' + name,
      ]
      if (desc) lines.push('简介：' + desc)
      lines.push('')
      lines.push('请按以下步骤处理：')
      lines.push('1. 先克隆或读取该仓库内容，确认它确实是 DSH 插件（包含 Cordis 插件代码或 cordis.yml 组合配置）。')
      lines.push('2. 严格按仓库 README 的安装说明，把它接入 DSH（例如写入 host composition，或作为 agent preset 安装）。')
      lines.push('3. 完成后验证插件能正常挂载加载，并汇报结果。')
      lines.push('')
      lines.push('如果该仓库并非 DSH 插件、或没有安装说明，请说明原因并停止，不要臆造安装方式。')
      return lines.join('\n')
    }

    // Fetch a public URL as text. Prefers ctx.web.fetch where a fetch provider
    // is mounted; falls back to shell + curl.exe (works on Windows/pwsh hosts
    // where dsh-web-fetch-http is not composed).
    async function fetchText(url) {
      const web = ctx.get('web')
      if (web !== undefined) {
        try {
          const res = await web.fetch({ url: url })
          if (res.statusCode === 200 && res.body && res.body.content) {
            return { text: res.body.content }
          }
          if (res.statusCode !== 200) {
            return { error: 'GitHub API 返回状态码 ' + res.statusCode }
          }
        } catch (e) {
          // No usable fetch provider — fall through to the shell path.
        }
      }
      const shell = ctx.get('shell')
      if (shell !== undefined) {
        try {
          const spec = shell.resolve({
            command: 'curl.exe -sS --max-time 20 "' + url + '"',
            timeoutMs: 25000,
            stdoutMaxBytes: 300000,
          })
          const res = await shell.run(spec)
          if (res.exitCode === 0 && res.stdout && res.stdout.text) {
            return { text: res.stdout.text }
          }
          if (res.exitCode !== 0) {
            const errText = res.stderr && res.stderr.text ? res.stderr.text.trim() : ''
            return { error: 'curl 退出码 ' + res.exitCode + (errText ? '：' + errText.slice(0, 200) : '') }
          }
        } catch (e) {
          // Fall through to the final error below.
        }
      }
      return { error: '无法抓取 GitHub（web.fetch 与 shell/curl 均不可用）' }
    }

    harness.handle('market.search', async (args) => {
      const raw = args && args.query ? String(args.query).trim() : ''
      const query = raw || 'deepseek harness plugin'
      const url = 'https://api.github.com/search/repositories?q=' + encodeURIComponent(query) +
        '&sort=stars&order=desc&per_page=30'
      const fetched = await fetchText(url)
      if (fetched.error) return { ok: false, error: fetched.error }
      try {
        const json = JSON.parse(fetched.text)
        const items = (json.items || []).map((r) => ({
          fullName: r.full_name || '',
          name: r.name || '',
          htmlUrl: r.html_url || '',
          cloneUrl: r.clone_url || '',
          description: r.description || '',
          stars: r.stargazers_count || 0,
          language: r.language || '',
          owner: r.owner && r.owner.login ? r.owner.login : '',
          updatedAt: r.updated_at || '',
        }))
        return { ok: true, query: query, total: json.total_count || 0, items: items }
      } catch (e) {
        return { ok: false, error: '解析 GitHub 返回失败：' + String(e && e.message ? e.message : e) }
      }
    })

    harness.handle('market.send', async (args) => {
      const sessionId = args && args.sessionId
      const prompt = buildInstallPrompt({
        htmlUrl: args && args.repoUrl,
        fullName: args && args.fullName,
        description: args && args.description,
      })
      if (!sessionId) return { ok: false, error: '缺少 sessionId', prompt: prompt }
      if (agents === undefined) {
        return { ok: false, error: 'agents 服务不可用，无法投递安装指令', prompt: prompt }
      }
      const agent = agents.get(sessionId)
      if (agent === undefined) {
        return { ok: false, error: '会话尚未就绪（agent 未上线），请把安装指令粘贴到新会话发送', prompt: prompt }
      }
      try {
        agent.followup({
          id: 'm-' + makeId(),
          role: 'user',
          content: [{ type: 'text', text: prompt }],
          source: { kind: 'user' },
        })
        return { ok: true, sessionId: sessionId, prompt: prompt }
      } catch (e) {
        return { ok: false, error: '投递失败：' + String(e && e.message ? e.message : e), prompt: prompt }
      }
    })
  },
}
