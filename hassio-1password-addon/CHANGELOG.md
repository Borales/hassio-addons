# Changelog

## 0.6.0

- The app image moved to `ghcr.io/borales/hassio-1password`, a single multi-arch image (previously `ghcr.io/borales/hassio-1password-{arch}`); updating pulls it under the new name automatically
- aarch64 images are now built natively instead of under emulation, so a release no longer stalls on that architecture
- Images are now signed with Cosign

## 0.5.1

- Dependency updates (1Password CLI 2.43.0, Node.js 24.23.0, Next.js 16.5, dotenv 18, oxlint 1.96)
- Replaced the `glob` package with Node's built-in `fs.glob` for scanning the Home Assistant config folder for secrets; symlinked folders are no longer followed
- Added tests for scanning the config folder for secrets
- Reworked how the secret dialog loads item fields, with no change in behavior

## 0.4.0

- Redesigned the web interface on daisyUI 5, with dark and light themes and a dedicated mobile layout
- Added a "Broken link" status with a banner, filter and re-link flow for secrets whose 1Password item, field or vault can no longer be read
- Added a status filter and search across keys, items, fields and groups on the Secrets page
- Added undo for unassigning, hiding and deleting a group
- Group names can now be edited, and groups can include any secret
- A secret that can't be read from 1Password no longer aborts the whole sync

## 0.3.0

- Added tests for the web interface
- Updated web dependencies and lockfile (including next-intl, vite, vitest, and form-data)
- Updated web package manager configuration to pnpm 11.9.0 and removed deprecated .npmrc
- Fixed Next.js dev/prod asset path handling in web config (assetPrefix and image path)
- Updated HA secrets sync to drop DB secrets that are no longer referenced in any YAML files (including `secrets.yaml`)
- Removed stale/unneeded HA secrets from the web UI list after sync by deleting unreferenced records from the DB

## 0.2.1

- Fixed a silent error in Docker build
- Reduced log noise of rate limit updates from INFO to DEBUG

## 0.2.0

- Initial public release
