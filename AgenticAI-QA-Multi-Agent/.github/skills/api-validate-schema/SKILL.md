---
name: api-validate-schema
description: Validate an API response body against expected field names and types; returns validity and a list of errors.
version: "1.0"
---

> **Skeleton applicability:** This inherited skill is reference guidance for future, explicitly approved IDE workflows. The supplied discovery runtime does not execute these instructions, external installers, legacy utility paths, write operations, test generation, or automatic healing. For discovery, `README.md` and `config/discovery-policy.json` take precedence; use the provided console/CLI only. Any interactive action or application-specific code needs a separately approved plan.


# api-validate-schema

## Input
- **response** (APIResponse, required): Playwright API response object
- **schema** (object, optional): Expected field names and types

## Output
- **valid** (boolean), **errors** (string[])

## Rules — MUST Follow
- **MUST** parse response body before validation
- **MUST** check both field existence AND field types
- **MUST** report specific missing/mistyped fields — NOT just "validation failed"

## Code Patterns
```typescript
// Validate response has expected fields
const body = await response.json();
expect(body).toHaveProperty('id');
expect(body).toHaveProperty('name');
expect(typeof body.id).toBe('number');
expect(typeof body.name).toBe('string');

// Validate array response
const body = await response.json();
expect(Array.isArray(body.data)).toBe(true);
expect(body.data.length).toBeGreaterThan(0);
expect(body.data[0]).toHaveProperty('id');
expect(body.data[0]).toHaveProperty('email');
```

