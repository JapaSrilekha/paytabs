# Banking System POC — PayTabs Assignment

This repository contains a small proof-of-concept banking system composed of two Spring Boot services and a React (Vite + TS) UI.

Services:
- system1-gateway (port 8081) — validates transaction request and routes to system2 if card starts with 4
- system2-corebank (port 8082) — core banking service, validates PIN (SHA-256), updates balance, records transactions in in-memory H2
- banking-ui (port 5173 by default) — React UI for Customer and Super Admin

Quick start (PowerShell, Windows):

1) Start system2 (core bank):
   cd backend/system2-corebank; mvn spring-boot:run

2) Start system1 (gateway):
   cd backend/system1-gateway; mvn spring-boot:run

3) Start frontend UI:
   cd frontend/banking-ui; npm install; npm run dev

Default seeded data (system2-corebank):
- Card: 4123456789012345, PIN: 1234, balance: 1000.00 (customer John Doe)
- Card: 5123456789012345, PIN: 0000, balance: 500.00

Example transactions (PowerShell / curl):

Top-up via gateway (system1 forwarding to system2):
```
curl -X POST http://localhost:8081/transaction -H "Content-Type: application/json" -d '{"cardNumber":"4123456789012345","pin":"1234","amount":100,"type":"topup"}'
```

Withdraw via gateway (system1 forwarding to system2):
```
curl -X POST http://localhost:8081/transaction -H "Content-Type: application/json" -d '{"cardNumber":"4123456789012345","pin":"1234","amount":50,"type":"withdraw"}'
```

Unsupported card range example:
```
curl -X POST http://localhost:8081/transaction -H "Content-Type: application/json" -d '{"cardNumber":"5123456789012345","pin":"0000","amount":10,"type":"topup"}'
```

API Endpoints (System2 corebank):
- POST /process — process transaction (returns success/failed with reason)
- GET /transactions — list all transactions (admin)
- GET /transactions/{cardNumber} — list transactions for card
- GET /card/{cardNumber} — card details (balance)

Notes:
- PINs are hashed using SHA-256 and never stored in plain text.
- The POC uses an in-memory H2 DB (data is lost when app stops).
