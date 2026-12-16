# Backtick extension template

Edit manifest.json and src/main.tsx. Choose your own ID, version, repository, author and license. See the [API 3 guide](docs/README.md).

Requires [Backtick API 3](https://github.com/DDDASHXD/Backtick/tree/codex/extension-architecture) and SDK 1. Older hosts cannot load this release.

**Install at your own risk.** Extensions have unrestricted browser and server access. An instance administrator must review the release, install plugin.zip and enable it under Admin settings → Plugin store.

In Settings → Plugins, enable the personal switch. Open the view under Library.

## Build

Run `npm install` and `npm run build` to produce `plugin.zip`. See the [SDK guide](https://github.com/DDDASHXD/backtick-plugin-sdk) for lifecycle and recovery details.
