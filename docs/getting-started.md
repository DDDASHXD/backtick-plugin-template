# Getting started

Use this repository as a GitHub template, or copy it. The host installs a zip. It does not clone the repo or run `npm`.

## Requirements

- Node.js 20 or newer and npm
- A Backtick instance where you can open Admin settings → Plugin store
- `@backticknotes/plugin-sdk` 0.2.0, already listed in `package.json`

## Create the project

1. Choose **Use this template** on GitHub, or clone your copy.
2. Edit `manifest.json`. Set a new `id` such as `acme.notes`, plus your `name`, `author`, `description`, and `repository`.
3. Install and build:

```sh
npm install
npm run typecheck
npm run build
```

`npm run build` runs `backtick-plugin`. It checks `manifest.json`, bundles `src/main.tsx` when `view` is set, and writes `plugin.zip` in the project root. That zip is gitignored.

4. In Admin settings → Plugin store, upload `plugin.zip`.
5. Review the id, version, hash, and permissions, then enable the package.
6. In Settings → Plugins, a workspace owner or admin approves that exact hash.
7. Open the command palette and run the action named by `view` (`Open hello` in the starter).

A workspace view opens under Library at `/w/<slug>/plugins/<id>`. A note view opens beside the editor when a saved note is open. See [Views](views.md).

## What the starter contains

| Path | Role |
| --- | --- |
| `manifest.json` | Identity, permissions, and capabilities. The host trusts this file inside the zip, not the copy on GitHub. |
| `package.json` | Local tooling only. It is not packed. |
| `src/main.tsx` | The view. Packed as `main.js` and `main.css`. |
| `tsconfig.json` | Typecheck for `src`. The packer uses esbuild and does not read this file. |
| `README.md` | Packed into the zip and shown during review. |
| `LICENSE` | Packed when the file exists. |
| `docs/` | Author notes. Not packed. |

Add files only when the manifest asks for them:

| You add | Manifest requires |
| --- | --- |
| `src/settings.tsx` | A settings group with `"custom": true` |
| `background.js` | A `jobs` object |

## Develop against a local SDK

When you are changing the SDK itself, pack it and install that tarball here:

```sh
cd /path/to/backtick-plugin-sdk
npm test
npm pack
npm install --no-save /path/to/backticknotes-plugin-sdk-0.2.0.tgz
```

Run that install from this plugin directory. Then `npm run build` again. Rebuilding the Backtick app does not replace a plugin that is already stored on the instance. Upload the new zip, or publish a new version and update.

## Change the id first

`id` is `namespace.name`. Both parts are lowercase letters, digits, and hyphens. The namespace is at most 26 characters and the name at most 33, and each part starts with a letter. Example: `acme.board`.

Storage collections are named from that id. After people have data, keep the id. A new id is a new plugin with empty storage.
