# Nrityahop Dance Studio - Complete Digital Platform

## 🎯 Project Overview

Transform Nrityahop from a simple website to a comprehensive digital platform including:
- **Public Website** - For marketing, class information, bookings
- **Admin Dashboard** - For studio management, attendance, scheduling
- **Mobile App** - For students & instructors on-the-go

---

## 📱 Website Structure & Pages

### **1. PUBLIC FACING PAGES**

#### 🏠 Homepage
- Hero section with stunning dance imagery/video
- Quick stats (Years of experience, Students trained, Dance forms)
- Featured classes carousel
- Testimonials slider
- Upcoming events/workshops
- Instagram feed integration
- Quick booking CTA buttons

#### 💃 About Us
- Studio story & vision
- Founder's journey
- Awards & recognition
- Photo gallery of studio spaces
- Virtual studio tour (360° view)

#### 🎭 Classes & Programs

**Dance Categories:**
| Category | Description |
|----------|-------------|
| **Wedding/Sangeet** | Couple choreography, family group dances, solo performances |
| **Kids Classes** | Age 4-8, Age 9-12, Teens |
| **Adult Classes** | Beginners, Intermediate, Advanced |
| **Professional Training** | Certification courses |

**Dance Forms Offered:**
- Bollywood
- Classical (Bharatanatyam, Kathak, Odissi)
- Hip-Hop
- Contemporary
- Folk (Garba, Bhangra, Lavani)
- Salsa/Latin
- Freestyle

#### 📅 Schedule & Timetable
- Interactive weekly schedule
- Filter by: Dance form, Age group, Instructor, Time slot
- Real-time slot availability
- Easy booking integration

#### 👨‍🏫 Our Instructors
- Profile cards with photos
- Specializations & experience
- Student reviews per instructor
- Class schedule per instructor
- Video showcases

#### 🏢 Studio Rental
- Available studios with photos & capacity
- Amenities list (mirrors, sound system, changing rooms)
- Hourly/daily rates
- Calendar availability
- Online booking with advance payment
- Terms & conditions

#### 🎪 Events & Workshops
- Upcoming workshops calendar
- Past events gallery
- Workshop registration
- Guest choreographer sessions
- Annual recitals info

#### 📸 Gallery
- Photo galleries (categorized)
- Student performances
- Behind the scenes
- Events & workshops
- Video section with YouTube integration

#### 📞 Contact
- Studio address with Google Maps
- Multiple contact numbers
- WhatsApp integration
- Contact form
- Working hours
- Social media links

---

### **2. STUDENT PORTAL (Login Required)**

#### Dashboard
- Upcoming class schedule
- Attendance record
- Payment history
- Progress tracking
- Notifications

#### My Classes
- Enrolled classes list
- Class materials/notes
- Practice videos
- Homework assignments

#### Payments
- Fee structure
- Pending payments
- Payment history
- Online payment gateway

#### Profile
- Personal information
- Emergency contact
- Health information (allergies, conditions)
- Photo gallery of performances

---

### **3. ADMIN DASHBOARD**

#### 📊 Overview Dashboard
- Daily/weekly stats
- Today's classes
- Revenue overview
- Recent enrollments
- Pending actions

#### 👥 Student Management
- Student database
- Add/Edit/Archive students
- Batch assignment
- Contact information
- Payment status
- Attendance summary

#### 📚 Class Management
- Create/manage classes
- Assign instructors
- Set capacity limits
- Recurring schedules
- Waitlist management

#### ✅ Attendance System
- Digital attendance marking
- QR code check-in option
- Attendance reports
- Absentee notifications (SMS/WhatsApp)
- Monthly attendance sheets

#### 👨‍🏫 Instructor Management
- Instructor profiles
- Class assignments
- Salary/payment tracking
- Attendance for instructors
- Performance metrics

#### 🏢 Studio Management
- Room/studio inventory
- Rental bookings calendar
- Maintenance schedules
- Equipment tracking

#### 💰 Finance
- Fee collection tracking
- Payment reminders
- Invoice generation
- Expense tracking
- Revenue reports
- Tax reports

#### 📅 Scheduling
- Master calendar
- Room allocation
- Conflict detection
- Holiday management

