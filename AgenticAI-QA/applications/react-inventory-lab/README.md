# Inventory Lab

Small local React + TypeScript application with a Node.js HTTP server and an embedded SQLite database. Requires Node.js 22.13+ (22.21.0 is suitable) and npm. No Docker, Neo4j, separate SQL server, Java or Python is needed to run the application itself.

## Run on Windows

Open this folder in VS Code and execute:

```powershell
npm install
npm start
```

Open http://127.0.0.1:3000 in a browser. Demo login: `demo` / `demo-password` (synthetic credentials only).

`npm start` type-checks and builds React, then serves the built application and API on the same local origin. Stop with Ctrl+C. To run the existing build again, use `npm run serve`. Set `APP_BASE_URL` and `DB_PATH` via `.env` if needed; copy `.env.example` first. Use a different port if 3000 is occupied.

SQLite is created automatically at `data/inventory.db` and persists across restarts. To restore seed data, stop the application and run `npm run reset`, then restart. This deletes demo orders and restores products, so use only with the synthetic database. The optional `DEMO_RESET_KEY` enables a local reset endpoint for authorised test harnesses; leave it unset unless needed.

This is a local synthetic application, not production authentication or a production inventory service. No requirements documents, automation scripts, or test cases are supplied in this repository. An external QA agent can inspect `src/`, `server/`, and `database/` and discover the UI at its local URL. Existing Smart Test Designer scripts that assume a different application protocol may need adaptation; this standalone app is not an automatic replacement for those scripts. Do not use real customer data.
