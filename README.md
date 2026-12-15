# Backtick plugin template

Starter for an API 2 plugin. The host never clones this repository or runs its build. It installs a `plugin.zip` that you build locally and attach to a GitHub release.

```sh
npm install
npm run typecheck
npm run build
```

`npm run build` writes `plugin.zip`. Upload that archive in Admin settings, then enable it and approve it for a workspace. Open **Hello** from the command palette.

Change `id`, `name`, `author`, and `repository` in `manifest.json` before you publish. The id cannot change later without becoming a different plugin.

Guides for views, settings, the editor, storage, files, network, jobs, themes, packaging, and install are in [docs](docs/README.md).
