# DriveAI | The Intelligent Automotive Marketplace

DriveAI is a high-performance, production-ready automotive platform designed to bridge the gap between traditional car classifieds and modern, AI-augmented commerce. Built using the latest **Next.js 14 App Router** architecture and powered by **Supabase**, DriveAI offers a seamless, secure, and data-driven experience for both buyers and sellers.

---

## 📋 Project Philosophy

The primary goal of DriveAI is to eliminate the friction typically associated with selling and buying cars online. By leveraging **AI-powered scanning technology**, the platform automates data entry, provides accurate market valuations, and ensures a trustworthy environment through robust authentication and real-time state management.

---

## 🧠 Smart AI Features

### 🔍 Precision AI Car Scanning
Driven by advanced OCR and computer vision APIs (including CarsXE integration), DriveAI allows sellers to list their vehicles in seconds.
- **Image-to-Spec**: Uploading a single exterior photo triggers an AI scan that can identify Body Style, Make, and Model.
- **VIN Decoding**: Entering a Vehicle Identification Number (VIN) automatically populates high-fidelity technical specs, including engine type, drivetrain, fuel efficiency, and safety ratings.

### � Intelligent Market Pricing
DriveAI doesn't just list cars; it understands the market. The platform compares current inventory against regional market data to suggest a "Fair Market Price," helping sellers move inventory faster and buyers shop with confidence.

---

## �️ Technical Architecture

### 🚀 Frontend: Next.js 14 (App Router)
- **Server-Side Rendering (SSR)**: Ensures lightning-fast initial page loads and superior SEO performance.
- **Server Actions**: Handles complex form submissions and data mutations directly on the server, reducing client-side bundle size.
- **Framer Motion**: Delivers a premium feel with fluid page transitions and micro-interactions.

### ⚡ Backend & Infrastructure: Supabase
- **PostgreSQL Database**: Uses a relational structure optimized for complex filtering (Make, Model, Price Range, Year).
- **Row Level Security (RLS)**: Fine-grained security policies ensure that only authorized users can modify their listings or view private offer data.
- **Auth & Edge Functions**: Secure session management and background processing for AI scanning tasks.

### 🧪 Advanced Optimizations
- **Optimistic Loading Matrix**: To solve "Scanning Grid" latency, the UI uses an optimistic pattern that renders cached or predicted data immediately while the live Supabase query resolves in the background.
- **Singleton Client Pattern**: Prevents the frequent `lock stolen` errors in Next.js development and production by ensuring a single, stable connection to the Supabase instance.
- **Auth State Listeners**: Replaces traditional polling with event-driven listeners (`onAuthStateChange`), ensuring real-time UI updates when a user logs in or out across browser tabs.

---

## �️ Setup & Implementation

### 1. Prerequisites
- Node.js 18.17+ (LTS)
- A Supabase project with PostgreSQL enabled
- Environment variables configured for Supabase URL, Anon Key, and Service Role.

### 2. Database Schema
The project includes a comprehensive SQL migration file (`sql/schema.sql`) that defines:
- **Profiles Table**: Extended user data including roles (Buyer/Seller).
- **Listings Table**: Car specifications, pricing, and AI-detected metadata.
- **Bookings Table**: Relational mapping for test drive scheduling.

### 3. Local Development
```bash
# Clone and install
npm install

# Run development server
npm run dev
```

---

## 📂 Key Directory Breakdown

- `/src/app/api/car-scan`: The core engine for processing vehicle images and VIN data through AI endpoints.
- `/src/app/dashboard`: A centralized management hub for users to track their listings and scheduled test drives.
- `/src/lib/supabase`: The implementation of the Singleton pattern for the Supabase client.
- `/src/components/cars`: High-performance UI components for filtering, sorting, and displaying car inventory.

---

## 🔒 Security First
DriveAI implements a zero-trust architecture. Every API route and database query is protected by Supabase RLS policies, ensuring that your data—and your users' data—remains private and secure.

Created and Maintained by **Nehil**
