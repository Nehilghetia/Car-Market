# DriveAI - Premium AI-Powered Car Marketplace

DriveAI is a production-ready, smart car marketplace built with Next.js 14, Supabase, and AI-powered scanning technology.

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+ 
- Supabase Account
- CarsXE API Key (Recommended for real specs)

### 2. Environment Setup
Rename `.env.example` to `.env.local` and fill in your credentials:
```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
CARSXE_API_KEY=your-carsxe-api-key
```

### 3. Database Setup
1. Go to your Supabase Dashboard -> SQL Editor.
2. Copy the contents of `sql/schema.sql`.
3. Paste and Run. This will create all tables, RLS policies, and user profile triggers.

### 4. Installation
```bash
npm install
npm run dev
```

## ✨ Key Features

- **🤖 AI Auto Scan**: Upload a car image or enter a VIN to automatically detect Make, Model, Year, and specs.
- **💰 Smart Price Detection**: Real-time market value analysis based on similar listings and market trends.
- **🛡️ Secure Marketplace**: Supabase Auth with Role-Based Access Control (RBAC) for Buyers, Sellers, and Admins.
- **💎 Premium UI/UX**: Built with Tailwind CSS, Framer Motion, and ShadCN UI for a high-end experience.
- **🚗 Dynamic Inventory**: Real-time filtering, sorting, and pagination for car listings.
- **📅 Booking System**: Schedule test drives and track status directly from the user dashboard.

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Framer Motion, ShadCN UI
- **Backend**: Next.js API Routes, Supabase (PostgreSQL, Auth, Storage)
- **APIs**: CarsXE (specs), AI OCR (scanning)
- **Deployment**: Vercel (Recommended)

## ⚡ Performance & Stability (Recently Optimized)

- **Optimistic Loading Matrix**: Implementated a non-blocking UI pattern that displays mock inventory instantly while synchronizing live database results in the background. This eliminates initial "Scanning Grid" wait times.
- **Supabase Singleton Pattern**: Unified Supabase client management to prevent authentication lock conflicts (`lock stolen` errors) and ensure stable session persistence.
- **Auth AuthState Listeners**: Refactored session management from manual `getSession` polls to event-driven `onAuthStateChange` listeners for real-time, race-condition-free user tracking.
- **Visual Matrix Syncing Fallback**: Robust thumbnail rendering system that provides high-end visual placeholders if external image sources are unreachable.

## 📂 Project Structure

- `src/app`: Next.js App Router pages and layouts.
- `src/components`: UI components (layout, cars, dashboard).
- `src/lib`: Supabase client and shared utilities.
- `sql/`: Database schema for Supabase.
- `public/`: Static assets.

---
Built with ❤️ by Nehil
