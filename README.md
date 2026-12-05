# unload.services — Auth Service

PostgreSQL + Prisma + Express + TypeScript authentication & authorization microservice for **unload.services**, supporting three distinct login roles:

- **Customer** (`CUSTOMER`) — individual or business shippers booking transportation/unloading jobs
- **Driver** (`DRIVER`) — fleet drivers with license, vehicle, and admin verification workflows
- **Admin** (`ADMIN`) — platform administrators (`SUPER_ADMIN`, `OPERATIONS_ADMIN`, `FLEET_MANAGER`, `SUPPORT_ADMIN`)

## Architecture & Security Features

- **Role-Scoped Accounts (`@@unique([email, role])`)**: Keeps Customer, Driver, and Admin logins isolated across dedicated portals (`/auth/customer/login`, `/auth/driver/login`, `/auth/admin/login`) as well as a unified `/auth/login` endpoint accepting `role`.
- **JWT Access + Rotating Refresh Tokens**:
  - Short-lived signed access tokens (`JWT_ACCESS_EXPIRES_IN`, default `15m`)
  - Long-lived refresh tokens stored as SHA-256 hashes in `refresh_tokens` with `familyId` tracking
  - Automatic **refresh token reuse detection** that revokes the entire session family if an old token is replayed
- **Account Protection**: `bcryptjs` password hashing, brute-force lockout (`MAX_FAILED_LOGIN_ATTEMPTS` / `ACCOUNT_LOCK_MINUTES`), rate limiting, `helmet`, and `AuthAuditLog` persistence.
- **Driver Onboarding Gate**: Drivers register with license and vehicle metadata in `PENDING` verification status; `requireApprovedDriver` prevents unapproved drivers from going online until approved by an Admin.
- **Admin Governance**: Admins cannot self-register publicly — initial `SUPER_ADMIN` is created via `prisma/seed.ts`, and additional admins can only be created by a `SUPER_ADMIN`.

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   Copy `.env.example` to `.env` and update `DATABASE_URL` and JWT secrets.

3. **Generate Prisma client & apply PostgreSQL migrations**:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

4. **Seed initial Super Admin**:
   ```bash
   npm run prisma:seed
   ```

5. **Run the service**:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start development server with `tsx watch`
- `npm run build` — Compile TypeScript to `dist/`
- `npm start` — Run compiled production build
- `npm run typecheck` — Type-check without emitting
- `npm test` — Run Vitest + Supertest suite

## API Endpoints (`/api/v1`)

### Health
- `GET /api/v1/health` — Service & PostgreSQL connection check

### Auth (`/api/v1/auth`)
- `POST /customer/register` — Register a Customer account
- `POST /customer/login` — Customer login
- `POST /driver/register` — Register a Driver account (starts `PENDING` verification)
- `POST /driver/login` — Driver login
- `POST /admin/login` — Admin login
- `POST /login` — Unified login (`role: CUSTOMER | DRIVER | ADMIN`)
- `POST /refresh` — Rotate refresh token & issue new access token
- `POST /logout` — Revoke current refresh token *(auth)*
- `POST /logout-all` — Revoke all active refresh tokens for current user *(auth)*
- `GET /me` — Current authenticated user & role profile *(auth)*
- `POST /change-password` — Update password & revoke active sessions *(auth)*
- `POST /forgot-password` — Generate password reset token
- `POST /reset-password` — Complete password reset

### Customer (`/api/v1/customers` — `CUSTOMER` role)
- `GET /profile` — Get customer profile
- `PATCH /profile` — Update customer profile

### Driver (`/api/v1/drivers` — `DRIVER` role)
- `GET /profile` — Get driver profile & verification status
- `PATCH /profile` — Update driver/vehicle details (triggers re-review if license/vehicle changes)
- `PATCH /availability` — Toggle online availability *(requires `APPROVED` verification)*

### Admin (`/api/v1/admin` — `ADMIN` role)
- `GET /profile` — Get admin profile
- `POST /admins` — Create a new admin *(requires `SUPER_ADMIN`)*
- `GET /users` — List/filter users (`role`, `status`, `search`, `page`, `limit`)
- `PATCH /users/:userId/status` — Activate, suspend, or deactivate an account
- `GET /drivers/pending` — List drivers awaiting verification
- `PATCH /drivers/:userId/verification` — Approve, reject, or mark driver under review
- `GET /audit-logs` — Query authentication audit logs
