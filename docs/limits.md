# Limits

These are the checks the host and packer enforce. A rejected call throws an error the view can catch. A hostile package should fail closed rather than receive a broader API.

## Package

| Limit | Value |
| --- | --- |
| API version | `2` only |
| Zip size | 2 MiB |
| Expanded size | 2 MiB |
| Root names | `manifest.json`, `main.js`, `main.css`, `settings.js`, `settings.css`, `background.js`, `README.md`, `LICENSE` |
| Description | 500 characters |
| Labels (`name`, `author`, `view`, field labels) | 80 characters |
| Commands | 20, each insert at most 2,048 characters |
| Syntax rules | 10 |
| Settings groups | 3, one per scope, 32 fields each |
| Actions | 24 |
| Collections | 12, with 5 indexes each |
| Extensions | 10 |

## View

| Limit | Value |
| --- | --- |
| Startup | 20 seconds to become ready |
| SDK call timeout | 15 seconds |
| Call rate | 30 per second, then the frame stops |
| Editor changes in one edit | 1,000 |
| Frame network | None. Use `app.http` |
| Frame privileges | Scripts only. No parent DOM access |

Theme variables are copied in. Remote URLs in plugin CSS or markup do not load.

## Data

| Limit | Value |
| --- | --- |
| Record `data` | 16,000 characters serialized |
| One string field | 8,000 characters |
| `find` | 100 newest exact matches |
| Notes scanned for `app.notes()` | 2,000 |
| File content | 1,400,000 base64 characters |
| Files listed | 25 |
| Filename | 120 characters |

Field values are strings, numbers, or booleans. Keys start with a lowercase letter and then use lowercase letters, digits, or hyphens, up to 41 characters total.

## HTTP

| Limit | Value |
| --- | --- |
| Action URL | 512 characters in the manifest |
| Request URL after substitution | 1,024 characters |
| JSON body | 64,000 characters, and not on `GET` |
| Response | 256,000 bytes, JSON or empty |
| Address | Public HTTPS, or the single `PLUGIN_ALLOWED_ENDPOINT` |
| Redirects on an action | Not followed |
| Token | Stored encrypted. Refused unless the URL is `https`. Must not appear in the response |

## Jobs

| Limit | Value |
| --- | --- |
| Runtime | 300 ms, then the function is interrupted |
| Memory | 16,000,000 bytes |
| Stack | 256,000 bytes |
| Returned rows | 25 |
| Runner output | 64,000 characters of JSON |
| Attempts | 3 |
| Lease | 60 seconds |
| Timer | 1–10,080 minutes |
| Finished job retention | 24 hours |
| Code | One synchronous function expression. No host objects |

The runner is a separate container. It does not mount the database or the app secrets.

## What is not in API 2

There is no raw MongoDB query, no SQL, no arbitrary HTTP URL from the view, no plugin-supplied HTML in the parent page, and no migration hook. Note bodies are available only for the note that is open, and only through `app.editor.read()`. Listing notes returns ids, titles, and times.
