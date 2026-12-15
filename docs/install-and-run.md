# Install and run

Installation is two approvals. An instance admin enables a package. A workspace owner or admin then approves that exact hash. Members see plugins that are already approved. They can set personal settings and turn on a personal job. They cannot enable a package for the instance or the workspace.

## Ways to install

In Admin settings → Plugin store:

| Source | What the host fetches |
| --- | --- |
| Upload | The zip from your computer |
| GitHub repository URL | `/releases/latest/download/plugin.zip` |
| HTTPS URL ending in `.zip` | That file |
| Community catalog | `plugins.json` on the catalog's default branch, then the release tagged `v<version>` |

No build script runs on the server. Review shows the publisher, source, permissions, actions, settings, version, and SHA-256. Catalog installs check the pinned hash and manifest again at review and at install.

The store starts disconnected. Connect the [community catalog](https://github.com/DDDASHXD/backtick-plugin-registry) or a public fork under Plugin store → Settings. `PLUGIN_REGISTRY` sets the default GitHub repository URL. Disconnect to stop catalog reads. `PLUGIN_OFFLINE=true` blocks the catalog even if someone had connected it. It does not block a zip you upload, a GitHub release you request, or an action that was already approved.

The plugin list in the app refreshes on focus and about every 20 seconds. Browsing the catalog and checking for updates are manual.

## Use the plugin

1. Enable the package in the admin store.
2. Approve the hash in Settings → Plugins, or with the Workspace plugins command.
3. Open a workspace view from Library or the command palette.
4. Open a note view from the note menu, or from the palette while a saved note is open.
5. Use Edit, Split, or Preview to leave a note view.

Editor commands appear in the palette and the formatting menu for a saved note. Theme plugins add **Use theme** on their settings row.

## Updates, rollback, and removal

An update installs in the disabled state. Approve the new hash in each workspace. Approve actions again. Turn jobs back on. The previous hash's approvals do not carry over.

Rollback puts the previous zip back and leaves it disabled. Stored settings, files, and collection rows stay as they are. A rollback cannot undo a data-format change.

Changing where a package came from means removing it and installing again. Decide whether to keep data before you do that.

Uninstall removes the grant, connections, queued jobs, and the package history on disk. You can keep preferences, files, and collection data, or purge them. Deleting a workspace cleans up its plugin data.

## When something goes wrong

`BACKTICK_SAFE_MODE=true` starts the app with community code disabled. Recreate the app container so the variable is actually in the environment. A shell variable on the host does not enter a Compose service that lists its own environment.

Then inspect plugin activity in Admin. Disable the package or turn the job off. An HTTP call that already left the server is not recalled.

`PLUGIN_RUNNER` must be the runner URL or jobs never start. The runner receives the function and `{ id, event, response }`. It does not receive the bearer token, the database, or the app environment.

Back up MongoDB, the plugins volume, the uploads volume, and the deployment secrets together, with writers stopped. Restore that matching set into an isolated environment and boot in safe mode before you enable packages again. `SESSION_SECRET` must match the backup or saved action tokens will not open.

Treat every plugin as third-party code. The sandbox limits CPU time, memory, and the messages a view can send. It does not promise the instance stays fast if a package is hostile, and it does not review the remote API you approved.
