# DealRadar AI | Evidence-led restaurant audits

DealRadar helps a service team decide what to ask a restaurant before proposing automation. It separates published constraints from unknowns and lets a reviewer compare evidence, model a revenue scenario and edit a proposal.

## [Watch the captioned demo](DealRadar-Final.mp4)

1. In Research, select Lee Restaurant. Review the published group enquiry instructions. Email handling alone does not demonstrate missed business.
2. Compare the published examples. Explain why an unknown service warrants verification.
3. Open Proposal, change an assumption and show the effect on estimated gross revenue. Review the draft before sharing.
4. Open Performance. Explain how reusing routes avoids discovery while still making fresh provider calls.

## Direct Produck MCP integration

DealRadar 2.1.1 asks Produck to discover Exa search, then executes it to find restaurant websites. It discovers Firecrawl scrape and executes it on the first candidate to collect additional evidence. In the [Toronto MCP run](evidence/toronto-mcp.json), all four tool requests returned HTTP 200. The scan returned three candidates in 9.763 seconds, including initialization. In the [same-session replay](evidence/toronto-mcp-pair.json), DealRadar reused both routes and fetched fresh results from both providers. Tool calls fell from four to two. Replay returned three candidates in 5.190 seconds, a 46.84% reduction in elapsed time for this pair. This includes skipped session setup and faster provider responses. The app keeps Exa results if extraction fails and never automatically retries a paid request over REST.

## Earlier REST comparison

In a Toronto trial, DealRadar used Produck to find Exa search and Firecrawl scrape routes. Replay reused the route identifiers and made fresh provider calls. Both runs returned three candidates. All six requests recorded HTTP 200.

Version 2.0 cut requests from four to two. Elapsed time barely changed, from 7.575 to 7.572 seconds. Replay avoided 3.136 seconds of discovery work, while provider latency increased from 4.322 to 7.540 seconds. Other overhead also varied. The strongest result is fewer requests. A separate 1.1 trial recorded 58.32% less elapsed time. Neither single pair predicts typical speed or cost.

The demo uses curated examples and recorded timings. The exported JSON documents application activity only. It does not establish organizer verification of a coding session. The map is approximate and revenue estimates are hypothetical.
