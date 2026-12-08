# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-07 · Maker chose build_backend: Keep WORKER_REQUIRED and ASSETS serving the approved pages. Implement the site's exact Worker routes from backend-contract.md, following the free-first override — why: The gate names an implementation gap in worker.mjs, not a product or design flaw. The approved backend contract requires a Worker even for free-first because contact must reach the site's inbox. Cloudflare's account limit blocks remote D1 p (from run_2a6e0eb1-f11)
- 2026-12-07 · 首发免费制作和下载不需要账号或付款；联系表单仍须写入本站独立的数据库，且站长能在收件箱看到。 — why: 免费首发只推迟登录与收费；联系渠道仍是首发要求，本机导出不应被后台配置拦住。 (from run_2a6e0eb1-f11)
- 2026-12-07 · 默认预览使用真实《地出》照片，不把库存月景或仿画署名为 NASA。 — why: 方案指定的维基共享资源页面跳转至 File:Earth-moon.jpg；该页列出 Bill Anders、NASA、美国公有领域授权及原图 https://upload.wikimedia.org/wikipedia/commons/5/5c/Earth-moon.jpg 。 (from run_192170a0-54d-design)

## Open issues
_(none yet)_

## Lessons
_(none yet)_
