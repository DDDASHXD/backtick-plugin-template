# Network and jobs

Use app.http.request for configured actions. For scheduled jobs declare jobs and supply a function expression in background.js accepting {id,event,response}. Return up to 25 collection records. Node runs this code with full host privileges. Make repeated deliveries safe.

See the [API 3 guide](README.md) for entry points, examples and recovery.
