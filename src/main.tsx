import { mount } from "@backticknotes/plugin-sdk"
import { createRoot } from "react-dom/client"
import { Card } from "@backticknotes/plugin-sdk/ui"
import "@backticknotes/plugin-sdk/ui.css"

const Hello = () => (
  <div style={{ padding: 16 }}>
    <Card style={{ display: "grid", gap: 8 }}>
      <h2>Hello</h2>
      <p>
        This view runs directly in Backtick. Change the manifest id, then follow
        the docs to add commands, storage, or a note editor.
      </p>
    </Card>
  </div>
)

mount((element) => {
  const root = createRoot(element)
  root.render(<Hello />)
  return root
})
