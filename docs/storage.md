# Storage

Plugins do not get a database handle. They declare collection names. The host creates a real collection in its own database, prefixes every row with the workspace, and checks the member, the grant, and the active package hash.

```json
"permissions": ["storage"],
"collections": [
  { "name": "messages", "indexes": ["channel"] }
]
```

You can declare 12 collections. Each has at most 5 indexes. Names and index fields use the lowercase key rule. The host creates the indexes. It does not run migration code.

## Records

A row holds a flat `data` object. Values are strings, numbers, or booleans. Strings are at most 8,000 characters. The whole `data` object must serialize to at most 16,000 characters. Nested objects and arrays are rejected. Field names use the same lowercase key rule.

```tsx
import { app } from "@backticknotes/plugin-sdk"

const messages = app.db.collection<{
  text: string
  channel: string
}>("messages")

const id = await messages.insert({ text: "Hello", channel: "general" })
const rows = await messages.find({ channel: "general" })
await messages.update(id, { text: "Hello again", channel: "general" })
await messages.delete(id)
```

`find` is an exact match on the fields you pass. An empty query returns the newest rows in the collection for this workspace. Results are the latest 100 matches. Each row includes:

| Field | Meaning |
| --- | --- |
| `_id` | Id returned by `insert`, or a stable id for a job row |
| `author` | The member who inserted it |
| `created` | Creation time |
| `workspace` | Workspace id, set by the host |
| `data` | The object you stored |

`update` replaces `data`. It does not merge. `update` and `delete` succeed only for a row in this workspace whose author is the current member, and only when `_id` is a user-created id. A member cannot edit someone else's row.

Rows are visible to workspace members who can use the plugin. Personal job output is the exception: those rows use a private author and are not listed as ordinary member posts. Shared job output is visible in the workspace. See [Network and jobs](network-and-jobs.md).

`insert` returns the new id as a string. Pass that string to `update` and `delete`.

## Versions and compatibility

New versions must still read old rows. Adding an index is safe. Renaming a field, changing a string into a number, or removing a collection will leave existing data behind. Plan that change before you publish, because rollback restores the previous package and leaves the data in place.

Uninstall can keep plugin data or erase it, at the admin's choice. Deleting a workspace deletes its plugin data. Export anything the workspace must keep before either of those.
