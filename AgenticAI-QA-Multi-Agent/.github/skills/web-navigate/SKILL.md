---
name: web-navigate
description: Controlled navigation to an authorised application.
---
# Web navigation
Use the console or npm run discover -- <approved-url> --authorised. Initial navigation uses DOMContentLoaded plus configurable render wait, not networkidle. Automated traversal uses eligible same-origin links only. Record final redacted URL and HTTP status, never credentials, input values, or query strings. Manual login uses a dedicated browser before guarded automation. Stop if the target is inaccessible; never bypass TLS, proxy or browser restrictions.
