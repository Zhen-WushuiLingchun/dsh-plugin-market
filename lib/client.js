window.__ModuleLoader__.load({
	id: "@hydrogenoxide18/dsh-plugin-market",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		//#region \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		//#endregion
		let react = require("react");
		react = __toESM(react, 1);
		//#region src/client.js
		/** Persistent browser half of the DSH plugin market. */
		const name = "dsh-plugin-market-client";
		const inject = [
			"slots",
			"sessions",
			"workspaces"
		];
		const PACKAGE_ID = "@hydrogenoxide18/dsh-plugin-market";
		const DEFAULT_QUERY = "deepseek harness plugin";
		const SEARCH_LABEL = /^(搜索会话|Search sessions)$/;
		function createStore(initial) {
			let state = initial;
			const listeners = /* @__PURE__ */ new Set();
			return {
				get: () => state,
				set: (next) => {
					state = next;
					for (const listener of listeners) listener();
				},
				subscribe: (listener) => {
					listeners.add(listener);
					return () => {
						listeners.delete(listener);
					};
				}
			};
		}
		function useStore(store) {
			const [value, setValue] = react.default.useState(store.get());
			react.default.useEffect(() => store.subscribe(() => {
				setValue(store.get());
			}), [store]);
			return value;
		}
		function buildInstallPrompt(item) {
			const url = item.htmlUrl || "";
			const repository = item.fullName || item.name || url;
			const description = (item.description || "").trim();
			return [
				"请帮我把下面这个 GitHub 仓库作为 DSH（DeepSeek Harness）插件安装到当前环境。",
				"",
				`仓库地址：${url}`,
				`仓库名：${repository}`,
				...description ? [`简介：${description}`] : [],
				"",
				"请按以下步骤处理：",
				"1. 先读取仓库内容，确认它确实是 DSH 插件或组合包。",
				"2. 优先按 README 使用 `dsh plugin --profile web add <npm包名>` 安装；如果只有 GitHub 源码，再审计构建与权限要求。",
				"3. 修改 profile 前备份相关配置，安装后用 `--dump-config` 和实际加载结果验证。",
				"4. 如果需要重启才能生效，明确告诉我，但不要把未重启的状态当成已加载。",
				"",
				"如果该仓库不是 DSH 插件、缺少可信安装说明或安装会覆盖不相关配置，请说明原因并停止，不要臆造安装方式。"
			].join("\n");
		}
		function installStyles(doc = document) {
			const selector = `style[data-plugin-css="${PACKAGE_ID}"]`;
			doc.querySelector(selector)?.remove();
			const tag = doc.createElement("style");
			tag.dataset.plugin = PACKAGE_ID;
			tag.dataset.pluginCss = PACKAGE_ID;
			tag.textContent = `
    .dsh-market-workspace-trigger{flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border:0;border-radius:50%;padding:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
    .dsh-market-workspace-trigger:hover{background:var(--dsw-alias-interactive-bg-hover)}
    .dsh-market-workspace-trigger:focus-visible{outline:2px solid var(--dsw-alias-focus-ring,currentColor);outline-offset:1px}
    .dsh-market-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.42);z-index:1200;display:flex;justify-content:flex-end;pointer-events:auto}
    .dsh-market-panel{position:relative;width:420px;max-width:92vw;height:100%;background:var(--dsw-alias-bg-layer-2,#1e1f24);color:var(--dsw-alias-label-primary,#e8eaed);display:flex;flex-direction:column;box-shadow:-6px 0 28px rgba(0,0,0,.45);font-size:13px}
    .dsh-market-header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:16px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08))}
    .dsh-market-heading{display:flex;flex-direction:column;gap:2px}
    .dsh-market-title{font-size:16px;font-weight:600}
    .dsh-market-subtitle{font-size:12px;color:var(--dsw-alias-label-secondary,#9aa0a6)}
    .dsh-market-close{border:0;background:transparent;color:var(--dsw-alias-label-secondary,#9aa0a6);cursor:pointer;font-size:20px;line-height:1;padding:2px 6px;border-radius:6px}
    .dsh-market-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary,#e8eaed)}
    .dsh-market-search{display:flex;gap:8px;padding:12px 16px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08))}
    .dsh-market-search-input{flex:1;background:var(--dsw-alias-bg-layer-1,#141518);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.1));color:var(--dsw-alias-label-primary,#e8eaed);border-radius:6px;padding:7px 10px;font-size:13px;outline:none}
    .dsh-market-search-input:focus{border-color:var(--dsw-alias-accent-primary,#5b8def)}
    .dsh-market-search-btn{border:0;background:var(--dsw-alias-accent-primary,#3b7ae0);color:#fff;border-radius:6px;padding:0 12px;cursor:pointer;font-size:13px}
    .dsh-market-search-btn:disabled,.dsh-market-install:disabled{opacity:.6;cursor:default}
    .dsh-market-notice{margin:10px 16px 0;padding:8px 10px;border-radius:6px;background:rgba(59,122,224,.15);color:var(--dsw-alias-label-primary,#a8c7f7);font-size:12px;line-height:1.5}
    .dsh-market-body{flex:1;overflow-y:auto;padding:8px 0}
    .dsh-market-state{padding:28px 16px;color:var(--dsw-alias-label-secondary,#9aa0a6);display:flex;flex-direction:column;gap:8px;text-align:center}
    .dsh-market-hint{font-size:12px;color:var(--dsw-alias-label-tertiary,#6f747c)}
    .dsh-market-item{display:flex;flex-direction:column;gap:8px;padding:12px 16px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.05))}
    .dsh-market-item:hover{background:var(--dsw-alias-interactive-bg-hover)}
    .dsh-market-item-name{font-weight:600;color:var(--dsw-alias-label-primary,#e8eaed);font-size:14px}
    .dsh-market-item-desc{color:var(--dsw-alias-label-secondary,#b0b6bd);font-size:12px;line-height:1.5}
    .dsh-market-item-meta{color:var(--dsw-alias-label-tertiary,#7f868e);font-size:12px}
    .dsh-market-item-actions{display:flex;gap:8px;align-items:center}
    .dsh-market-link{color:var(--dsw-alias-accent-primary,#7f9fe0);text-decoration:none;font-size:12px}
    .dsh-market-link:hover{text-decoration:underline}
    .dsh-market-install{border:1px solid var(--dsw-alias-accent-primary,#3b7ae0);background:rgba(59,122,224,.35);color:var(--dsw-alias-label-primary,#fff);border-radius:6px;padding:5px 14px;cursor:pointer;font-size:12px;margin-left:auto}
    .dsh-market-install:hover{background:var(--dsw-alias-accent-primary,#3b7ae0);color:#fff}
    .dsh-market-footer{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 16px;border-top:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08));color:var(--dsw-alias-label-tertiary,#7f868e);font-size:12px}
  `;
			doc.head.append(tag);
			return () => {
				tag.remove();
			};
		}
		function findWorkspaceActionBar(root = document) {
			const searchButton = Array.from(root.querySelectorAll("button[aria-expanded][aria-label]")).find((button) => SEARCH_LABEL.test(button.getAttribute("aria-label") || ""));
			if (!searchButton) return null;
			let node = searchButton.parentElement;
			while (node?.parentElement) {
				const sibling = node.nextElementSibling;
				if (sibling && typeof sibling.querySelector === "function" && sibling.querySelector("button")) return {
					actionBar: sibling,
					searchButton
				};
				node = node.parentElement;
			}
			return null;
		}
		function mountWorkspaceTrigger(store, root = document) {
			const Observer = root.defaultView?.MutationObserver ?? globalThis.MutationObserver;
			if (!Observer) throw new Error("dsh-plugin-market: MutationObserver is unavailable");
			let mounted = null;
			function detach() {
				if (!mounted) return;
				mounted.searchObserver.disconnect();
				mounted.button.removeEventListener("click", mounted.onClick);
				mounted.button.remove();
				mounted.actionBar.style.maxWidth = mounted.previousMaxWidth;
				mounted = null;
			}
			function attach() {
				if (mounted?.actionBar.isConnected && mounted.button.isConnected) return;
				detach();
				const target = findWorkspaceActionBar(root);
				if (!target) return;
				const button = root.createElement("button");
				button.id = "dsh-market-workspace-trigger";
				button.className = "dsh-market-workspace-trigger";
				button.type = "button";
				button.title = "插件市场";
				button.setAttribute("aria-label", "插件市场");
				button.innerHTML = "<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" fill=\"none\" aria-hidden=\"true\"><rect x=\"1.5\" y=\"1.5\" width=\"5\" height=\"5\" rx=\"1\" stroke=\"currentColor\" stroke-width=\"1.4\"/><rect x=\"9.5\" y=\"1.5\" width=\"5\" height=\"5\" rx=\"1\" stroke=\"currentColor\" stroke-width=\"1.4\"/><rect x=\"1.5\" y=\"9.5\" width=\"5\" height=\"5\" rx=\"1\" stroke=\"currentColor\" stroke-width=\"1.4\"/><rect x=\"9.5\" y=\"9.5\" width=\"5\" height=\"5\" rx=\"1\" stroke=\"currentColor\" stroke-width=\"1.4\"/></svg>";
				const onClick = () => {
					store.set({ open: !store.get().open });
				};
				button.addEventListener("click", onClick);
				target.actionBar.append(button);
				const previousMaxWidth = target.actionBar.style.maxWidth;
				const syncWidth = () => {
					target.actionBar.style.maxWidth = target.searchButton.getAttribute("aria-expanded") === "true" ? "0px" : "92px";
				};
				const searchObserver = new Observer(syncWidth);
				searchObserver.observe(target.searchButton, {
					attributes: true,
					attributeFilter: ["aria-expanded"]
				});
				syncWidth();
				mounted = {
					...target,
					button,
					onClick,
					previousMaxWidth,
					searchObserver
				};
			}
			const pageObserver = new Observer(attach);
			pageObserver.observe(root.body, {
				childList: true,
				subtree: true
			});
			attach();
			return () => {
				pageObserver.disconnect();
				detach();
			};
		}
		async function searchGitHub(query) {
			const q = query.trim() || DEFAULT_QUERY;
			const url = new URL("https://api.github.com/search/repositories");
			url.searchParams.set("q", q);
			url.searchParams.set("sort", "stars");
			url.searchParams.set("order", "desc");
			url.searchParams.set("per_page", "30");
			const response = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
			if (!response.ok) {
				const suffix = response.status === 403 ? "（可能触发 GitHub 未鉴权搜索限流）" : "";
				throw new Error(`GitHub API 返回 ${response.status}${suffix}`);
			}
			const json = await response.json();
			return {
				total: json.total_count || 0,
				items: (json.items || []).map((repo) => ({
					fullName: repo.full_name || "",
					name: repo.name || "",
					htmlUrl: repo.html_url || "",
					description: repo.description || "",
					stars: repo.stargazers_count || 0,
					language: repo.language || ""
				}))
			};
		}
		function copyPrompt(text) {
			if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).catch(() => {});
		}
		function resolveWorkspaceId(currentSessionId, workspaceItems, recentWorkspaceId) {
			if (currentSessionId) {
				const workspace = workspaceItems.find((item) => item?.sessionIds?.includes(currentSessionId));
				if (workspace) return workspace.workspaceId;
			}
			return recentWorkspaceId;
		}
		function MarketPanel({ store, sessions, workspaces, useSessions, useWorkspaces }) {
			const state = useStore(store);
			const [query, setQuery] = react.default.useState("");
			const [loading, setLoading] = react.default.useState(false);
			const [error, setError] = react.default.useState(null);
			const [items, setItems] = react.default.useState([]);
			const [total, setTotal] = react.default.useState(0);
			const [installing, setInstalling] = react.default.useState(null);
			const [notice, setNotice] = react.default.useState(null);
			const recentWorkspaceId = useWorkspaces((value) => value.recentWorkspaceId);
			const workspaceItems = useWorkspaces((value) => value.items);
			const currentSessionId = useSessions((value) => value.current);
			async function runSearch(value) {
				setLoading(true);
				setError(null);
				setItems([]);
				setTotal(0);
				try {
					const result = await searchGitHub(value);
					setItems(result.items);
					setTotal(result.total);
				} catch (reason) {
					setError(reason instanceof Error ? reason.message : String(reason));
				} finally {
					setLoading(false);
				}
			}
			react.default.useEffect(() => {
				if (state.open) runSearch("");
			}, [state.open]);
			async function install(item) {
				if (installing) return;
				setInstalling(item.fullName);
				setNotice(null);
				const prompt = buildInstallPrompt(item);
				try {
					const workspaceId = resolveWorkspaceId(currentSessionId, workspaceItems, recentWorkspaceId);
					if (!workspaceId) throw new Error("没有可用工作区，无法新建会话");
					const sessionId = await workspaces.connectWorkspace(workspaceId);
					sessions.open(sessionId);
					const scope = sessions.scope(sessionId);
					const session = scope ? sessions.sessionOf(scope) : void 0;
					if (!session) throw new Error("新会话尚未就绪");
					const result = await session.prompt([{
						type: "text",
						text: prompt
					}], "queue");
					if (!result.ok) throw new Error(result.error?.message || result.error?.code || "投递被拒绝");
					store.set({ open: false });
				} catch (reason) {
					copyPrompt(prompt);
					setNotice(`自动投递失败：${reason instanceof Error ? reason.message : String(reason)}。安装指令已尝试复制到剪贴板。`);
				} finally {
					setInstalling(null);
				}
			}
			if (!state.open) return null;
			const header = react.default.createElement("div", { className: "dsh-market-header" }, react.default.createElement("div", { className: "dsh-market-heading" }, react.default.createElement("div", { className: "dsh-market-title" }, "插件市场"), react.default.createElement("div", { className: "dsh-market-subtitle" }, "发现并安装 GitHub 上的 DSH 插件")), react.default.createElement("button", {
				className: "dsh-market-close",
				type: "button",
				title: "关闭",
				onClick: () => {
					store.set({ open: false });
				}
			}, "×"));
			const search = react.default.createElement("form", {
				className: "dsh-market-search",
				onSubmit: (event) => {
					event.preventDefault();
					runSearch(query);
				}
			}, react.default.createElement("input", {
				className: "dsh-market-search-input",
				type: "text",
				value: query,
				placeholder: "搜索 GitHub 仓库，例如 deepseek harness plugin …",
				onChange: (event) => {
					setQuery(event.target.value);
				}
			}), react.default.createElement("button", {
				className: "dsh-market-search-btn",
				type: "submit",
				disabled: loading
			}, loading ? "搜索中…" : "搜索"));
			let body;
			if (error) body = react.default.createElement("div", { className: "dsh-market-state" }, react.default.createElement("div", null, error), react.default.createElement("div", { className: "dsh-market-hint" }, "请确认当前环境能访问 api.github.com，或稍后重试。"));
			else if (loading) body = react.default.createElement("div", { className: "dsh-market-state" }, "正在从 GitHub 搜索…");
			else if (items.length === 0) body = react.default.createElement("div", { className: "dsh-market-state" }, react.default.createElement("div", null, "没有找到相关插件。"), react.default.createElement("div", { className: "dsh-market-hint" }, "换个关键词试试。"));
			else body = react.default.createElement("div", { className: "dsh-market-body" }, items.map((item) => react.default.createElement("div", {
				className: "dsh-market-item",
				key: item.fullName || item.htmlUrl
			}, react.default.createElement("div", { className: "dsh-market-item-name" }, item.fullName || item.name), react.default.createElement("div", { className: "dsh-market-item-desc" }, item.description || "（无简介）"), react.default.createElement("div", { className: "dsh-market-item-meta" }, `★ ${item.stars}${item.language ? ` · ${item.language}` : ""}`), react.default.createElement("div", { className: "dsh-market-item-actions" }, react.default.createElement("a", {
				className: "dsh-market-link",
				href: item.htmlUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				title: "打开 GitHub 页面"
			}, "GitHub"), react.default.createElement("button", {
				className: "dsh-market-install",
				type: "button",
				disabled: installing === item.fullName,
				onClick: () => {
					install(item);
				}
			}, installing === item.fullName ? "处理中…" : "安装")))));
			const noticeElement = notice === null ? null : react.default.createElement("div", { className: "dsh-market-notice" }, notice);
			const footer = react.default.createElement("div", { className: "dsh-market-footer" }, react.default.createElement("span", null, total > 0 ? `共 ${total} 个结果` : ""), react.default.createElement("span", null, "安装将在当前工作区的新会话中交给 DSH 智能体"));
			return react.default.createElement("div", {
				className: "dsh-market-backdrop",
				onClick: () => {
					store.set({ open: false });
				}
			}, react.default.createElement("div", {
				className: "dsh-market-panel",
				onClick: (event) => {
					event.stopPropagation();
				}
			}, header, search, noticeElement, body, footer));
		}
		function apply(ctx) {
			const store = createStore({ open: false });
			ctx.effect(() => installStyles(), "dsh-plugin-market: styles");
			ctx.effect(() => mountWorkspaceTrigger(store), "dsh-plugin-market: workspace header entry");
			ctx.slots.inject("shell.overlay", () => ctx.slots.register({
				name: "shell.overlay",
				id: "dsh-plugin-market-panel",
				order: 100
			}, (props) => react.default.createElement(MarketPanel, {
				...props,
				store,
				sessions: ctx.sessions,
				workspaces: ctx.workspaces
			})));
		}
		//#endregion
		exports.apply = apply;
		exports.buildInstallPrompt = buildInstallPrompt;
		exports.findWorkspaceActionBar = findWorkspaceActionBar;
		exports.inject = inject;
		exports.mountWorkspaceTrigger = mountWorkspaceTrigger;
		exports.name = name;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map