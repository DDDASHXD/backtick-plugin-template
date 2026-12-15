# Files

Files are workspace attachments for a plugin. They are not notes, and they are not a replacement for Markdown.

```json
"permissions": ["files"],
"view": "Open importer",
"extensions": ["txt", "csv"]
```

`extensions` entries are lowercase keys without a dot. You need a view. The host rejects extensions on a package that has no view.

```tsx
const files = await app.files.list()
await app.files.save("notes.txt", btoa("Hello"))
```

`list` returns up to 25 `{ name, content }` objects for this plugin in this workspace. `content` is base64.

`save` upserts by workspace, plugin, author, and filename. Another member's file with the same name is a different row. `name` is 1–120 characters and may contain letters, digits, spaces, `.`, `_`, and `-`. The suffix after the last dot must be one of `extensions`. `content` is base64, at most 1,400,000 characters, which is about 1 MiB of file bytes.

Decode in the view when you need text:

```tsx
const text = new TextDecoder().decode(
  Uint8Array.from(atob(file.content), (value) => value.charCodeAt(0)),
)
```

Download anything the workspace must keep before you remove the plugin or the member who saved it. The host does not copy these files into notes.

The frame cannot fetch a file URL. Read and write only through `app.files`.
