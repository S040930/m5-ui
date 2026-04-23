# PROJECT.md

## Core Scope
M5 Core S3 screen simulator for desktop browsers, focused on real-time UI preview with a 320x240 canvas, touch simulation, media controls, and an embedded code editor.

## Master Index (Table of Contents)
- Simulator architecture and runtime entry points
  - Scope: core UI loop, rendering stack, component structure, and event model.
  - File: `README.md`
- Performance baseline audit (pre-optimization bottlenecks and measurement protocol)
  - Scope: identified hot paths, allocation pressure, and baseline benchmark procedure.
  - File: `docs/performance/audit-baseline.md`
- Performance optimization implementation details
  - Scope: loop refactor, batching fix, offscreen rendering, caching, and benchmark API additions.
  - File: `docs/performance/optimization-changes.md`
- Heap metric prompt specification (scoped memory contract)
  - Scope: strict heap definition, include/exclude guardrails, required output schema.
  - File: `docs/performance/heap-metric-prompt-spec.md`
- Performance verification and KPI status
  - Scope: before/after metric template, acceptance checks, and local validation workflow.
  - File: `docs/performance/verification-results.md`

## Key Environment Notes
- Runtime: modern desktop browser (Chrome/Safari/Edge), non-module script loading.
- Local run: static file open or local HTTP server (`./start.sh` or `python3 -m http.server 8000`).
- No build step or package manager dependencies are required.
