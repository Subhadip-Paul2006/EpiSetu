# Build UI

Phase 1 has a local TypeScript Telegram handler foundation; no frontend or Mini App exists. Use `npm ci` and `npm run check` for local build and synthetic tests. Generated `tgcloud/` modules have not been run in Telegram's V8 runtime. Mini App endpoints, if later added, are only for authenticated Mini App calls, not assumed external callbacks. Keep patient data out of builds.
