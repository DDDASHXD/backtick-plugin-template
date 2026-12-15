# Packaging and publishing

## What the packer writes

From the plugin directory:

```sh
npm run build
unzip -l plugin.zip
unzip -p plugin.zip manifest.json
shasum -a 256 plugin.zip
```

Allowed root entries are only:

| Entry | When it appears |
| --- | --- |
| `manifest.json` | Always. This is the parsed manifest, including defaults. |
| `main.js` and `main.css` | `view` is set. CSS is omitted when the bundle has none. |
| `settings.js` and `settings.css` | A settings group has `"custom": true`. |
| `background.js` | `jobs` is set. |
| `README.md` | The file exists. |
| `LICENSE` | The file exists. |

Anything else in the zip is rejected, including `package.json`, `docs/`, source maps, and nested paths. `main.css` without `main.js`, or `settings.css` without `settings.js`, is rejected. A view without `main.js`, or jobs without `background.js`, is rejected.

The expanded files and the zip must each be at most 2 MiB. esbuild minifies the browser bundles and inlines `.svg`, `.png`, and `.woff2` imports as data URLs. Do not import secrets. The packer runs on your machine and will bundle whatever `src` imports.

`plugin.zip` is gitignored on purpose. Commit source. Attach the zip to a release.

## GitHub release

The host can install from a public repository URL. It resolves that URL to `/releases/latest/download/plugin.zip`. It does not look at any other asset name.

1. Bump `version` in `manifest.json`.
2. Build and record the checksum.
3. Commit and push the source.
4. Create a release tag `v` plus the version, such as `v0.2.0`.
5. Upload the file as `plugin.zip`.

```sh
gh release create v0.2.0 plugin.zip --title "v0.2.0" --notes "What changed."
```

Do not upload a new zip onto an old tag. Checksums and workspace approvals are for one archive. Replacing bytes under the same tag makes reviews and installs disagree.

A direct install can also use a public `https` URL that already ends in `.zip`.

## Community catalog

The store reads `plugins.json` from the default branch of a GitHub catalog. The public catalog is [backtick-plugin-registry](https://github.com/DDDASHXD/backtick-plugin-registry).

Submit a pull request with one object:

```json
{
  "repository": "https://github.com/acme/notes-helper",
  "category": "Productivity",
  "hash": "<sha256 of plugin.zip>",
  "changes": "Optional notes for this version.",
  "m": { }
}
```

Copy `m` from `unzip -p plugin.zip manifest.json`. Copy `hash` from `shasum -a 256 plugin.zip`. The host downloads `v<version>/plugin.zip` from `repository` and rejects the install unless both the hash and the parsed manifest match. `category` is 1–60 characters. `changes` is optional and at most 2,000 characters. Plugin ids in the file must be unique.

The release must exist before the catalog entry is merged. Reviewers check ownership, permissions, the source, and the archive. Anyone who can edit the catalog can change what an instance installs, so the catalog's default branch should be protected.

Fork that repository if you want a private list. Point the instance at the fork with `PLUGIN_REGISTRY` or in Admin settings → Plugin store → Settings.

## npm

Plugins are not published to npm. Only the SDK is. Depend on `@backticknotes/plugin-sdk` as a dev dependency and commit the source, not `node_modules`.
