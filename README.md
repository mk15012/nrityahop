# Nrityahop Dance Studio - Complete Management System

A comprehensive digital platform for Nrityahop Dance Studio to manage classes, students, instructors, studio rentals, and more.

## 🏗️ Architecture

This is a monorepo containing:
- **Backend**: Node.js + Express + TypeScript + PostgreSQL (Prisma)
- **Web App**: Next.js 14 + TypeScript + Tailwind CSS
- **Mobile App**: React Native (Expo) + TypeScript
- **Shared**: Common TypeScript types and utilities

## 📁 Project Structure

```
nrityahop/
├── backend/          # Node.js API server
├── web/              # Next.js web application
├── mobile/           # React Native mobile app
├── shared/           # Shared TypeScript code
├── docs/             # Documentation
└── README.md
```

## 🎯 Features

### Public Website
- 🏠 Beautiful landing page with dance imagery
- 💃 Classes & Programs (Bollywood, Classical, Hip-Hop, Wedding/Sangeet)
- 📅 Interactive class schedule
- 👨‍🏫 Instructor profiles
- 🏢 Studio rental booking
- 📸 Photo & video gallery
- 📞 Contact & location

### Student Portal
- 📊 Personal dashboard
- ✅ View class schedule & attendance
- 💰 Payment history & online payments
- 📚 Practice videos & materials

### Admin Dashboard
- 👥 Student management
- 📚 Class & batch management
- ✅ Digital attendance system
- 👨‍🏫 Instructor management
- 🏢 Studio & room management
- 💰 Fee collection & invoicing
- 📊 Reports & analytics

### Mobile App
- 📱 QR-based attendance
- 📅 Class reminders
- 💳 Quick payments
- 🔔 Push notifications

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

1. Install all dependencies:
```bash
npm run install:all
```

2. Set up environment variables:
   - Copy `backend/.env.example` to `backend/.env` and configure
   - Copy `web/.env.example` to `web/.env.local` and configure

3. Set up database:
```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

4. Start development servers:

```bash
# Terminal 1: Backend
npm run dev:backend

# Terminal 2: Web App
npm run dev:web

# Terminal 3: Mobile App (optional)
npm run dev:mobile
```

## 🎨 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, React, Tailwind CSS |
| Mobile | React Native, Expo |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL with Prisma ORM |
| Auth | JWT tokens |
| Payments | Razorpay |
| Storage | AWS S3 / Local |

## 📝 License

Private project - Nrityahop Dance Studio

