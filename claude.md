# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **B2B2C Welfare Mall System** - a SaaS platform for companies to manage employee welfare benefits. The system enables multi-level administration (Super Admin → Company Admin → Department Admin → Employee) where companies can manage employees, departments, and points, while employees can purchase products from the welfare mall using their points.

### Tech Stack
- **Frontend**: React 19.2.0 + Vite 7.3.1
- **Backend**: Spring Boot (separate repository)
- **Database**: MariaDB
- **Cache**: Redis
- **Language**: JavaScript (JSX) → TypeScript migration recommended
- **Styling**: Tailwind CSS + clsx + react-icons

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Run ESLint
npm run lint

# Preview production build
npm run preview
```

## Architecture Principles

### Multi-Tenant RBAC System
The system implements Role-Based Access Control with four distinct roles:
1. **Super Admin** - Manages all companies in the system
2. **Company Admin** - Manages their company's departments, employees, and points
3. **Department Admin** - Manages department employees and points
4. **Employee** - Purchases products and views their points

### Domain Entities
- **Companies** - Tenant organizations
- **Departments** - Hierarchical organizational structure within companies (self-referencing)
- **Employees** - Users belonging to companies and departments
- **Point Transactions** - Credit/debit history for employee points
- **Products** - Welfare mall items (company-specific)
- **Orders** - Purchase transactions

### Core Workflows
1. **Company Onboarding**: Super Admin creates company → Company Admin manages organization
2. **Point Distribution**: Company/Dept Admin credits points to employees → Employees use points
3. **Product Purchase**: Employee browses products → Purchases with points → Order recorded

## Current State

This is a freshly initialized React + Vite project. The following are NOT yet implemented and will need to be added:

- Routing system (React Router recommended)
- Authentication/Authorization (JWT + Refresh Token)
- State management (Zustand/Redux Toolkit recommended)
- API integration layer (axios/fetch)
- UI component library (shadcn/ui, Ant Design, or MUI recommended)
- Testing infrastructure (Vitest + Testing Library)
- TypeScript migration for type safety
- Environment configuration (.env)

## Recommended Additional Setup

### Frontend Dependencies to Add
```bash
# Styling
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Routing
npm install react-router-dom

# State Management
npm install zustand  # or redux-toolkit

# HTTP Client
npm install axios

# Utility
npm install clsx tailwind-merge

# Forms & Validation
npm install react-hook-form zod

# Date Utilities
npm install dayjs

# Icons
npm install react-icons
```

### Tailwind CSS Config
```js
// tailwind.config.js
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### clsx Utility Function
```typescript
// src/utils/cn.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### Backend API Integration
- Base URL configuration via environment variables
- JWT token storage (localStorage/cookie)
- Axios interceptors for auth headers
- API error handling middleware

### Redis Cache Strategy
- Point balance caching (TTL: 5 minutes)
- Product list caching (TTL: 15 minutes)
- Session storage for refresh tokens

### MariaDB Considerations
- Multi-tenant row-level security via company_id
- Hierarchical department queries (recursive CTE)
- Point transaction atomicity (transactions)

## MVP Scope (In Scope for Initial Development)

- ✅ Company/Department/Employee CRUD
- ✅ Point management (credit, debit, history)
- ✅ Product CRUD
- ✅ Product list/detail pages
- ✅ Point-based payment
- ✅ Role-based permissions

## Out of MVP Scope

- ❌ Shipping system integration
- ❌ Payment gateway integration (points only)
- ❌ User registration/login (created by Super Admin)
- ❌ Notification system (email, SMS)
- ❌ Analytics dashboard