#### 📢 Communications
- Bulk SMS/Email/WhatsApp
- Announcements
- Newsletter management
- Automated reminders

#### 📈 Reports
- Enrollment reports
- Attendance reports
- Revenue reports
- Instructor performance
- Class popularity analytics

---

## 📱 Mobile App Features

### For Students
- View class schedule
- Mark attendance (QR code scan)
- Payment reminders & online payment
- Practice video library
- Push notifications
- Chat with instructor
- Leave request

### For Instructors
- View assigned classes
- Mark student attendance
- Upload class materials
- Student progress notes
- Schedule management

### For Admin
- Quick overview dashboard
- Attendance verification
- Payment alerts
- Emergency announcements

---

## 🎨 Design Recommendations

### Color Palette
```
Primary:     #E63946 (Passionate Red - Dance energy)
Secondary:   #1D3557 (Deep Blue - Professionalism)
Accent:      #F4A261 (Warm Gold - Festive feel)
Background:  #FFF8F0 (Warm White)
Dark:        #2B2B2B (Text)
```

### Typography
- Headlines: "Playfair Display" (Elegant, classical feel)
- Body: "Poppins" or "Nunito" (Modern, readable)
- Accent: "Dancing Script" (For decorative elements)

### Visual Elements
- Flowing curves and wave patterns (representing movement)
- Dance silhouettes as background elements
- Generous use of performance photography
- Video backgrounds in hero sections
- Subtle animations (parallax, fade-ins)

---

## 🛠 Recommended Tech Stack

### Website (Frontend)
- **Next.js 14** - React framework with SSR
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **React Query** - Data fetching

### Backend
- **Node.js + Express** OR **Next.js API Routes**
- **PostgreSQL** - Database
- **Prisma** - ORM
- **Redis** - Caching

### Mobile App
- **React Native** OR **Flutter**
- Shared backend with website

### Infrastructure
- **Vercel** - Website hosting
- **AWS S3** - Media storage
- **Cloudflare** - CDN
- **Razorpay/Stripe** - Payments

---

## 📋 Implementation Phases

### Phase 1: Foundation (Week 1-3)
- [ ] Design system & UI kit
- [ ] Homepage development
- [ ] About, Contact pages
- [ ] Basic SEO setup

### Phase 2: Core Features (Week 4-6)
- [ ] Classes & Programs pages
- [ ] Schedule/Timetable
- [ ] Instructor profiles
- [ ] Gallery
- [ ] Studio rental page

### Phase 3: Portal Development (Week 7-10)
- [ ] User authentication
- [ ] Student portal
- [ ] Admin dashboard
- [ ] Attendance system
- [ ] Payment integration

### Phase 4: Mobile App (Week 11-14)
- [ ] App design
- [ ] Core features
- [ ] Testing
- [ ] App store submission

### Phase 5: Launch & Optimization (Week 15-16)
- [ ] Final testing
- [ ] Data migration
- [ ] Staff training
- [ ] Go live
- [ ] Monitoring & fixes

---

## 💡 Unique Features to Stand Out

1. **Virtual Dance Preview** - 360° video of sample classes
2. **Dance Style Quiz** - Help new students find the right class
3. **Progress Timeline** - Visual journey of student improvement
4. **Leaderboard** - Gamification for kids' classes
5. **Performance Portfolio** - Digital portfolio for students
6. **Sangeet Planner** - Special tool for wedding choreography planning
7. **Live Class Streaming** - For hybrid learning options

---

## 📁 Project Folder Structure

```
nrityahop/
├── website/                 # Next.js website
│   ├── src/
│   │   ├── app/            # Pages
│   │   ├── components/     # Reusable components
│   │   ├── lib/           # Utilities
│   │   └── styles/        # CSS
│   └── public/            # Static assets
├── mobile/                 # React Native app
├── backend/               # API server (if separate)
├── docs/                  # Documentation
└── designs/               # UI/UX designs
```

---

## Next Steps

1. **Review this plan** - Add/modify features as needed
2. **Finalize design** - Create wireframes & mockups
3. **Set up development environment**
4. **Start with Phase 1**

Ready to proceed? Let me know which part you'd like to start with!

