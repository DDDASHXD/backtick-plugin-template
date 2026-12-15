# Editor and notes

## Note list

`notes.read` lets the view list notes the current member can read in the workspace.

```tsx
const notes = await app.notes()
```

Each item is `{ id, title, updated }`. `id` is the note id. `title` is the current title. `updated` is the note's update time. The host considers at most 2,000 notes and applies the same read permission as the app. Trashed notes are omitted. The list does not include bodies.

There is no call to open, create, or delete a note from the plugin. Send the person to a note view, or edit the note that is already open.

## The open note

`editor.read` and `editor.write` work only while a saved note is open in a note view. Drafts and workspace pages have no bridge. The host checks that this member can read or write that note, then uses the live editor.

```tsx
const base = await app.editor.read()
```

`read` returns the full Markdown source.

`edit` applies a list of ranges to the string you just read:

```tsx
await app.editor.edit(base, [
  { from: 0, to: 0, insert: "Hello\n" },
])
```

`from` and `to` are offsets into `base`, `from <= to`. `insert` replaces that range. Send at most 1,000 changes. If you change several ranges, sort them by `from` before sending. If the note changed after you read it, read again and recompute the offsets. Do not reuse an old `base`.

A write also requires `editor.write` in the manifest and write permission on the note. The host rechecks both. Hiding a button is not the permission check.

This starter is a workspace view, so `app.editor` will fail until you set `presentation.scope` to `note` or add an editor permission and open it on a saved note.

```json
"permissions": ["editor.read", "editor.write"],
"presentation": { "scope": "note", "icon": "tasks" }
```

## Commands

Commands insert a fixed string into the saved note. They need `editor.write`. They show in the command palette and the formatting menu.

```json
"commands": [
  { "name": "Insert task", "insert": "- [ ] ", "shortcut": "t" }
]
```

`insert` is at most 2,048 characters. `shortcut` is one lowercase letter. The binding is the primary modifier plus Shift plus that letter (Command-Shift or Control-Shift). The command runs only when a note is open. It does not run your view code. The host inserts the literal text.

## What stays Markdown

Prefix colors and inserted text change the editor display or the document the member already has. Public readers and the original Markdown do not execute plugin code. A note view should write normal Markdown if the document must still make sense with the plugin turned off.
