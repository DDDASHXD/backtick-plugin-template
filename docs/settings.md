# Settings

Settings are named scalar fields stored by the host. They are not a general database. Use [Storage](storage.md) for records and an approved action for secrets. See [Network and jobs](network-and-jobs.md).

Declare at most one group per scope. The scopes are `personal`, `workspace`, and `instance`.

```json
"settings": [
  {
    "scope": "personal",
    "fields": [
      { "name": "nickname", "label": "Display nickname", "type": "text", "maxLength": 40 }
    ]
  },
  {
    "scope": "workspace",
    "fields": [
      { "name": "welcome", "label": "Welcome message", "type": "text", "maxLength": 200 }
    ]
  }
]
```

## Fields

| Property | Rule |
| --- | --- |
| `name` | Lowercase key, unique inside the group. |
| `label` | 1–80 characters. Shown on the generated form. |
| `type` | `text`, `number`, or `boolean`. |
| `maxLength` | Optional, for text only. An integer from 1 to 4096. The default cap is 4096. |

A group needs 1–32 fields. `custom` defaults to false. With the default, Backtick draws the form and writes the values. You still read them from the view:

```tsx
const personal = await app.settings.read<{ nickname?: string }>("personal")
const workspace = await app.settings.read<{ welcome?: string }>("workspace")
```

`read` returns only keys that were saved and that the current manifest still declares. A missing group throws `Settings unavailable`.

## Who can write

| Scope | Who can save | Who can read from a workspace view |
| --- | --- | --- |
| `personal` | The signed-in member | That same member |
| `workspace` | A workspace owner or admin | Members of that workspace |
| `instance` | An instance admin, from Admin settings | A workspace view, after the admin has saved it |

`app.settings.save(data)` writes the scope of the frame that is open. In a normal view that scope is absent, so save targets `personal`. Pass an explicit scope to `read` when you need workspace or instance values. Do not send fields the group does not declare. Extra keys are rejected.

Text must be a string within `maxLength`. Numbers and booleans must match the field type.

## Custom settings UI

Set `"custom": true` on one group when the generated form is not enough. The packer then bundles `src/settings.tsx` as `settings.js` and `settings.css`. The host opens that bundle in a settings frame for that scope.

```tsx
import { createRoot } from "react-dom/client"
import { useEffect, useState } from "react"
import { app } from "@backticknotes/plugin-sdk"
import { Button, Input } from "@backticknotes/plugin-sdk/ui"
import "@backticknotes/plugin-sdk/ui.css"

const Nickname = () => {
  const [nickname, setNickname] = useState("")
  const [status, setStatus] = useState("")
  useEffect(() => {
    app.settings
      .read<{ nickname?: string }>()
      .then((data) => setNickname(String(data.nickname ?? "")))
      .catch((reason: Error) => setStatus(reason.message))
  }, [])
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        app.settings
          .save({ nickname: nickname.trim().slice(0, 40) })
          .then(() => setStatus("Saved"))
          .catch((reason: Error) => setStatus(reason.message))
      }}
      style={{ display: "grid", gap: 12, padding: 16 }}
    >
      <label style={{ display: "grid", gap: 6 }}>
        Display nickname
        <Input
          value={nickname}
          maxLength={40}
          onChange={(event) => setNickname(event.target.value)}
        />
      </label>
      <Button type="submit">Save</Button>
      {status ? <p>{status}</p> : null}
    </form>
  )
}

createRoot(document.getElementById("root")!).render(<Nickname />)
```

Inside that frame, `app.settings.scope` is the scope the host opened. `read()` and `save()` use it. Editor, storage, files, notes, and HTTP calls throw `Unavailable in settings`.

Enabled plugins get a row under Plugin settings. The custom screen is about 16rem tall in the host layout, so keep the form short.

## Themes are not settings

A theme plugin uses the `theme` manifest field and the workspace preference switch. That switch is separate from these fields. See [Themes, commands, and syntax](themes-commands-syntax.md).
