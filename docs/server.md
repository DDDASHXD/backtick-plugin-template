# Native server and routing

Set `server: true` and export a default function accepting `Server` in `src/server.ts`. The packer bundles Node dependencies into CommonJS. You can import Node built-ins. The server starts at instance enablement, including for personal extensions. It may start in multiple processes or replicas. Coordinate shared work in durable storage.

## Authenticated requests

```ts
import type { Server } from "@backticknotes/plugin-sdk"

export default function activate(api: Server) {
  api.route(async (request, user, core) => {
    if (request.method !== "GET") return new Response(null, { status: 405 })
    const me = core.queries.publicUser(user)
    return Response.json({ name: me.name })
  })
}
```

The host dispatches `/api/extensions/<id>` to one registered handler. Branch on method and query inside it. The host checks a signed-in session, the X-Backtick header and cross-site context. Every signed-in user can reach the handler, including users who have never activated the extension. Validate authorization for every resource.

- In a view, call `await app.fetch()`. In a client, call `await api.fetch()`. Both return a Response. See [binary transfers](files.md).
- For JSON RPC, use `app.server<Result>(payload)` or `api.server<Result>(payload)`. Read `const { workspace, payload } = await request.json()` and return a successful JSON response. Treat both fields as untrusted.
- Use `api.db` for MongoDB, `api.process` for process state and `api.manifest` for parsed metadata. Register shutdown work with `api.onUnload`. Do not assume cleanup will run after a crash.

## Host services

Handlers receive a third argument named `core`. The modules run in the current request context. Check these sources when targeting a new version.

| Module | Use |
| --- | --- |
| [store](https://github.com/DDDASHXD/Backtick/blob/v0.0.2/lib/server/store.ts) | Application writes, revisions and validation |
| [queries](https://github.com/DDDASHXD/Backtick/blob/v0.0.2/lib/server/queries.ts) | Shell, membership and document reads |
| [permissions](https://github.com/DDDASHXD/Backtick/blob/v0.0.2/lib/permissions.ts) | Access decisions for the supplied identities and records |
| [session](https://github.com/DDDASHXD/Backtick/blob/v0.0.2/lib/server/session.ts) and [auth](https://github.com/DDDASHXD/Backtick/blob/v0.0.2/lib/server/request-user.ts) | Session and request identity |
| [database](https://github.com/DDDASHXD/Backtick/blob/v0.0.2/lib/db.ts) and ObjectId | Collection access and identifier conversion |

The SDK preserves portable parameter types. Some internal signatures use any. Check the actual result shape and handle rejected operations. Raw writes bypass application invariants. Data access is your responsibility.

## Public routes

Declare `"scopes": ["instance"], "server": true, "mounts": ["/studio"]`. Inside activation, register a separate handler.

```ts
api.publicRoute((request, _user, core) => {
  const path = new URL(request.url).pathname
  if (path !== "/studio") return new Response(null, { status: 404 })
  return new Response("Studio", { headers: { "Content-Type": "text/plain" } })
})
```

**This endpoint is public.** The user argument is null. To require a session, call `await core.session.getCurrentUser()` inside an async handler, reject anonymous requests and enforce access. Protect state changes against cross-site requests. Use the same care as for any public web service.

A mount owns its path and all descendants, including built-in pages. It matches complete path segments. Use letters, digits, underscores, hyphens and tildes in prefixes. The longest prefix wins, then the lexicographically smallest extension ID. A missing handler gives a 404. There is no fallthrough. Root mounts can take over almost the entire application. Framework resources, setup, health, extension administration APIs and recovery remain reserved. Disable a broken mount through [recovery](install-and-run.md).

Both route types support GET, HEAD, POST, PUT, PATCH, DELETE and OPTIONS. Return Web Responses, including redirects, streams and custom content types. These handlers do not expose a WebSocket upgrade callback.
