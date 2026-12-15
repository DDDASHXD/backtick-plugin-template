# Views

A view is a React tree rendered in a hidden-origin iframe. The iframe may run scripts. It cannot navigate, open popups, or reach the parent page except through the SDK port. The host sets the plugin id, package hash, and workspace. The view cannot change those.

The frame content security policy is `default-src 'none'`, with inline scripts, blob scripts, inline styles, and `data:` or `blob:` images and fonts. There is no network from the frame. HTTP goes through `app.http`, which the host performs. See [Network and jobs](network-and-jobs.md).

## Entry

When `view` is set, the packer bundles `src/main.tsx` and any imported CSS into `main.js` and `main.css`. Import the SDK stylesheet if you use the supplied controls:

```tsx
import { createRoot } from "react-dom/client"
import { Button, Card, Input } from "@backticknotes/plugin-sdk/ui"
import "@backticknotes/plugin-sdk/ui.css"

const Hello = () => (
  <div style={{ display: "grid", gap: 12, padding: 16 }}>
    <h2>Hello</h2>
    <Card>Your interface.</Card>
    <Button type="button">Action</Button>
  </div>
)

createRoot(document.getElementById("root")!).render(<Hello />)
```

`Button` accepts `variant` of `primary` (the default), `outline`, or `ghost`. `Input` and `Card` take normal DOM props. Colors come from the host theme variables (`--background`, `--foreground`, `--primary`, `--card`, `--border`, `--muted-foreground`, and the rest of the shell tokens). The host also posts those values onto the frame document.

Mount once. Talk to the host with `app` from `@backticknotes/plugin-sdk` inside event handlers and effects. `app` throws `Open this plugin in Backtick` outside the frame, so do not call it while the module is first evaluated.

Calls time out after 15 seconds. More than 30 host calls in one second stops the frame. The frame must post `ready` within 20 seconds or the host shows a retry message. The SDK posts that when the bundle loads.

## Where it opens

`presentation` is optional:

```json
"presentation": {
  "title": "Board",
  "scope": "note",
  "icon": "board"
}
```

| Field | Effect |
| --- | --- |
| `title` | Menu label. Falls back to `name`. |
| `scope` | `note` or `workspace`. |
| `icon` | `board`, `chat`, `calendar`, `tasks`, `theme`, or `plugin`. |

`view` is the command palette action, such as `Open board`. `presentation.title` is the shorter menu name.

If you omit `scope`, editor permissions (`editor.read` or `editor.write`) make it a note view. Anything else is a workspace view.

A note view needs a saved note. It opens from the note menu and from the command palette, and it keeps the editor mounted so `app.editor` can reach the live document. Edit, Split, and Preview return to Markdown. The query string is `?plugin=<id>`.

A workspace view has no editor bridge. Opening it from the palette goes to `/w/<slug>/plugins/<id>`. The same route is listed in the Library sidebar. If someone runs a note view from the palette with no note open, the workspace route lets them choose or create a note first.

## Host calls from a view

| Call | Permission |
| --- | --- |
| `app.editor.read()` / `app.editor.edit()` | `editor.read` / `editor.write`, and an open saved note |
| `app.notes()` | `notes.read` |
| `app.db.collection(name)` | `storage` and a declared collection |
| `app.files.list()` / `app.files.save()` | `files`, a view, and declared extensions |
| `app.settings.read()` / `app.settings.save()` | A settings group for that scope |
| `app.http.request(action, body)` | `network`, a declared action, and an approval |

A settings frame is narrower. See [Settings](settings.md). It can read and write the scope the host opened. It cannot use the editor, storage, files, or HTTP.

## Starter UI

The packed CSS class names are `bt-button`, `bt-primary`, `bt-outline`, `bt-ghost`, `bt-input`, and `bt-card`. Headings and paragraphs have compact margins. Use `className="muted"` or a `<small>` for secondary text. An element with `role="alert"` uses the destructive color.

You can ship your own CSS from the same entry. Keep it small. The whole zip, expanded, must stay under 2 MiB. Do not load remote fonts, images, or scripts. The frame will block them.
