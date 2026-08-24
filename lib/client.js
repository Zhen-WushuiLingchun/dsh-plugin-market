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
		const WORKSPACE_SECTION_LABEL = /^(工作区|会话|Workspaces|Sessions)$/;
		const ADD_WORKSPACE_LABEL = /^(添加工作区|Add workspace)$/i;
		const GITHUB_API_ACCEPT = "application/vnd.github+json";
		const README_LIMIT = 25e4;
		const GITHUB_IMAGE_HOSTS = /* @__PURE__ */ new Set([
			"github.com",
			"raw.githubusercontent.com",
			"user-images.githubusercontent.com",
			"camo.githubusercontent.com",
			"avatars.githubusercontent.com"
		]);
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
    .dsh-market-panel{position:relative;width:520px;max-width:92vw;height:100%;background:var(--dsw-alias-bg-layer-2,#1e1f24);color:var(--dsw-alias-label-primary,#e8eaed);display:flex;flex-direction:column;box-shadow:-6px 0 28px rgba(0,0,0,.45);font-size:13px}
    .dsh-market-header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:16px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08))}
    .dsh-market-heading{display:flex;flex-direction:column;gap:2px}
    .dsh-market-heading-row{display:flex;align-items:center;gap:10px;min-width:0}
    .dsh-market-title{font-size:16px;font-weight:600}
    .dsh-market-subtitle{font-size:12px;color:var(--dsw-alias-label-secondary,#9aa0a6)}
    .dsh-market-back,.dsh-market-close{border:0;background:transparent;color:var(--dsw-alias-label-secondary,#9aa0a6);cursor:pointer;border-radius:6px}
    .dsh-market-back{display:inline-flex;align-items:center;gap:6px;padding:5px 8px;margin:-5px 0 -5px -8px;font-size:12px;white-space:nowrap}
    .dsh-market-back-arrow{font-size:17px;line-height:1}
    .dsh-market-close{font-size:20px;line-height:1;padding:2px 6px}
    .dsh-market-back:hover,.dsh-market-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary,#e8eaed)}
    .dsh-market-back:focus-visible,.dsh-market-close:focus-visible,.dsh-market-item-name:focus-visible,.dsh-market-preview:focus-visible,.dsh-market-retry:focus-visible{outline:2px solid var(--dsw-alias-focus-ring,#7f9fe0);outline-offset:2px}
    .dsh-market-search{display:flex;gap:8px;padding:12px 16px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08))}
    .dsh-market-search-input{flex:1;background:var(--dsw-alias-bg-layer-1,#141518);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.1));color:var(--dsw-alias-label-primary,#e8eaed);border-radius:6px;padding:7px 10px;font-size:13px;outline:none}
    .dsh-market-search-input:focus{border-color:var(--dsw-alias-accent-primary,#5b8def)}
    .dsh-market-search-btn{border:0;background:var(--dsw-alias-accent-primary,#3b7ae0);color:#fff;border-radius:6px;padding:0 12px;cursor:pointer;font-size:13px}
    .dsh-market-search-btn:disabled,.dsh-market-install:disabled,.dsh-market-preview:disabled{opacity:.6;cursor:default}
    .dsh-market-notice{margin:10px 16px 0;padding:8px 10px;border-radius:6px;background:rgba(59,122,224,.15);color:var(--dsw-alias-label-primary,#a8c7f7);font-size:12px;line-height:1.5}
    .dsh-market-body{flex:1;overflow-y:auto;padding:8px 0}
    .dsh-market-state{padding:28px 16px;color:var(--dsw-alias-label-secondary,#9aa0a6);display:flex;flex-direction:column;gap:8px;text-align:center}
    .dsh-market-hint{font-size:12px;color:var(--dsw-alias-label-tertiary,#6f747c)}
    .dsh-market-item{display:flex;flex-direction:column;gap:8px;padding:12px 16px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.05))}
    .dsh-market-item:hover{background:var(--dsw-alias-interactive-bg-hover)}
    .dsh-market-item-name{border:0;background:transparent;padding:0;text-align:left;font-weight:600;color:var(--dsw-alias-label-primary,#e8eaed);font-size:14px;cursor:pointer;width:max-content;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .dsh-market-item-name:hover{color:var(--dsw-alias-accent-primary,#8ab4f8);text-decoration:underline}
    .dsh-market-item-desc{color:var(--dsw-alias-label-secondary,#b0b6bd);font-size:12px;line-height:1.5}
    .dsh-market-item-meta{color:var(--dsw-alias-label-tertiary,#7f868e);font-size:12px}
    .dsh-market-item-actions{display:flex;gap:8px;align-items:center}
    .dsh-market-link{color:var(--dsw-alias-accent-primary,#7f9fe0);text-decoration:none;font-size:12px}
    .dsh-market-link:hover{text-decoration:underline}
    .dsh-market-preview,.dsh-market-retry{border:0;background:transparent;color:var(--dsw-alias-accent-primary,#8ab4f8);border-radius:5px;padding:5px 8px;cursor:pointer;font-size:12px}
    .dsh-market-preview:hover,.dsh-market-retry:hover{background:rgba(127,159,224,.12)}
    .dsh-market-install{border:1px solid var(--dsw-alias-accent-primary,#3b7ae0);background:rgba(59,122,224,.35);color:var(--dsw-alias-label-primary,#fff);border-radius:6px;padding:5px 14px;cursor:pointer;font-size:12px;margin-left:auto}
    .dsh-market-install:hover{background:var(--dsw-alias-accent-primary,#3b7ae0);color:#fff}
    .dsh-market-footer{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 16px;border-top:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08));color:var(--dsw-alias-label-tertiary,#7f868e);font-size:12px}
    .dsh-market-detail{padding:0 20px 28px}
    .dsh-market-detail-hero{padding:20px 0 16px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08))}
    .dsh-market-detail-name{font-size:20px;line-height:1.35;font-weight:650;overflow-wrap:anywhere;margin:0 0 8px}
    .dsh-market-detail-desc{color:var(--dsw-alias-label-secondary,#b0b6bd);font-size:13px;line-height:1.6;margin:0}
    .dsh-market-detail-actions{display:flex;align-items:center;gap:8px;margin-top:14px;flex-wrap:wrap}
    .dsh-market-detail-actions .dsh-market-install{margin-left:0}
    .dsh-market-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:16px 0}
    .dsh-market-stat{padding:10px;border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08));border-radius:8px;background:var(--dsw-alias-bg-layer-1,rgba(0,0,0,.12))}
    .dsh-market-stat-value{font-weight:650;color:var(--dsw-alias-label-primary,#e8eaed);font-size:14px}
    .dsh-market-stat-label{display:block;margin-top:2px;color:var(--dsw-alias-label-tertiary,#7f868e);font-size:11px}
    .dsh-market-detail-meta{display:flex;flex-wrap:wrap;gap:6px 12px;color:var(--dsw-alias-label-secondary,#aeb4bb);font-size:12px;line-height:1.5}
    .dsh-market-topics{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
    .dsh-market-topic{padding:3px 8px;border-radius:999px;background:rgba(59,122,224,.15);color:var(--dsw-alias-accent-primary,#8ab4f8);font-size:11px}
    .dsh-market-readme{padding-top:20px;color:var(--dsw-alias-label-secondary,#c3c7ce);font-size:13px;line-height:1.65;overflow-wrap:anywhere}
    .dsh-market-readme-label{display:flex;align-items:center;gap:8px;margin:0 0 14px;color:var(--dsw-alias-label-primary,#e8eaed);font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.06em}
    .dsh-market-readme-label::after{content:'';height:1px;flex:1;background:var(--dsw-alias-border-l2,rgba(255,255,255,.08))}
    .dsh-market-md-heading{color:var(--dsw-alias-label-primary,#eef0f3);line-height:1.35;margin:22px 0 10px;font-weight:650}
    h1.dsh-market-md-heading{font-size:20px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.08));padding-bottom:8px}
    h2.dsh-market-md-heading{font-size:17px}
    h3.dsh-market-md-heading{font-size:15px}
    .dsh-market-md-paragraph{margin:0 0 12px}
    .dsh-market-md-list{margin:0 0 12px;padding-left:24px}
    .dsh-market-md-list li{margin:3px 0}
    .dsh-market-md-quote{margin:0 0 12px;padding:6px 12px;border-left:3px solid var(--dsw-alias-border-l1,#69717b);background:rgba(255,255,255,.025);color:var(--dsw-alias-label-tertiary,#9aa0a6)}
    .dsh-market-md-code{overflow-x:auto;margin:0 0 14px;padding:12px;border-radius:8px;background:var(--dsw-alias-bg-layer-1,#111216);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.07));font:12px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace;color:var(--dsw-alias-label-primary,#e8eaed)}
    .dsh-market-md-inline-code{padding:1px 4px;border-radius:4px;background:rgba(255,255,255,.08);font:12px ui-monospace,SFMono-Regular,Consolas,monospace;color:var(--dsw-alias-label-primary,#e8eaed)}
    .dsh-market-md-link{color:var(--dsw-alias-accent-primary,#8ab4f8);text-decoration:none}
    .dsh-market-md-link:hover{text-decoration:underline}
    .dsh-market-md-image{display:block;max-width:100%;height:auto;border-radius:8px;margin:10px 0}
    .dsh-market-md-rule{border:0;border-top:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.1));margin:18px 0}
    .dsh-market-readme-empty{padding:18px;border:1px dashed var(--dsw-alias-border-l2,rgba(255,255,255,.12));border-radius:8px;color:var(--dsw-alias-label-tertiary,#7f868e);text-align:center}
    @media(max-width:520px){.dsh-market-panel{width:100vw;max-width:100vw}.dsh-market-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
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
				const parent = node.parentElement;
				const children = Array.from(parent.children);
				if (children.some((child) => WORKSPACE_SECTION_LABEL.test(child.textContent?.trim() || ""))) {
					const nodeIndex = children.indexOf(node);
					const candidates = children.slice(nodeIndex + 1).filter((candidate) => typeof candidate.querySelector === "function");
					const nativeActionBar = candidates.find((candidate) => Array.from(candidate.querySelectorAll("button[aria-label]")).some((button) => ADD_WORKSPACE_LABEL.test(button.getAttribute("aria-label") || "")));
					const legacyActionBar = candidates.find((candidate) => candidate.querySelector("button"));
					const actionBar = nativeActionBar ?? legacyActionBar;
					return actionBar ? {
						actionBar,
						searchButton
					} : null;
				}
				node = parent;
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
				const inlineWidth = /^(\d+(?:\.\d+)?)px$/.exec(previousMaxWidth);
				const expandedWidth = inlineWidth ? `${Number(inlineWidth[1]) + 32}px` : null;
				const syncWidth = () => {
					if (expandedWidth === null) return;
					target.actionBar.style.maxWidth = target.searchButton.getAttribute("aria-expanded") === "true" ? "0px" : expandedWidth;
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
		async function searchGitHub(query, fetchImpl = globalThis.fetch) {
			const q = query.trim() || DEFAULT_QUERY;
			const url = new URL("https://api.github.com/search/repositories");
			url.searchParams.set("q", q);
			url.searchParams.set("sort", "stars");
			url.searchParams.set("order", "desc");
			url.searchParams.set("per_page", "30");
			const response = await fetchImpl(url, { headers: { Accept: GITHUB_API_ACCEPT } });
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
		function repositoryApiPath(fullName) {
			const parts = String(fullName || "").trim().split("/");
			if (parts.length !== 2 || parts.some((part) => !part || part === "." || part === ".." || /[\\?#]/.test(part))) throw new Error("GitHub 仓库名必须是 owner/repository 格式");
			return parts.map((part) => encodeURIComponent(part)).join("/");
		}
		function normalizeRepositoryDetail(repo = {}, fallback = {}) {
			const license = repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION" ? repo.license.spdx_id : repo.license?.name || fallback.license || "";
			return {
				fullName: repo.full_name || fallback.fullName || "",
				name: repo.name || fallback.name || "",
				htmlUrl: repo.html_url || fallback.htmlUrl || "",
				description: repo.description || fallback.description || "",
				stars: Number(repo.stargazers_count ?? fallback.stars ?? 0),
				forks: Number(repo.forks_count ?? fallback.forks ?? 0),
				openIssues: Number(repo.open_issues_count ?? fallback.openIssues ?? 0),
				language: repo.language || fallback.language || "",
				defaultBranch: repo.default_branch || fallback.defaultBranch || "main",
				license,
				topics: Array.isArray(repo.topics) ? repo.topics.filter(Boolean) : fallback.topics || [],
				updatedAt: repo.updated_at || fallback.updatedAt || "",
				homepage: repo.homepage || fallback.homepage || ""
			};
		}
		function encodedPath(value) {
			return String(value || "").split("/").filter(Boolean).map((part) => encodeURIComponent(part)).join("/");
		}
		function safeAbsoluteUrl(value, kind) {
			let url;
			try {
				url = new URL(value.startsWith("//") ? `https:${value}` : value);
			} catch {
				return null;
			}
			if (kind === "image") {
				if (url.protocol !== "https:" || !GITHUB_IMAGE_HOSTS.has(url.hostname.toLowerCase())) return null;
			} else if (![
				"http:",
				"https:",
				"mailto:"
			].includes(url.protocol)) return null;
			return url.href;
		}
		function resolveReadmeUrl(value, detail, kind = "link") {
			const source = String(value || "").trim();
			if (!source) return null;
			if (kind === "link" && source.startsWith("#")) return source;
			if (/^[a-z][a-z\d+.-]*:/i.test(source) || source.startsWith("//")) return safeAbsoluteUrl(source, kind);
			let repository;
			try {
				repository = repositoryApiPath(detail?.fullName);
			} catch {
				return null;
			}
			const branch = encodedPath(detail?.defaultBranch || "main");
			const readmePath = String(detail?.readmePath || "README.md").replace(/^\/+/, "");
			const directory = readmePath.includes("/") ? `${encodedPath(readmePath.slice(0, readmePath.lastIndexOf("/")))}/` : "";
			const base = kind === "image" ? `https://raw.githubusercontent.com/${repository}/${branch}/${directory}` : `https://github.com/${repository}/blob/${branch}/${directory}`;
			let resolved;
			try {
				resolved = new URL(source, base);
			} catch {
				return null;
			}
			if (kind === "image" && !GITHUB_IMAGE_HOSTS.has(resolved.hostname.toLowerCase())) return null;
			return resolved.href;
		}
		function isMarkdownBlockStart(line) {
			return /^ {0,3}(#{1,6})\s+/.test(line) || /^ {0,3}(```|~~~)/.test(line) || /^ {0,3}([-+*]|\d+\.)\s+/.test(line) || /^ {0,3}>\s?/.test(line) || /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line);
		}
		function parseMarkdownBlocks(markdown) {
			const lines = String(markdown || "").replace(/\r\n?/g, "\n").split("\n");
			const blocks = [];
			let index = 0;
			while (index < lines.length) {
				const line = lines[index];
				if (!line.trim()) {
					index += 1;
					continue;
				}
				const fence = line.match(/^ {0,3}(```|~~~)\s*([^\s`]*)\s*$/);
				if (fence) {
					const marker = fence[1];
					const language = fence[2] || "";
					const content = [];
					index += 1;
					while (index < lines.length && !new RegExp(`^ {0,3}${marker}\\s*$`).test(lines[index])) {
						content.push(lines[index]);
						index += 1;
					}
					if (index < lines.length) index += 1;
					blocks.push({
						type: "code",
						language,
						text: content.join("\n")
					});
					continue;
				}
				const heading = line.match(/^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
				if (heading) {
					blocks.push({
						type: "heading",
						level: heading[1].length,
						text: heading[2]
					});
					index += 1;
					continue;
				}
				if (/^ {0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
					blocks.push({ type: "rule" });
					index += 1;
					continue;
				}
				if (/^ {0,3}>\s?/.test(line)) {
					const quote = [];
					while (index < lines.length && /^ {0,3}>\s?/.test(lines[index])) {
						quote.push(lines[index].replace(/^ {0,3}>\s?/, ""));
						index += 1;
					}
					blocks.push({
						type: "quote",
						text: quote.join("\n")
					});
					continue;
				}
				const listMatch = line.match(/^ {0,3}([-+*]|\d+\.)\s+(.+)$/);
				if (listMatch) {
					const ordered = /\d+\./.test(listMatch[1]);
					const items = [];
					while (index < lines.length) {
						const match = lines[index].match(/^ {0,3}([-+*]|\d+\.)\s+(.+)$/);
						if (!match || /\d+\./.test(match[1]) !== ordered) break;
						items.push(match[2]);
						index += 1;
					}
					blocks.push({
						type: "list",
						ordered,
						items
					});
					continue;
				}
				const paragraph = [line.trim()];
				index += 1;
				while (index < lines.length && lines[index].trim() && !isMarkdownBlockStart(lines[index])) {
					paragraph.push(lines[index].trim());
					index += 1;
				}
				blocks.push({
					type: "paragraph",
					text: paragraph.join(" ")
				});
			}
			return blocks;
		}
		function markdownDestination(value) {
			const source = String(value || "").trim();
			const titled = source.match(/^(\S+)(?:\s+["'].*["'])$/);
			return titled ? titled[1] : source;
		}
		function renderInlineMarkdown(text, detail, keyPrefix) {
			const source = String(text || "");
			const pattern = /(!?\[([^\]]*)\]\(([^)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*\n]+)\*|_([^_\n]+)_)/g;
			const nodes = [];
			let cursor = 0;
			let match;
			let sequence = 0;
			while ((match = pattern.exec(source)) !== null) {
				if (match.index > cursor) nodes.push(source.slice(cursor, match.index));
				const key = `${keyPrefix}-${sequence}`;
				sequence += 1;
				const token = match[0];
				if (match[4] !== void 0) nodes.push(react.default.createElement("code", {
					className: "dsh-market-md-inline-code",
					key
				}, match[4]));
				else if (match[5] !== void 0 || match[6] !== void 0) nodes.push(react.default.createElement("strong", { key }, match[5] ?? match[6]));
				else if (match[7] !== void 0 || match[8] !== void 0) nodes.push(react.default.createElement("em", { key }, match[7] ?? match[8]));
				else {
					const image = token.startsWith("!");
					const label = match[2] || (image ? "图片" : match[3]);
					const destination = markdownDestination(match[3]);
					if (image) {
						const imageUrl = resolveReadmeUrl(destination, detail, "image");
						if (imageUrl) nodes.push(react.default.createElement("img", {
							className: "dsh-market-md-image",
							src: imageUrl,
							alt: label,
							loading: "lazy",
							referrerPolicy: "no-referrer",
							key
						}));
						else {
							const externalUrl = resolveReadmeUrl(destination, detail, "link");
							nodes.push(externalUrl ? react.default.createElement("a", {
								className: "dsh-market-md-link",
								href: externalUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								key
							}, `外部图片：${label}`) : `外部图片：${label}`);
						}
					} else {
						const url = resolveReadmeUrl(destination, detail, "link");
						nodes.push(url ? react.default.createElement("a", {
							className: "dsh-market-md-link",
							href: url,
							...url.startsWith("#") ? {} : {
								target: "_blank",
								rel: "noopener noreferrer"
							},
							key
						}, label) : label);
					}
				}
				cursor = pattern.lastIndex;
			}
			if (cursor < source.length) nodes.push(source.slice(cursor));
			return nodes;
		}
		function renderReadme(detail) {
			return parseMarkdownBlocks(detail.readme).map((block, index) => {
				const key = `readme-${index}`;
				if (block.type === "heading") {
					const level = Math.min(6, Math.max(1, block.level));
					return react.default.createElement(`h${level}`, {
						className: "dsh-market-md-heading",
						key
					}, renderInlineMarkdown(block.text, detail, key));
				}
				if (block.type === "code") return react.default.createElement("pre", {
					className: "dsh-market-md-code",
					key
				}, react.default.createElement("code", { "data-language": block.language || void 0 }, block.text));
				if (block.type === "list") return react.default.createElement(block.ordered ? "ol" : "ul", {
					className: "dsh-market-md-list",
					key
				}, block.items.map((item, itemIndex) => react.default.createElement("li", { key: `${key}-${itemIndex}` }, renderInlineMarkdown(item, detail, `${key}-${itemIndex}`))));
				if (block.type === "quote") return react.default.createElement("blockquote", {
					className: "dsh-market-md-quote",
					key
				}, renderInlineMarkdown(block.text, detail, key));
				if (block.type === "rule") return react.default.createElement("hr", {
					className: "dsh-market-md-rule",
					key
				});
				return react.default.createElement("p", {
					className: "dsh-market-md-paragraph",
					key
				}, renderInlineMarkdown(block.text, detail, key));
			});
		}
		function decodeBase64Utf8(content) {
			const binary = globalThis.atob(String(content || "").replace(/\s/g, ""));
			const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
			return new TextDecoder().decode(bytes);
		}
		function githubApiError(response, action) {
			const suffix = response.status === 403 ? "（可能触发 GitHub 未鉴权限流）" : "";
			return /* @__PURE__ */ new Error(`${action}失败：GitHub API 返回 ${response.status}${suffix}`);
		}
		async function fetchRepositoryPreview(item, fetchImpl = globalThis.fetch) {
			const path = repositoryApiPath(item?.fullName);
			const repositoryResponse = await fetchImpl(`https://api.github.com/repos/${path}`, { headers: { Accept: GITHUB_API_ACCEPT } });
			if (!repositoryResponse.ok) throw githubApiError(repositoryResponse, "读取仓库详情");
			const detail = normalizeRepositoryDetail(await repositoryResponse.json(), item);
			const readmeResponse = await fetchImpl(`https://api.github.com/repos/${path}/readme`, { headers: { Accept: GITHUB_API_ACCEPT } });
			if (readmeResponse.status === 404) return {
				...detail,
				readme: "",
				readmePath: "README.md",
				readmeMissing: true
			};
			if (!readmeResponse.ok) throw githubApiError(readmeResponse, "读取 README");
			const contentType = readmeResponse.headers?.get?.("content-type") || "";
			let readme = "";
			let readmePath = "README.md";
			if (contentType.includes("json")) {
				const payload = await readmeResponse.json();
				readmePath = payload.path || readmePath;
				readme = payload.encoding === "base64" ? decodeBase64Utf8(payload.content) : String(payload.content || "");
			} else readme = await readmeResponse.text();
			return {
				...detail,
				readme: readme.slice(0, README_LIMIT),
				readmePath,
				readmeMissing: false,
				readmeTruncated: readme.length > README_LIMIT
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
		async function handoffInstallation({ item, currentSessionId, workspaceItems, recentWorkspaceId, workspaces, sessions }) {
			const prompt = buildInstallPrompt(item);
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
			return {
				sessionId,
				prompt
			};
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
			const [selectedItem, setSelectedItem] = react.default.useState(null);
			const [detail, setDetail] = react.default.useState(null);
			const [detailLoading, setDetailLoading] = react.default.useState(false);
			const [detailError, setDetailError] = react.default.useState(null);
			const detailRequest = react.default.useRef(0);
			const listBodyRef = react.default.useRef(null);
			const savedListScroll = react.default.useRef(0);
			const restoreListScroll = react.default.useRef(false);
			const recentWorkspaceId = useWorkspaces((value) => value.recentWorkspaceId);
			const workspaceItems = useWorkspaces((value) => value.items);
			const currentSessionId = useSessions((value) => value.current);
			async function runSearch(value) {
				detailRequest.current += 1;
				setSelectedItem(null);
				setDetail(null);
				setDetailError(null);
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
			react.default.useLayoutEffect(() => {
				if (!selectedItem && restoreListScroll.current && listBodyRef.current) {
					listBodyRef.current.scrollTop = savedListScroll.current;
					restoreListScroll.current = false;
				}
			}, [
				selectedItem,
				items,
				loading,
				error
			]);
			async function openDetail(item) {
				if (listBodyRef.current) savedListScroll.current = listBodyRef.current.scrollTop;
				const requestId = detailRequest.current + 1;
				detailRequest.current = requestId;
				setSelectedItem(item);
				setDetail(null);
				setDetailError(null);
				setDetailLoading(true);
				try {
					const result = await fetchRepositoryPreview(item);
					if (detailRequest.current === requestId) setDetail(result);
				} catch (reason) {
					if (detailRequest.current === requestId) setDetailError(reason instanceof Error ? reason.message : String(reason));
				} finally {
					if (detailRequest.current === requestId) setDetailLoading(false);
				}
			}
			function backToList() {
				detailRequest.current += 1;
				restoreListScroll.current = true;
				setSelectedItem(null);
				setDetail(null);
				setDetailError(null);
				setDetailLoading(false);
			}
			function closePanel() {
				detailRequest.current += 1;
				setSelectedItem(null);
				setDetail(null);
				setDetailError(null);
				setDetailLoading(false);
				store.set({ open: false });
			}
			async function install(item) {
				if (installing) return;
				setInstalling(item.fullName);
				setNotice(null);
				const prompt = buildInstallPrompt(item);
				try {
					await handoffInstallation({
						item,
						currentSessionId,
						workspaceItems,
						recentWorkspaceId,
						workspaces,
						sessions
					});
					store.set({ open: false });
				} catch (reason) {
					copyPrompt(prompt);
					setNotice(`自动投递失败：${reason instanceof Error ? reason.message : String(reason)}。安装指令已尝试复制到剪贴板。`);
				} finally {
					setInstalling(null);
				}
			}
			if (!state.open) return null;
			const showingDetail = selectedItem !== null;
			const heading = showingDetail ? react.default.createElement("div", { className: "dsh-market-heading" }, react.default.createElement("div", { className: "dsh-market-heading-row" }, react.default.createElement("button", {
				className: "dsh-market-back",
				type: "button",
				onClick: backToList,
				"aria-label": "返回插件市场",
				title: "返回插件市场"
			}, react.default.createElement("span", {
				className: "dsh-market-back-arrow",
				"aria-hidden": "true"
			}, "←"), react.default.createElement("span", null, "返回插件市场")), react.default.createElement("div", { className: "dsh-market-title" }, "项目预览")), react.default.createElement("div", { className: "dsh-market-subtitle" }, selectedItem.fullName || selectedItem.name)) : react.default.createElement("div", { className: "dsh-market-heading" }, react.default.createElement("div", { className: "dsh-market-title" }, "插件市场"), react.default.createElement("div", { className: "dsh-market-subtitle" }, "发现并安装 GitHub 上的 DSH 插件"));
			const header = react.default.createElement("div", { className: "dsh-market-header" }, heading, react.default.createElement("button", {
				className: "dsh-market-close",
				type: "button",
				title: "关闭",
				"aria-label": "关闭插件市场",
				onClick: closePanel
			}, "×"));
			const search = showingDetail ? null : react.default.createElement("form", {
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
				"aria-label": "搜索 GitHub 仓库",
				onChange: (event) => {
					setQuery(event.target.value);
				}
			}), react.default.createElement("button", {
				className: "dsh-market-search-btn",
				type: "submit",
				disabled: loading
			}, loading ? "搜索中…" : "搜索"));
			let body;
			if (showingDetail) {
				if (detailError) body = react.default.createElement("div", { className: "dsh-market-state" }, react.default.createElement("div", null, detailError), react.default.createElement("div", { className: "dsh-market-hint" }, "列表仍然保留，可以返回或重试。"), react.default.createElement("button", {
					className: "dsh-market-retry",
					type: "button",
					onClick: () => {
						openDetail(selectedItem);
					}
				}, "重新加载项目"));
				else if (detailLoading || !detail) body = react.default.createElement("div", { className: "dsh-market-state" }, react.default.createElement("div", null, "正在读取 GitHub 项目…"), react.default.createElement("div", { className: "dsh-market-hint" }, selectedItem.fullName || selectedItem.name));
				else {
					const updated = detail.updatedAt && !Number.isNaN(new Date(detail.updatedAt).valueOf()) ? new Intl.DateTimeFormat("zh-CN", {
						year: "numeric",
						month: "short",
						day: "numeric"
					}).format(new Date(detail.updatedAt)) : "";
					const githubUrl = safeAbsoluteUrl(detail.htmlUrl, "link");
					const homepageUrl = safeAbsoluteUrl(detail.homepage, "link");
					const metadata = [
						detail.language ? `语言 ${detail.language}` : "",
						detail.defaultBranch ? `默认分支 ${detail.defaultBranch}` : "",
						detail.license ? `许可证 ${detail.license}` : "",
						updated ? `更新于 ${updated}` : ""
					].filter(Boolean);
					body = react.default.createElement("div", { className: "dsh-market-body" }, react.default.createElement("article", { className: "dsh-market-detail" }, react.default.createElement("section", { className: "dsh-market-detail-hero" }, react.default.createElement("h1", { className: "dsh-market-detail-name" }, detail.fullName || detail.name), react.default.createElement("p", { className: "dsh-market-detail-desc" }, detail.description || "这个仓库没有填写简介。"), react.default.createElement("div", { className: "dsh-market-detail-actions" }, githubUrl && react.default.createElement("a", {
						className: "dsh-market-link",
						href: githubUrl,
						target: "_blank",
						rel: "noopener noreferrer",
						title: "在浏览器打开 GitHub 页面"
					}, "在 GitHub 打开 ↗"), homepageUrl && react.default.createElement("a", {
						className: "dsh-market-link",
						href: homepageUrl,
						target: "_blank",
						rel: "noopener noreferrer",
						title: "打开项目主页"
					}, "项目主页 ↗"), react.default.createElement("button", {
						className: "dsh-market-install",
						type: "button",
						disabled: installing === detail.fullName,
						onClick: () => {
							install(detail);
						}
					}, installing === detail.fullName ? "处理中…" : "安装"))), react.default.createElement("div", {
						className: "dsh-market-stats",
						"aria-label": "仓库统计"
					}, [
						[
							"★",
							detail.stars,
							"Stars"
						],
						[
							"⑂",
							detail.forks,
							"Forks"
						],
						[
							"◉",
							detail.openIssues,
							"Issues"
						]
					].map(([icon, value, label]) => react.default.createElement("div", {
						className: "dsh-market-stat",
						key: label
					}, react.default.createElement("div", { className: "dsh-market-stat-value" }, `${icon} ${Number(value || 0).toLocaleString("zh-CN")}`), react.default.createElement("span", { className: "dsh-market-stat-label" }, label)))), metadata.length > 0 && react.default.createElement("div", { className: "dsh-market-detail-meta" }, metadata.map((value) => react.default.createElement("span", { key: value }, value))), detail.topics.length > 0 && react.default.createElement("div", {
						className: "dsh-market-topics",
						"aria-label": "仓库主题"
					}, detail.topics.map((topic) => react.default.createElement("span", {
						className: "dsh-market-topic",
						key: topic
					}, `# ${topic}`))), react.default.createElement("section", {
						className: "dsh-market-readme",
						"aria-label": "README 预览"
					}, react.default.createElement("div", { className: "dsh-market-readme-label" }, "README"), detail.readmeMissing || !detail.readme ? react.default.createElement("div", { className: "dsh-market-readme-empty" }, "这个仓库没有可预览的 README。") : renderReadme(detail), detail.readmeTruncated && react.default.createElement("div", { className: "dsh-market-notice" }, "README 较长，这里只显示前 250,000 个字符；可在 GitHub 查看完整内容。"))));
				}
			} else if (error) body = react.default.createElement("div", { className: "dsh-market-state" }, react.default.createElement("div", null, error), react.default.createElement("div", { className: "dsh-market-hint" }, "请确认当前环境能访问 api.github.com，或稍后重试。"));
			else if (loading) body = react.default.createElement("div", { className: "dsh-market-state" }, "正在从 GitHub 搜索…");
			else if (items.length === 0) body = react.default.createElement("div", { className: "dsh-market-state" }, react.default.createElement("div", null, "没有找到相关插件。"), react.default.createElement("div", { className: "dsh-market-hint" }, "换个关键词试试。"));
			else body = react.default.createElement("div", {
				className: "dsh-market-body",
				ref: listBodyRef
			}, items.map((item) => react.default.createElement("div", {
				className: "dsh-market-item",
				key: item.fullName || item.htmlUrl
			}, react.default.createElement("button", {
				className: "dsh-market-item-name",
				type: "button",
				title: `预览 ${item.fullName || item.name}`,
				onClick: () => {
					openDetail(item);
				}
			}, item.fullName || item.name), react.default.createElement("div", { className: "dsh-market-item-desc" }, item.description || "（无简介）"), react.default.createElement("div", { className: "dsh-market-item-meta" }, `★ ${item.stars}${item.language ? ` · ${item.language}` : ""}`), react.default.createElement("div", { className: "dsh-market-item-actions" }, react.default.createElement("a", {
				className: "dsh-market-link",
				href: item.htmlUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				title: "打开 GitHub 页面"
			}, "GitHub"), react.default.createElement("button", {
				className: "dsh-market-preview",
				type: "button",
				onClick: () => {
					openDetail(item);
				}
			}, "预览"), react.default.createElement("button", {
				className: "dsh-market-install",
				type: "button",
				disabled: installing === item.fullName,
				onClick: () => {
					install(item);
				}
			}, installing === item.fullName ? "处理中…" : "安装")))));
			const noticeElement = notice === null ? null : react.default.createElement("div", { className: "dsh-market-notice" }, notice);
			const footer = react.default.createElement("div", { className: "dsh-market-footer" }, react.default.createElement("span", null, showingDetail ? "内容来自 GitHub 公共 API" : total > 0 ? `共 ${total} 个结果` : ""), react.default.createElement("span", null, showingDetail ? "返回后保留本次搜索位置" : "安装将在当前工作区的新会话中交给 DSH 智能体"));
			return react.default.createElement("div", {
				className: "dsh-market-backdrop",
				onClick: closePanel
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
		exports.fetchRepositoryPreview = fetchRepositoryPreview;
		exports.findWorkspaceActionBar = findWorkspaceActionBar;
		exports.handoffInstallation = handoffInstallation;
		exports.inject = inject;
		exports.mountWorkspaceTrigger = mountWorkspaceTrigger;
		exports.name = name;
		exports.normalizeRepositoryDetail = normalizeRepositoryDetail;
		exports.parseMarkdownBlocks = parseMarkdownBlocks;
		exports.repositoryApiPath = repositoryApiPath;
		exports.resolveReadmeUrl = resolveReadmeUrl;
		exports.searchGitHub = searchGitHub;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map