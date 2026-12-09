# AgenticAI QA — Datamatics assessment release candidate
**Prepared by Ashok Kumar Manohar | 8 December 2026**

This release candidate implements the 8 December feedback using the original UAT v1.1 and Multi-Agent v4.0 packages. Source-to-test functionality and the existing human approval gate are preserved. The final Copilot JSON hotfix is integrated in Multi-Agent v4.1. No new customer business tests have been fabricated.

## Start here
1. Extract this whole ZIP to `C:\QA\Datamatics-RC` (use a new folder; do not overwrite the earlier working release).
2. Open `docs/Datamatics_Setup_and_Operating_Guide.pdf` for the end-to-end workflow.
3. Install the prerequisites on an authorised Windows workstation; follow the package launch instructions.
4. Follow `docs/Acceptance_and_Demo.md`, completing the remaining live checks before submission.
5. Present `docs/Datamatics_Assessment_Finalisation.pptx`; the speaker notes and demo sequence provide a structured narrative.

## Packages
- `AgenticAI-QA/`: UAT console v1.2 — Test Plan, suite dropdown, mapped test data, business dashboard, result-summary export.
- `AgenticAI-QA-Multi-Agent/`: Multi-Agent console v4.1 — discovery Test Plan, bounded discovery suites and scoped inputs, separate Test Result Dashboard, imported UAT summary display, corrected Copilot SDK adapter.
- `docs/Historical_Complete_User_Guide_05Dec.md`: original detailed technical background, not the current click-by-click UI or patch instruction. The release guide supersedes it where labels and hotfix steps differ.
- `validation/`: current automated logs and browser-validation blocker; historical package verification files are not current acceptance results.

## Validation status
37/37 automated checks passed in this Linux environment (9 UAT + 26 multi-agent + 2 original offline); original bundled approval verified for eight scenarios. Playwright 1.60.0 was recovered from the previous supplied archive for these checks; no node_modules are shipped. These checks include mocks, HTTP contract checks and pure validation logic. Live browser UI was blocked by administrator policy; no Windows GUI execution, full UAT business test rerun, live Copilot call, fresh Neo4j ingestion or customer acceptance has been performed for this revision. Keep the release candidate label until those are completed.

The original launchers are unchanged, unsigned and not recompiled; their runtime is the updated source. No repository commit was made. The UAT-to-multi-agent dashboard bridge uses a validated local JSON import/export; it is not a shared database or automatic synchronization. Imported results are user-provided, session-local and not independently verified. The discovery skeleton does not generate or execute new customer business tests automatically.
