# DealRadar 2.1.1 | Direct Produck MCP

DealRadar helps reviewers distinguish a documented restaurant service constraint from an unanswered question. It uses Produck to discover and execute Exa search and Firecrawl page extraction. Review the evidence before drafting a proposal.

## Live MCP evidence

The [Toronto trace](evidence/toronto-mcp-pair.json) shows a cold start followed by replay in the same session. The client used Streamable HTTP at https://agentic.tryproduck.com/mcp.

| Measure | Cold start | Replay |
|---|---:|---:|
| Elapsed | 9.763 s | 5.190 s |
| Initialization and tool listing | 0.793 s | 0 s |
| Route discovery | 3.334 s | 0 s |
| Two execute calls | 5.603 s | 5.128 s |
| Candidate count | 3 | 3 |

Elapsed time fell by 4.573 s (46.84%) in this pair. DealRadar reused both route IDs and called Exa and Firecrawl again. All six tool calls returned HTTP 200. Setup and discovery account for 4.127 s of the difference. Execution time and other overhead also varied. Candidate identities and billing are absent from these traces.

Run `node verify.mjs` offline to check replay against the [original scan](evidence/toronto-mcp.json). The video and historical comparisons below cover the earlier REST implementation.

## Start MCP mode with Node.js 24

1. Run **Check-MCP.cmd** on Windows or **node inspect-mcp.mjs** with PRODUCK_API_KEY in your environment. This sends initialize, initialized and tools/list only. No search or execute calls. Enter the key only at the masked local prompt. The checker prints tool descriptions on format failure. A PASS only confirms input recognition.
2. Stop if an input format is unrecognized. Recognition is a compatibility estimate. Check the host's examples before using live mode. Code-only tools require a documented JSON encoding or supported helper syntax. Arbitrary server code is never run locally.
3. When ready, **Start-MCP.cmd** runs a separate process at http://127.0.0.1:4176/. Alternatively set DEALRADAR_TRANSPORT=MCP, DEALRADAR_LIVE=YES and PORT=4176 in a shell with the key, then run node server.mjs. The button should read Live scan · MCP. It indicates configuration only. Confirming a scan may cost credits.
4. Review Performance and export the session before refreshing. A full run should have search and execute for Exa and Firecrawl. Replay caches route IDs and still calls both providers. Authentication or schema failures never trigger a REST retry. A partial Exa result can survive extraction failure. Inspect warnings before reporting a full success.

Run **node mcp-test.mjs** offline. Default transport remains REST. No hooks or history imports are needed to run this app. Contest verification is separate.

## Original release instructions

Extract the ZIP to a new folder. On Windows with Node.js 24 installed, open DealRadar and double-click Start.cmd. Leave the window open. If the browser opens too early, refresh http://127.0.0.1:4174/ once the server starts. Stop with Ctrl+C. Version 1.2 can stay on port 4173.

For offline review, you can also open public/index.html directly. No package installation is needed. Start with Research, inspect the source excerpts, compare restaurants, then edit a proposal. The Toronto map is schematic. New entries are not geocoded. Unknowns require verification. The calculator estimates gross revenue under your assumptions. Export your work before refreshing or closing the tab. Session data is held in memory.

## Optional server features

In PowerShell inside DealRadar, run node server.mjs instead of Start.cmd for custom settings. Open http://127.0.0.1:4174/ manually. Keep credentials in the server environment only. Live mode requires PRODUCK_API_KEY and DEALRADAR_LIVE=YES. Provider calls can cost credits. The six-attempt limit resets per server process and is not a spending cap. Start.cmd disables live scans.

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
