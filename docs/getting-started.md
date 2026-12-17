# Build and change the starter

Create a repository from this template and clone your copy. From its root, run `npm ci` and `npm test` with Node 22. The lockfile pins the SDK. No Backtick checkout is needed to compile.

## Trace one interaction

1. [src/main.tsx](../src/main.tsx) mounts a React root. Its effect sends a GET through `app.fetch`. It aborts pending requests on retry and unmount.
2. [src/server.ts](../src/server.ts) registers an authenticated handler. It returns JSON from the parsed manifest. Other methods get a 405.
3. The view displays the returned version. Change the message in the view, rebuild and [install](install-and-run.md) a higher version.
4. Run the command in [src/client.ts](../src/client.ts) from another page. It reads the current workspace at invocation and uses Backtick’s toast UI.

## Start smaller

For a standalone client, keep `client: true`, remove `server`, `view` and `presentation`, and delete the unused source files. Update the smoke test to match. For a service, keep just `server: true` and the metadata. For a view without a server, remove its fetch effect and server registration.

Run `npm run typecheck` for fast feedback and `npm run build` to recreate the ZIP. A source change has no effect on a previously installed archive.
