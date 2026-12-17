# Native client

Set `client` to true. Export a default activation function from `src/client.ts` or `src/client.tsx`. The client shares Backtick’s React instance and document. It can import browser libraries and global CSS, access the DOM and use browser APIs. Scope styles to your own selectors.

## Compose a page

```tsx
import type { Client } from "@backticknotes/plugin-sdk"
import type { ReactNode } from "react"

export default function activate(api: Client) {
  api.intercept<ReactNode>("slot.page", page => (
    <section className="studio-page">{page}</section>
  ))
  api.command("Refresh current page", () => api.router.refresh())
}
```

The host passes the previous result to each synchronous transform in registration order. Returning null or undefined keeps that input. Use an empty fragment to render nothing. Keep transforms pure and avoid network calls during render. Place stateful hooks inside components. Changes to component identity may remount children and lose unsaved state.

| Hook | Input | When it runs |
| --- | --- | --- |
| `shell.data` | ShellData | Before the shell derives its workspace, navigation and action data |
| `slot.shell` | React children | Around the signed-in shell |
| `slot.page` | React children | Inside the shell’s main content |
| `slot.sidebar`, `slot.mobile-navigation`, `slot.editor` | React children | At the corresponding built-in boundary |
| `navigate` | URL string | When shell action navigation runs |

Use `api.intercept<ShellData>("shell.data", data => ({ ...data, trees: ... }))` with immutable copies. The transformation affects shell consumers. Independently fetched page data retains its own source. After asynchronous work updates your local snapshot, call `api.invalidate()` to reapply transforms. Never invalidate during a transform.

## Append or replace

`api.register("page", Panel)` appends a React component. To let a user select it instead, declare `"replaces": ["page"]` and pass true as the third argument. The selected component receives the original children after transforms, context fields and any slot-specific props. Keep children when wrapping built-in functionality. Choosing a replacement for shell transfers responsibility for rendering navigation and content to your component.

## Host bindings

- `api.context()` returns the current pathname, slug, workspace ID, name, noteId, notes, shellData, manager status, installed items and choices. Read it again in callbacks after navigation.
- `api.actions.listActions()` returns callable actions. Check enabled state before calling. `api.actions.getActionHost()?.ui` provides prompts, confirmation, navigation and toasts while the action host is mounted.
- `api.mutations` exposes [server actions](https://github.com/DDDASHXD/Backtick/blob/v0.0.2/lib/server/mutations.ts). Actions can redirect or refresh. Check each result before updating local state.
- `api.editor` exposes [editor bindings](editor-and-notes.md). `api.router` provides push, replace, back, forward, prefetch and refresh.
- `api.fetch` and `api.server` call the [server entry](server.md). `api.request(op, args)` calls the workspace bridge with the active identity and hash.

## Cleanup

Use `api.signal` for abortable work. Return a cleanup function or register it with `api.onUnload`. The host disposes commands, registrations, imported client CSS and interceptors automatically. Remove your own global listeners, timers and roots. Activation can repeat after changing workspace, packages, preferences or provider choices. A hook registered in one client lifetime does not persist in the next.
