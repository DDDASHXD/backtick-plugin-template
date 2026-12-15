# Manifest

`manifest.json` is strict. Unknown fields are rejected. The packer parses it with the SDK schema and stores the parsed result, including defaults, as `manifest.json` inside the zip. Catalog pins must match that parsed manifest, not a hand-edited subset.

```json
{
  "apiVersion": 2,
  "id": "acme.notes",
  "name": "Notes helper",
  "version": "0.1.0",
  "author": "Ada",
  "description": "One sentence shown in the store.",
  "license": "MIT",
  "repository": "https://github.com/acme/notes-helper",
  "view": "Open notes helper",
  "presentation": { "scope": "workspace", "icon": "plugin" }
}
```

## Required fields

| Field | Rule |
| --- | --- |
| `apiVersion` | Must be `2`. |
| `id` | `namespace.name`. See [Getting started](getting-started.md). |
| `name` | 1–80 characters after trim. Shown in the store and as the default view title. |
| `version` | `MAJOR.MINOR.PATCH` with 1–5 digits per part, such as `1.2.0`. |
| `author` | 1–80 characters. |
| `description` | At most 500 characters. |
| `license` | 1–80 characters. SPDX name or `UNLICENSED`. |

`repository` is optional. When set, it must be an `https` URL. Use the public GitHub repository so reviewers can open the source.

## Permissions

`permissions` is a list drawn from this set. The default is an empty list.

| Permission | Unlocks |
| --- | --- |
| `editor.read` | `app.editor.read()` |
| `editor.write` | `app.editor.edit()` and text commands |
| `notes.read` | `app.notes()` |
| `storage` | Declared collections |
| `automation` | A `jobs` block and `background.js` |
| `network` | Declared HTTP actions |
| `files` | `app.files` and `extensions` |

The packer and the host both reject a capability that lacks its permission:

- `commands` needs `editor.write`
- `collections` needs `storage`
- `jobs` needs `automation`
- `actions` needs `network`
- `extensions` needs `files` and a `view`

Declare only what the review screen should show. Members see that list before a workspace approves the hash.

## Optional blocks

Each block has its own guide.

| Field | Limit | Guide |
| --- | --- | --- |
| `view` | One label, 1–80 characters | [Views](views.md) |
| `presentation` | Title, `note` or `workspace` scope, and an icon | [Views](views.md) |
| `settings` | At most 3 groups, one per scope | [Settings](settings.md) |
| `collections` | At most 12 | [Storage](storage.md) |
| `actions` | At most 24, unique ids | [Network and jobs](network-and-jobs.md) |
| `jobs` | One object | [Network and jobs](network-and-jobs.md) |
| `extensions` | At most 10 file suffixes | [Files](files.md) |
| `commands` | At most 20 | [Themes, commands, and syntax](themes-commands-syntax.md) |
| `syntax` | At most 10 prefix rules | [Themes, commands, and syntax](themes-commands-syntax.md) |
| `theme` | Hex colors | [Themes, commands, and syntax](themes-commands-syntax.md) |

Keys used for collection names, indexes, setting names, action ids, and extensions match `^[a-z][a-z0-9-]{0,40}$`.

## Versions

Bump `version` before you publish a changed archive. The host treats a new hash as a new approval even when the version text is unchanged, but the catalog and GitHub release are named `v<version>`. Do not replace the zip on an existing release tag. Publish `v0.2.0` instead of overwriting `v0.1.0`.

Updates install disabled. Each workspace approves the new hash again. See [Install and run](install-and-run.md).

Keep stored records readable. The host adds indexes for new collections and does not run a migration script. A rollback restores the previous zip only.
