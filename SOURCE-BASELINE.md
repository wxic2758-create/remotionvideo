# RemotionCreator production source

Cloudflare Workers version `8ff354dd-b283-4f7e-b069-93540c93c687`
serves ShipSite version `ver_1c41a6f9-8ec`. Source was downloaded from the
original project's version-specific source endpoint.

Use the locked dependencies with `npm run build`, setting
`NEXT_PUBLIC_BUILD_ENV=production`,
`NEXT_PUBLIC_SHIPSITE_VERSION_ID=ver_1c41a6f9-8ec` and
`NEXT_PUBLIC_SITE_URL=https://shipsite-site-prj-89539e69-204-remotionvideo.wxic2758.workers.dev`.
The six explicit Tailwind utility entries reproduce the CSS served on the
production Worker without internal files. `wrangler.toml` retains the original
binding template. The existing production binding remains the source of
runtime secrets. No workflow in this repository deploys the site.
