# DealRadar AI 2.0

Extract the ZIP to a new folder. On Windows with Node.js 24 installed, open DealRadar and double-click Start.cmd. Leave the window open. If the browser opens too early, refresh http://127.0.0.1:4174/ once the server starts. Stop with Ctrl+C. Version 1.2 can stay on port 4173.

For offline review, you can also open public/index.html directly. No package installation is needed. Start with Research, inspect the source excerpts, compare restaurants, then edit a proposal. The Toronto map is schematic. New entries are not geocoded. Unknowns require verification. The calculator estimates gross revenue under your assumptions. Export your work before refreshing or closing the tab. Session data is held in memory.

## Optional server features

In PowerShell inside DealRadar, run node server.mjs instead of Start.cmd for custom settings. Open http://127.0.0.1:4174/ manually. Keep credentials in the server environment only. Live mode requires both PRODUCK_API_KEY and DEALRADAR_LIVE set to YES for the latter. Provider calls can cost credits. The six-attempt limit resets per server process and is not a spending cap. Start.cmd disables live scans.

Drafts use templates by default. For optional local drafting set DEALRADAR_MODEL to an installed local Ollama model name before starting the server. This requires Ollama running locally on port 11434. Review generated text against the source before use.

## Checks

Run node test.mjs and node review-test.mjs separately from DealRadar. Historical measurements are in benchmark.json. See submission.md for scope and limitations.

## Toronto benchmark

See [the demo](DealRadar-Final.mp4) and [the submission summary](submission.md). Run `node verify.mjs` to check the exported 2.0 trace offline. The dashboard's 58.32% figure refers to the older 1.1 example.

| Version | Discovery | Replay | Requests | Candidates per run |
|---|---:|---:|---:|---:|
| 2.0 | 7.575 s | 7.572 s | 4 → 2 | 3 |
| 1.1 | 11.468 s | 4.780 s | 4 → 2 | 3 |

Each row represents a single pair of runs. Request counts include discovery. Both routes execute again on replay. No billing savings are inferred.
