import { createRoot } from "react-dom/client"
import { Card } from "@backticknotes/plugin-sdk/ui"
import "@backticknotes/plugin-sdk/ui.css"

const Hello = () => (
  <div style={{ padding: 16 }}>
    <Card style={{ display: "grid", gap: 8 }}>
      <h2>Hello</h2>
      <p>
        This view runs in a sandboxed frame. Change the manifest id, then
        follow the docs to add permissions, storage, or a note editor.
      </p>
    </Card>
  </div>
)

createRoot(document.getElementById("root")!).render(<Hello />)
