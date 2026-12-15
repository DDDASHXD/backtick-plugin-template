# Network and jobs

The frame has no network of its own. Outbound HTTP is a declared action that an admin or a member approves. Background work is a separate function the host runs in QuickJS, with no database and no token.

## Actions

`network` is required. Declare at most 24 actions. Ids are unique lowercase keys.

```json
"permissions": ["network", "automation", "storage"],
"actions": [
  {
    "id": "events",
    "label": "Import events",
    "scope": "workspace",
    "method": "GET",
    "url": "https://example.com/events.json"
  }
]
```

| Field | Rule |
| --- | --- |
| `method` | `GET`, `POST`, `PUT`, `PATCH`, or `DELETE`. |
| `url` | At most 512 characters. `http` and `https` only. No username, password, or hash. |
| `scope` | `personal`, `workspace`, or `instance`. This is who approves the call. |
| `label` | Shown on the approval screen. |

Put `{resource}` in the path when the approved target varies, for example `https://api.example.com/{resource}`. The placeholder must be its own path segment. The approved resource is one or more `word` or `word.word` segments separated by slashes. The host substitutes it and rejects any other shape.

Public actions must be `https`. An operator can set `PLUGIN_ALLOWED_ENDPOINT` to one exact URL, including `http`, for a local fixture. Tokens are refused on that exception. Tokens require `https`.

Private and loopback addresses are blocked unless the URL is exactly `PLUGIN_ALLOWED_ENDPOINT`.

From the view:

```tsx
const body = await app.http.request<unknown>("events")
await app.http.request("events", { page: 1 })
```

The second argument is a JSON request body. It is rejected for `GET` and when it exceeds 64,000 characters. The response must be JSON, at most 256,000 bytes, or empty. The host parses it and returns the value. If a bearer token was saved, the response text must not contain that token.

The call fails with `Action needs approval` until someone approves it. Approval is per plugin hash, action, scope, and resource. A personal action is approved by that member. A workspace action is approved by an owner or admin. An instance action is approved by an instance admin. The approval form can store a bearer token. The host encrypts it with a key derived from `SESSION_SECRET` and sends `Authorization: Bearer <token>`. The token never enters the bundle or the background function.

Approvals match the package hash. After an update, approve the action again.

The host does not follow redirects for an action. Design the URL so the first response is the JSON you need.

## Jobs

A `jobs` object requires `automation` and a root file named `background.js`. The packer copies that file as text. It does not bundle it.

```json
"jobs": {
  "minutes": 15,
  "events": ["note.created"],
  "action": "events"
}
```

| Field | Rule |
| --- | --- |
| `minutes` | Optional integer from 1 to 10,080. Omit it, or leave it unset, when there is no timer. |
| `events` | Any of `note.created`, `note.updated`, `note.trashed`, `note.restored`, `folder.created`, `folder.updated`, `folder.trashed`, `folder.restored`. |
| `action` | Optional id of a declared `GET` action. The host fetches it and passes the JSON as `response`. |

`background.js` is one synchronous function expression. QuickJS evaluates it with a fresh runtime, a 300 ms deadline, a 16,000,000 byte memory cap, and a 256,000 byte stack cap. There is no `fetch`, no DOM, and no Node API.

```js
({ response }) =>
  Array.isArray(response)
    ? response.slice(0, 25).map((item) => ({
        collection: "events",
        data: { date: String(item.date), title: String(item.title) },
      }))
    : []
```

The argument is `{ id, event, response }`. `event` is `timer` or one of the manifest events. `response` is the action JSON, or `null` when no action is set. Return an array of at most 25 `{ collection, data }` objects. `collection` must be declared. `data` uses the same scalar rules as [Storage](storage.md). The host checks the grant again before each write.

Writes use the id `<job id>-<index>`, so a retry does not duplicate those rows. Return the same records for the same input. External requests can still run more than once. Make the remote action safe to repeat.

The scheduler starts with the collaboration process and only when `PLUGIN_RUNNER` is set and safe mode is off. It wakes about every 2 seconds. A timer schedules one job and then waits `minutes`. Note and folder events are queued best-effort when the host hears them. A job lease lasts 60 seconds. The host tries at most 3 times, then marks the job done. Finished jobs expire after 24 hours. A thrown function, a bad return value, or a revoked grant counts as a failed attempt. The last lines of that failure show in the plugin activity log.

## Connecting a job

Declaring `jobs` does not start it. A member turns on a personal connection. A workspace owner or admin can turn on one shared connection. The two are independent. The connection stores the approved hash. Changing the hash, disabling the workspace grant, or disabling the package clears connections. Revoked membership pauses a personal connection. An in-flight HTTP call may already have reached the remote server.

Shared job rows are visible in the workspace. Personal job rows stay with the member who connected it.

Preserve `SESSION_SECRET` across deploys. It is the key for action tokens. Rotating it invalidates saved tokens.
