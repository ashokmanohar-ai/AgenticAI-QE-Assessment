---
name: api-request
description: Issue an HTTP request (GET/POST/PUT/PATCH/DELETE) via the Playwright request fixture and assert status; enforces the CRUD verification guardrail.
version: "1.0"
---

> **Skeleton applicability:** This inherited skill is reference guidance for future, explicitly approved IDE workflows. The supplied discovery runtime does not execute these instructions, external installers, legacy utility paths, write operations, test generation, or automatic healing. For discovery, `README.md` and `config/discovery-policy.json` take precedence; use the provided console/CLI only. Any interactive action or application-specific code needs a separately approved plan.


# api-request

## Input
- **method** ('GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', required)
- **url** (string, required): Endpoint (relative to API_BASE_URL or absolute)
- **headers** (object, optional), **body** (object, optional)

## Output
- **status** (number), **responseBody** (any), **headers** (object)

## Rules
- Use Playwright `request` fixture — NEVER `fetch` or `axios`
- `api` type: `{ request }` | `hybrid` type: `{ page, request }`
- Always assert status code

## Code Patterns
```typescript
const response = await request.get(`${process.env.API_BASE_URL}/users`);
expect(response.status()).toBe(200);

const response = await request.post(`${process.env.API_BASE_URL}/users`, {
  data: { name: 'John' },
  headers: { Authorization: `Bearer ${process.env.API_TOKEN}` },
});
expect(response.status()).toBe(201);
```

## CRUD Guardrail
Unless `## API Behavior: mock`: POST→GET must find resource, PUT→GET must show update, DELETE→GET must 404.

