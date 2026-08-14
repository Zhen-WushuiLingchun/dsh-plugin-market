# dsh-plugin-market

DSH 插件市场：在主界面侧栏底部加一个「插件市场」入口，打开后浏览 GitHub 上与 DSH（DeepSeek Harness）相关的插件；看中某个插件点「安装」，就会新建一个会话并把「配置 prompt + 仓库地址」交给 DSH 内置智能体去安装。

## 定位

市场只做**发现 + 交接**，不自己执行安装。原因：DSH 插件没有统一的"一键安装器"，安装本质是"克隆仓库 → 读懂 README → 写进 host composition 或作为 agent preset"，这正该由 DSH 智能体完成。

## 结构

- `src/host.js` —— Host 半段：GitHub 搜索 RPC（`market.search`）+ 安装指令投递 RPC（`market.send`）。
- `src/client.js` —— Client 半段：侧栏入口按钮（`sidebar.footer.action`）+ 市场面板（`shell.overlay`）。

## 交互流程（安装）

1. 用户在面板点「安装」。
2. 客户端用原生 `ctx.workspaces.connectWorkspace(workspaceId)` 新建/复用空白会话并打开（复用原生创建流程，preset 组合、workspace 挂载、模型选择全部走官方路径）。
3. 客户端调 Host `market.send`，Host 通过 `agent.followup()` 把「配置 prompt + 仓库地址」注入为新会话首条消息。
4. 该会话的智能体立刻开始安装；面板自动关闭。
5. 若自动注入失败（如会话 agent 未上线），回退为把 prompt 复制到剪贴板，提示用户粘贴发送。

## 发现源

GitHub Search API：`https://api.github.com/search/repositories?q=<query>&sort=stars&order=desc&per_page=30`

默认查询 `deepseek-harness OR dsh-plugin OR "dsh" plugin`，面板顶部可自定义关键词。未鉴权访问限流 10 次/分钟（搜索）。

## 以动态插件方式运行（当前会话）

用 DSH 的 `cordis_define` / `cordis_run`，把 `src/host.js`、`src/client.js` 的内容分别作为 `code.host`、`code.client` 内联即可（两个文件的内容就是函数体，以 `return {` 开头）。

## 持久化安装（跨会话）

动态插件是会话级的。要让市场常驻，可把这个项目的 Host/Client 逻辑改造成 host composition 的一行（或一个 plugin 包），并挂载到合适的位置——见 `README` 的"交接"说明，实际接入请参照该仓库的安装说明。
