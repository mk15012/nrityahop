# NrityaHop Backend API

Backend API server for NrityaHop Dance Studio management system.

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Payment Gateway**: Razorpay

## Prerequisites

- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your values
nano .env
```

**Required environment variables:**
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `RAZORPAY_KEY_ID` - Razorpay API key (for payments)
- `RAZORPAY_KEY_SECRET` - Razorpay secret key

### 3. Setup Database

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations (creates tables)
npm run prisma:migrate

# Seed database with sample data
npm run seed
```

### 4. Start Development Server

```bash
npm run dev
```

Server will start at `http://localhost:5000`

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/password` | Change password |

### Users (Admin)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List all users |
| GET | `/api/users/:id` | Get user by ID |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |

### Students
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | List all students |
| GET | `/api/students/:id` | Get student details |
| PUT | `/api/students/:id` | Update student |
| GET | `/api/students/:id/attendance-summary` | Get attendance summary |

### Instructors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/instructors` | List all instructors |
| GET | `/api/instructors/:id` | Get instructor details |
| PUT | `/api/instructors/:id` | Update instructor |

### Classes & Batches
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/classes` | List all classes |
| GET | `/api/classes/styles` | List dance styles |
| GET | `/api/classes/:id` | Get class details |
| POST | `/api/classes` | Create class (Admin) |
| GET | `/api/batches` | List all batches |
| GET | `/api/batches/:id` | Get batch details |
| POST | `/api/batches` | Create batch (Admin) |
| POST | `/api/batches/:id/enroll` | Enroll student |
| GET | `/api/batches/schedule/weekly` | Get weekly schedule |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/attendance/mark` | Mark attendance |
| GET | `/api/attendance/batch/:id` | Get batch attendance |
| GET | `/api/attendance/report` | Get attendance report |
| GET | `/api/attendance/my` | Get my attendance |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create-order` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify payment |
| POST | `/api/payments/cash` | Record cash payment |
| GET | `/api/payments` | List all payments |
| GET | `/api/payments/my` | Get my payments |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings` | List all bookings |
| PATCH | `/api/bookings/:id/status` | Update booking status |
| GET | `/api/bookings/availability` | Check availability |

### Inquiries
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/inquiries` | Submit inquiry (Contact form) |
| GET | `/api/inquiries` | List all inquiries |
| PATCH | `/api/inquiries/:id` | Update inquiry status |
| DELETE | `/api/inquiries/:id` | Delete inquiry |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/admin` | Admin dashboard stats |
| GET | `/api/dashboard/instructor` | Instructor dashboard |
| GET | `/api/dashboard/student` | Student dashboard |

## Default Login Credentials

After running the seed command:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@nrityahop.com | admin123 |
| Instructor | rupesh@nrityahop.com | instructor123 |
| Instructor | varsha@nrityahop.com | instructor123 |
| Student | priya@example.com | student123 |

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run database migrations
npm run prisma:studio    # Open Prisma Studio (DB GUI)
npm run seed         # Seed database with sample data
```

## Database Schema

The database includes the following tables:
- Users (with roles: Admin, Instructor, Student, Staff)
- Students (extended student profiles)
- Instructors (instructor profiles)
- DanceStyles (Kathak, Bollywood, etc.)
- Classes (class definitions)
- Batches (scheduled batches with timings)
- Enrollments (student-batch relationships)
- Attendance (attendance records)
- Subscriptions (monthly/quarterly packages)
- Payments (payment records)
- Bookings (studio rental, events)
- Inquiries (contact form submissions)
- Notifications
- Settings

## Production Deployment

1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Configure proper `DATABASE_URL`
4. Set up Razorpay production keys
5. Run `npm run build` then `npm run start`


