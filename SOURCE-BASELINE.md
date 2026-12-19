# RemotionCreator production source

Cloudflare Workers version `8ff354dd-b283-4f7e-b069-93540c93c687`
serves ShipSite version `ver_1c41a6f9-8ec`. Source was downloaded from the
original project's version-specific source endpoint.

Use the locked dependencies with `npm run build`, setting
`NEXT_PUBLIC_BUILD_ENV=production`,
`NEXT_PUBLIC_SHIPSITE_VERSION_ID=ver_1c41a6f9-8ec` and
`NEXT_PUBLIC_SITE_URL=https://remotioncreator.com`.
The six explicit Tailwind utility entries reproduce the CSS served on the
production Worker without internal files. `wrangler.toml` retains the original
binding template. The existing production binding remains the source of
runtime secrets. No workflow in this repository deploys the site.

## Public entry

The public origin is https://remotioncreator.com, served directly by the
existing production Worker (`shipsite-site-prj-89539e69-204-remotionvideo`)
via Cloudflare Custom Domains (`remotioncreator.com` and
`www.remotioncreator.com`). Browser GET/HEAD requests to `www.remotioncreator.com`,
`remotionvideo.pages.dev`, and the legacy `workers.dev` host redirect to
`https://remotioncreator.com` while preserving path and query without
redirecting `/api/` requests. Keep the conversion database attached to the
production Worker, and preserve the IndexNow verification files
(`indexnow-key.txt` and `<key>.txt`) in `dist/` during deployment without
committing them to Git.

Run `node --test scripts/test-{public,conversion}.mjs` before publishing.

## Shipsite project migration

The canonical Shipsite project is `prj_0175ea7570dd10fe75f00f87`. The serving
Worker name and D1 database retain their original names. Preserve those bindings.
Shipsite looks up the event service by the imported project's slug.
Deploy `wrangler.events.toml` before updating Pages and keep that service
private. Only /api/_site/events uses the EVENTS binding. All remaining
traffic continues through STUDIO. Test with
`node --test scripts/test-{public,conversion,entry}.mjs`.

For the Pages entry, preserve the public Search Console HTML verification
file from the site owner's account in edge/public during deployment. Keep
that file outside the repository. The application and its existing HTML
verification tag are served unmodified by STUDIO.

Run `node edge/check-files.mjs` before a Pages release. Keep BingSiteAuth.xml,
the existing Google HTML verification file and the two identical IndexNow
files (indexnow-key.txt and the standard key-named copy) in edge/public.
These site-specific assets stay in the production workspace outside Git.
