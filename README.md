# Prime Wallet Bank USA 🇺🇸

A comprehensive, production-ready digital banking platform with separate User and Admin portals. Built with modern tech stack: React, Node.js, Express, PostgreSQL, Stripe, Twilio, and SendGrid.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Deployment](#deployment)
- [Security & Compliance](#security--compliance)

---

## 🎯 Overview

**Prime Wallet Bank USA** is a fully-branded, production-ready digital banking platform serving users globally with:

- **User Portal** (`https://primewalletbank.com/app`) — Customer onboarding, transactions, dashboard
- **Admin Portal** (`https://primewalletbank.com/admin`) — Verification management, balance control, system administration
- **4-Digit PIN System** — Secure transaction authentication
- **Stripe Integration** — Real-time card payment processing
- **Twilio + SendGrid** — Real-time SMS & Email alerts for every transaction
- **Global Access** — All countries, all banks supported
- **Banking-Grade Security** — PCI-DSS compliance, encrypted storage, role-based access control

---

## ✨ Features

### 👤 User Portal Features
- ✅ User registration & authentication (email/password with 2FA ready)
- ✅ Government ID verification (upload front + back)
- ✅ Payment card verification (upload card front + back + full details)
- ✅ 4-digit PIN creation & management
- ✅ Prime Wallet Bank ATM Card purchase (via Stripe)
- ✅ Dashboard with real-time balance, card status, transaction history
- ✅ Global money transfer (send/receive)
- ✅ Internal transfers between Prime Wallet users
- ✅ **Every transaction requires 4-digit PIN confirmation**
- ✅ Real-time SMS + Email alerts (Twilio + SendGrid)
- ✅ Transaction history with search, filter, export
- ✅ Profile management & security settings
- ✅ Document re-upload if verification rejected

### 🔐 Admin Portal Features
- ✅ Secure admin login (separate credentials + 2FA + IP restriction)
- ✅ Verification Review Center:
  - View pending ID photos, card photos, PIN requests, card purchase requests
  - Approve/Reject with detailed reasons
  - Filter by user, country, status, date
  - Bulk actions
- ✅ Admin-Only Balance Control:
  - **ONLY Admin can credit/debit user balances**
  - Users cannot self-fund
  - Every balance change → instant SMS + Email to user
  - Full audit trail (Admin ID, timestamp, amount, reason, IP)
  - Bulk funding operations
- ✅ Transaction Monitoring:
  - View all transactions across platform
  - Filter, search, export
- ✅ Card Management:
  - Issue, freeze, unfreeze, block, replace cards
  - View card details, transaction history
- ✅ System Settings:
  - Configure fees, transaction limits, supported countries
  - Manage admin roles & permissions
- ✅ Full Audit Logs:
  - Every action logged (admin ID, timestamp, IP, details)
  - Compliance-ready exports
- ✅ Analytics & Reports:
  - User metrics, transaction volumes, geographic distribution
  - Custom report generation

---

## 🛠️ Technology Stack

### Frontend
- **React 18** — UI library
- **Next.js 14** — Full-stack React framework (for SSR, API routes, optimizations)
- **TypeScript** — Type-safe development
- **Tailwind CSS** — Utility-first styling
- **React Query** — Data fetching & caching
- **Zustand** — State management
- **Stripe.js** — Client-side payment integration
- **react-hook-form** — Form validation
- **Axios** — HTTP client

### Backend
- **Node.js 18+** — Runtime
- **Express.js** — Web framework
- **TypeScript** — Type-safe development
- **PostgreSQL** — Primary database (role-based access, encrypted storage)
- **Prisma ORM** — Database abstraction layer
- **JWT** — Authentication & authorization
- **bcrypt** — Password hashing
- **Stripe API** — Payment processing
- **Twilio SDK** — SMS notifications
- **SendGrid SDK** — Email notifications
- **node-cron** — Scheduled tasks
- **Winston** — Logging

### Infrastructure
- **Docker** — Containerization
- **AWS / Vercel / Azure** — Deployment options
- **GitHub Actions** — CI/CD pipeline
- **Nginx** — Reverse proxy (optional)

---

## 📁 Project Structure

```
prime-wallet-bank-usa/
├── frontend/                      # React User & Admin Portals
│   ├── apps/
│   │   ├── user-portal/          # User Portal (app.primewalletbank.com)
│   │   │   ├── src/
│   │   │   │   ├── pages/
│   │   │   │   ├── components/
│   │   │   │   ├── utils/
│   │   │   │   └── styles/
│   │   │   ├── public/
│   │   │   └── package.json
│   │   └── admin-portal/         # Admin Portal (admin.primewalletbank.com)
│   │       ├── src/
│   │       │   ├── pages/
│   │       │   ├── components/
│   │       │   ├── utils/
│   │       │   └── styles/
│   │       ├── public/
│   │       └── package.json
│   ├── shared/                    # Shared components, types, utilities
│   │   ├── components/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   └── tsconfig.json
│
├── backend/                       # Node.js + Express API
│   ├── src/
│   │   ├── routes/               # Express routes (User, Admin, Public)
│   │   ├── controllers/          # Route handlers
│   │   ├── services/             # Business logic (Auth, Payment, Verification, etc.)
│   │   ├── models/               # Database models (Prisma schemas)
│   │   ├── middleware/           # Auth, validation, error handling
│   │   ├── utils/                # Helpers (encryption, hashing, JWT, etc.)
│   │   ├── config/               # Environment & app config
│   │   ├── jobs/                 # Scheduled tasks
│   │   └── index.ts              # Express app entry point
│   ├── prisma/
│   │   ├── schema.prisma         # Database schema
│   │   └── migrations/           # Database migrations
│   ├── .env.example              # Environment template
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── package.json
│   └── tsconfig.json
│
├── docs/                          # Documentation
│   ├── API_DOCUMENTATION.md
│   ├── SETUP_GUIDE.md
│   ├── SECURITY.md
│   └── DEPLOYMENT.md
│
├── .github/
│   └── workflows/                # CI/CD pipelines
│       ├── test.yml
│       ├── deploy-user.yml
│       └── deploy-admin.yml
│
├── docker-compose.yml            # Local development setup
├── .env.example                  # Environment template
└── README.md
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+ and npm/yarn
- PostgreSQL 14+
- Docker (optional, for containerized development)
- GitHub account
- Stripe account (for payment processing)
- Twilio account (for SMS)
- SendGrid account (for Email)

### 1. Clone Repository
```bash
git clone https://github.com/morganjohnpaul1212-gif/prime-wallet-bank-usa.git
cd prime-wallet-bank-usa
```

### 2. Setup Backend
```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev
```

### 3. Setup Frontend (User Portal)
```bash
cd frontend/apps/user-portal
npm install
npm run dev
```

### 4. Setup Frontend (Admin Portal)
```bash
cd frontend/apps/admin-portal
npm install
npm run dev
```

### 5. Access Portals
- **User Portal:** http://localhost:3000
- **Admin Portal:** http://localhost:3001
- **Backend API:** http://localhost:4000

---

## 🔐 Environment Variables

### Backend (.env)
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/prime_wallet_db

# JWT & Security
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRY=24h
ADMIN_JWT_SECRET=your_admin_jwt_secret_here

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Twilio
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890

# SendGrid
SENDGRID_API_KEY=your_sendgrid_key
SENDGRID_FROM_EMAIL=noreply@primewalletbank.com

# Environment
NODE_ENV=development
PORT=4000

# Frontend URLs
USER_PORTAL_URL=http://localhost:3000
ADMIN_PORTAL_URL=http://localhost:3001

# AWS (Optional)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
```

### Frontend (.env.local)
```env
# User Portal
REACT_APP_API_URL=http://localhost:4000
REACT_APP_STRIPE_KEY=pk_test_your_stripe_key

# Admin Portal
REACT_APP_API_URL=http://localhost:4000
REACT_APP_STRIPE_KEY=pk_test_your_stripe_key
```

---

## 📖 API Documentation

### Authentication
- `POST /api/auth/register` — User registration
- `POST /api/auth/login` — User login
- `POST /api/auth/admin-login` — Admin login
- `POST /api/auth/refresh-token` — Refresh JWT
- `POST /api/auth/logout` — User logout

### User Verification
- `POST /api/user/upload-id` — Upload government ID
- `POST /api/user/upload-card` — Upload payment card
- `POST /api/user/verify-card` — Verify card details
- `POST /api/user/request-pin` — Request 4-digit PIN
- `GET /api/user/verification-status` — Check verification status

### Transactions
- `POST /api/transactions/send` — Send money (requires PIN)
- `POST /api/transactions/receive` — Receive money
- `GET /api/transactions/history` — Transaction history
- `POST /api/transactions/verify-pin` — PIN verification

### Prime Card
- `POST /api/card/purchase` — Purchase Prime ATM Card
- `GET /api/card/details` — Get card details
- `POST /api/card/freeze` — Freeze card
- `POST /api/card/unfreeze` — Unfreeze card

### Admin Only
- `GET /api/admin/verifications/pending` — Pending verification requests
- `POST /api/admin/verifications/approve` — Approve verification
- `POST /api/admin/verifications/reject` — Reject verification
- `POST /api/admin/balance/credit` — Credit user balance
- `POST /api/admin/balance/debit` — Debit user balance
- `GET /api/admin/transactions` — View all transactions
- `GET /api/admin/audit-logs` — View audit logs
- `GET /api/admin/analytics` — System analytics

See [API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) for complete reference.

---

## 🌍 Deployment

### Option 1: Vercel + AWS RDS
```bash
# Deploy Frontend
vercel deploy --prod

# Deploy Backend
# Use AWS Elastic Beanstalk or EC2 with Docker
```

### Option 2: AWS (Elastic Beanstalk + RDS + S3)
```bash
# Configure AWS CLI
aws configure

# Deploy with Docker
docker build -t prime-wallet-bank .
docker tag prime-wallet-bank:latest YOUR_AWS_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/prime-wallet-bank:latest
```

### Option 3: Azure (App Service + PostgreSQL)
```bash
# Configure Azure CLI
az login

# Deploy
az webapp up --name prime-wallet-bank --resource-group myResourceGroup
```

See [DEPLOYMENT.md](./docs/DEPLOYMENT.md) for detailed instructions.

---

## 🔒 Security & Compliance

### Data Protection
- ✅ All uploaded images encrypted at rest (AWS S3 with encryption)
- ✅ 4-digit PIN hashed with bcrypt (never stored in plaintext)
- ✅ HTTPS/TLS for all communications
- ✅ Banking-grade encryption (AES-256)
- ✅ PCI-DSS compliance (Stripe handles card data, not stored locally)

### Authentication & Authorization
- ✅ JWT-based authentication (separate tokens for users & admins)
- ✅ Role-based access control (RBAC) — User ≠ Admin
- ✅ Session timeout (15 min for admin, 24h for user)
- ✅ Admin 2FA (TOTP) ready
- ✅ IP restriction option for admin portal

### Audit & Monitoring
- ✅ Full audit trail for every action (admin ID, timestamp, IP, details)
- ✅ Dual alerts: SMS + Email for every credit/debit
- ✅ Winston logging with daily rotation
- ✅ Compliance-ready export formats (GDPR, HIPAA)

### API Security
- ✅ Rate limiting (prevent brute force)
- ✅ CORS configured for separate portals
- ✅ Input validation & sanitization
- ✅ SQL injection prevention (Prisma ORM)
- ✅ XSS protection (React)
- ✅ CSRF tokens for state-changing operations

See [SECURITY.md](./docs/SECURITY.md) for detailed security guidelines.

---

## 📞 Support

For issues, questions, or feature requests:
- Open an issue on GitHub
- Email: support@primewalletbank.com

---

## 📄 License

MIT License — See LICENSE file for details.

---

## 🚀 Ready to Launch?

**This is a production-ready platform.** Follow the setup guide, configure your environment variables, and deploy!

**Quick Start:**
```bash
git clone https://github.com/morganjohnpaul1212-gif/prime-wallet-bank-usa.git
cd prime-wallet-bank-usa
npm install && npm run dev
```

**Live Portals:**
- User Portal: https://primewalletbank.com/app
- Admin Portal: https://primewalletbank.com/admin

---

Built with ❤️ for global digital banking. **Prime Wallet Bank USA** 🇺🇸