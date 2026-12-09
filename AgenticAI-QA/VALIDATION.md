# Verification report — UAT Console v1.1

The following results are from the build environment, not from a Windows machine.

| Check | Result | Evidence |
|---|---|---|
| Source inventory and graph approval | PASS | Existing approval valid for 8 scenarios; original graph/source hashes retained |
| Suite catalog, data validation, intent planning, approval gate, mocked LLM output validation, HTTP console/session handling | PASS | 6/6 automated tests in `verification/console-tests.log` |
| Original graph validation and real local API/SQLite transaction checks | PASS | 2/2 automated tests in `verification/offline-tests.log` |
| TypeScript type check | PASS | `tsc --noEmit -p output/tsconfig.json`, exit 0 |
| Windows launcher compilation | PASS | PE32+ Windows GUI x86-64 executable; cross-compiled using Go |
| Browser execution against 8 existing generated scenarios | BLOCKED | 8 attempted; 0 passed, 8 failed at loopback navigation with `net::ERR_BLOCKED_BY_ADMINISTRATOR`; actual Playwright report provided separately |
| Windows EXE launch, graphical interaction, full UAT acceptance | NOT VERIFIED | Requires Windows machine and browser policy permitting loopback |
| Live local LLM planning | NOT VERIFIED | Provider response validated using mock; live Ollama required |

No browser assertions or SQL assertions within the eight generated UI tests could be credited as passing because browser navigation was blocked. The independent API/SQLite tests genuinely passed. The first browser attempt predates the final UI packaging and infrastructure-blocker status classification, and is retained as historical build evidence only. Before submitting the solution as fully verified, execute the Windows acceptance checklist in `UAT_USER_GUIDE.md` and retain actual reports.
