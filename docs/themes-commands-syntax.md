# Themes, commands, and syntax

These three features are declarative. They do not need `src/main.tsx` unless you also set `view`.

## Theme

A theme package supplies six-digit hex colors. Members opt in with **Use theme** on that plugin. Only one theme is active for a member in a workspace. Choosing one clears the others.

```json
{
  "apiVersion": 2,
  "id": "acme.nord",
  "name": "Nord",
  "version": "1.0.0",
  "author": "Ada",
  "description": "A dark blue workspace and editor palette.",
  "license": "MIT",
  "theme": {
    "background": "#2e3440",
    "foreground": "#eceff4",
    "primary": "#88c0d0",
    "sidebar": "#242933",
    "border": "#4c566a",
    "card": "#3b4252",
    "muted": "#434c5e",
    "popover": "#3b4252",
    "editor": "#272d38",
    "text": "#e5e9f0"
  }
}
```

Every color is optional. `#RGB` and `#RRGGBBAA` are rejected. The host maps the values onto its CSS variables, including the editor background (`editor`) and editor text (`text`). It also derives a few companion variables, such as using `background` for the settings navigation strip when that color is set.

No theme permission exists. The package still has to be enabled and approved for the workspace before a member can select it. Set `presentation.icon` to `theme` if the package also has a view and you want the theme glyph.

## Commands

Commands insert literal text. The details and the shortcut binding are in [Editor and notes](editor-and-notes.md). They require `editor.write` even when the plugin has no view.

## Syntax

A syntax rule colors editor lines whose text starts with a prefix.

```json
"syntax": [
  { "prefix": "!todo", "color": "#dc7740" }
]
```

You can declare 10 rules. `prefix` is 1–80 characters. `color` is a six-digit hex color. The first matching rule wins. The host applies it to the whole line as a color and a heavier weight. It does not change the document. Rules from every active plugin in the workspace are combined. Public pages do not run this decoration.

Prefix matching is exact and case-sensitive at the start of the line. `!todo` does not color a line that merely contains that word later.
