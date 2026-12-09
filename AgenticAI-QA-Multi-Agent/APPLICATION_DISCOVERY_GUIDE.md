> Release v4.1: the corrected Copilot provider is integrated. Use Configuration & Execution and Test Result Dashboard tabs; the latter shows actual discovery/agent history and optional imported UAT summaries, which are not independently verified. See the release guide for current acceptance status.

# v4.0 Senior Tester guide

## First verify the existing runtime
Run Setup-Multi-Agent.cmd, launch AgenticAI-QA-Multi-Agent.exe. Choose Rule-based → Explorer, enter https://books.toscrape.com/ as target. Select no authentication, depth 2, page attempts 10. Enter `Discover application pages and navigation links`. Prepare plan, tick exact-plan approval, execute. Check report and actual page count.

## Copilot verification
1. Sign in with approved Copilot CLI using `copilot login`.
2. Run Setup-Copilot.cmd. It attempts the pinned v2 preview SDK install and account/model check. This has not been live-tested in the build environment.
3. Launch or restart console. Select GitHub Copilot SDK → Check connection / load models. Select a returned model. Tick cloud consent only if authorised. Do not put private information in prompts.
4. Select Explorer. Use the above discovery instruction. Verify provider/model and mode in plan. Approve the target scope. Execute; observe browser, report and optional Copilot advisory.
5. Select Reviewer. Select the completed discovery run. Enter `Review discovery evidence`. Select an appropriate model. Prepare and approve. Compare deterministic verdict with advisory commentary.
6. Select Pipeline Orchestrator. Select the primary and optional Reviewer model, prepare and approve. Observe Setup → Explorer → Reviewer. Save both evidence reports. If any provider call fails, the console does not silently switch models.

## Acceptance checks
- [ ] Base setup and Windows GUI launch
- [ ] Real model list loaded with authorised account
- [ ] Successful SDK model classification (not merely rule-based mode)
- [ ] Scope approval required before browser launch
- [ ] Multiple actual pages visited
- [ ] Independent deterministic review and optional model advice
- [ ] Pipeline report records selected provider/model and outcomes
- [ ] No prewritten business tests or credentials

If no models are returned, check official CLI login, npm installation, entitlement, network and organisation policy. Use explicit rule-based fallback if authorised. For manual SSO use approved test credentials only in the browser and return to the approved origin. Do not share confidential evidence externally. A PARTIAL verdict is not proof of business failure; check unvisited links and recorded errors.
