# Chandan Kirana Store POS

Personal POS and udhari ledger system for a single kirana store in India.  
Built for daily billing, customer management, and offline-first reliability.

## Project Purpose
- Replace paper khata with a modern, simple POS.
- Designed for **one store owner** (not SaaS, not multi-tenant).
- Fast billing, udhari ledger, and reliable offline usage.

## Tech Stack
- **Frontend:** React (CRA)
- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **Offline:** IndexedDB + localStorage (queue + cache)
- **Desktop:** Electron (Phase 1)

## Core Features
- Billing system (cash/udhari)
- Udhari ledger with debit/credit transactions
- Customer management
- Item management + smart suggestions
- Bill history + print (thermal style)
- Offline queue + sync
- Backup / restore (JSON + CSV)
- Customer code support (import + print)
- Barcode/USB scan support
- Daily ops dashboard + reports

## Repository Structure
```
backend/   → Express + PostgreSQL API
frontend/  → React UI
electron/  → Desktop wrapper
docs/      → Notes / documentation
```

## Local Development (Web)
### Backend
```
cd backend
npm install
node index.js
```

### Frontend
```
cd frontend
npm install
npm start
```

The frontend uses `proxy` → `http://localhost:5000`.

## Desktop App (Electron)
### Build frontend
```
cd D:\chandan-store-manager
npm run frontend:build
```

### Start Electron
```
npm run electron:start
```

### Dev mode (optional)
```
npm run frontend:start
npm run electron:dev
```

## Environment Variables
Create `backend/.env` (not committed):
```
DB_HOST=
DB_PORT=
DB_USER=
DB_PASSWORD=
DB_NAME=
```
If using SMS, add keys in `.env` (MSG91, etc).

## Data & Backups
- App saves locally for offline use.
- Export JSON/CSV from UI.
- Restore from JSON file in UI.

## Customer Import Format
CSV (with headers):
```
code,name,phone,address
```

JSON:
```
[
  {"code":"A001","name":"Ajay Patil","phone":"9890xxxxxx","address":"Main Road"}
]
```

## Security Notes
- `.env` is ignored by git.
- Use **private GitHub repo**.
- Store backups in a safe location.

## Roadmap (High Level)
1. Stability & offline-first
2. Desktop installer (.exe)
3. Better reports and workflows
4. Advanced automation (later)

---
**Owner:** Chandan Kirana Store (private internal use only)
