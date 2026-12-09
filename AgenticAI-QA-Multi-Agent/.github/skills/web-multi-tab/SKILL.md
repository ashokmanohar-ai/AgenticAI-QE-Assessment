---
name: web-multi-tab
description: Manage multiple tabs and popups (wait for popup, switch by index, close, list all).
version: "1.0"
---

> **Skeleton applicability:** This inherited skill is reference guidance for future, explicitly approved IDE workflows. The supplied discovery runtime does not execute these instructions, external installers, legacy utility paths, write operations, test generation, or automatic healing. For discovery, `README.md` and `config/discovery-policy.json` take precedence; use the provided console/CLI only. Any interactive action or application-specific code needs a separately approved plan.


# web-multi-tab

## Input
- **action** ('waitForPopup' | 'switchTo' | 'close' | 'listAll', required)
- **index** (number, optional): Tab index for switchTo

## Output
- **pageCount** (number), **currentUrl** (string)

## Rules — MUST Follow
- **MUST** set up popup listener BEFORE clicking the link that opens a new tab
- **MUST** use `Promise.all` pattern to catch the popup event
- **MUST** close new tabs when done to avoid state leakage

## Code Patterns
```typescript
// Wait for new tab/popup opened by clicking a link
const [newPage] = await Promise.all([
  page.context().waitForEvent('page'),
  page.locator(loc.get('openInNewTab')).click(),
]);
await newPage.waitForLoadState('networkidle');
expect(newPage.url()).toContain('/external-report');
// Do work in new tab...
await newPage.close();

// OAuth popup flow
const [popup] = await Promise.all([
  page.context().waitForEvent('page'),
  page.locator(loc.get('googleSignIn')).click(),
]);
await popup.waitForLoadState();
await popup.locator('#email').fill(process.env.GOOGLE_EMAIL!);
// ... complete OAuth in popup, it closes automatically

// List all open pages
const pages = page.context().pages();
console.log(`${pages.length} tabs open`);
```

## Known Patterns
- **OAuth/SSO popups:** Open in new window, close after auth completes
- **Print preview:** Opens in new tab — verify content, then close
- **External links:** `target="_blank"` opens new tab — verify URL and content

