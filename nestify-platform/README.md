# Apnaa Ghar (अपना घर)

A comprehensive multi-role rental housing and food subscription platform built with Next.js 14+, TypeScript, Tailwind CSS, and PostgreSQL.

**"Apnaa Ghar" means "My Home" in Hindi** - connecting tenants, landlords, and food vendors in Meerut, Uttar Pradesh.

## 🎯 Project Overview

Nestify connects **students, working professionals, families, landlords, and food vendors** in Meerut, Uttar Pradesh (especially around LLRM Medical College and CCS University) to provide an integrated solution for accommodation discovery and meal subscriptions.

## 🏗️ Technology Stack

- **Frontend**: Next.js 14+ (App Router), React 19, TypeScript, Tailwind CSS v4
- **UI Components**: ShadCN UI (Radix UI primitives)
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Real-time**: Socket.io (for chat and notifications)
- **Authentication**: NextAuth.js v5
- **Payments**: Razorpay integration
- **File Storage**: AWS S3 / Cloudinary
- **Email**: SendGrid / AWS SES

## 👥 User Roles

The platform supports 5 distinct user roles with specialized dashboards:

1. **Tenant** - Search properties, book visits, manage rentals, subscribe to food
2. **Landlord** - Manage properties, handle tenant applications, track revenue
3. **Food Vendor** - Manage meal plans, handle orders, track subscribers
4. **Admin** - Verify properties/vendors, handle complaints, manage content
5. **Super Admin** - Platform analytics, admin management, security center

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd nestify-platform
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Update `.env` with your database credentials and API keys.

4. **Set up the database**

   ```bash
   # Create the database
   npx prisma migrate dev --name init

   # Generate Prisma Client
   npx prisma generate

   # (Optional) Seed with sample data
   npm run seed
   ```

5. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 Project Structure

```
nestify-platform/
├── src/
│   ├── app/              # Next.js App Router pages
│   │   ├── (auth)/       # Authentication routes
│   │   ├── (public)/     # Public pages (landing, listings)
│   │   ├── (tenant)/     # Tenant dashboard routes
│   │   ├── (landlord)/   # Landlord dashboard routes
│   │   ├── (food-vendor)/ # Vendor dashboard routes
│   │   ├── (admin)/      # Admin dashboard routes
│   │   ├── (super-admin)/ # Super admin routes
│   │   ├── api/          # API routes
│   │   └── chat/         # Real-time chat routes
│   ├── components/       # React components
│   │   ├── ui/           # ShadCN UI components
│   │   ├── layout/       # Layout components
│   │   ├── features/     # Feature-specific components
│   │   └── shared/       # Shared components
│   ├── lib/              # Utility functions
│   │   ├── prisma.ts     # Prisma client singleton
│   │   ├── auth/         # Authentication utilities
│   │   ├── validations/  # Zod schemas
│   │   └── utils/        # Helper functions
│   ├── services/         # Business logic services
│   └── types/            # TypeScript type definitions
├── prisma/
│   └── schema.prisma     # Database schema
├── public/               # Static assets
└── .kiro/                # Project specifications
    └── specs/
        └── nestify-platform/
            ├── requirements.md
            ├── design.md
            └── tasks.md
```

## 🎨 Key Features

### For Tenants

- 🏠 Property search with advanced filters
- 📅 Visit booking system
- 💬 Real-time chat with landlords
- 🍽️ Food subscription management
- 💳 Secure payment processing
- 🔧 Maintenance request tracking
- 👫 Roommate finder
- ⭐ Review and rating system

### For Landlords

- 📝 Property listing management
- 📊 Financial reports and analytics
- 👥 Tenant application handling
- 📅 Availability calendar
- 🔧 Maintenance request management
- 📄 Document storage

### For Food Vendors

- 🍜 Meal plan creation
- 📋 Daily menu management
- 📦 Order tracking
- 💰 Revenue analytics
- ⭐ Customer reviews

### For Admins

- ✅ Property/vendor verification
- 🎫 Complaint management
- 📰 Content management
- 📊 Platform analytics

### For Super Admins

- 📈 Comprehensive platform analytics
- 👨‍💼 Admin user management
- 🔒 Security center
- 📝 Audit logs

## 🛠️ Development Workflow

### Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Database
npx prisma migrate dev       # Create and apply migrations
npx prisma generate          # Generate Prisma Client
npx prisma studio            # Open Prisma Studio (DB GUI)
npx prisma db seed           # Seed database

# Code Quality
npm run lint         # Run ESLint
npm run format       # Format with Prettier

# Testing
npm run test         # Run unit tests
npm run test:e2e     # Run E2E tests
npm run test:coverage # Generate coverage report
```

### Database Migrations

When you modify the Prisma schema:

```bash
# Create a migration
npx prisma migrate dev --name your_migration_name

# Apply migrations to production
npx prisma migrate deploy
```

## 🔐 Authentication & Authorization

The platform uses **NextAuth.js v5** with role-based access control:

- JWT-based session management
- 5 distinct user roles with granular permissions
- Protected routes with middleware
- Automatic session refresh

## 💳 Payment Integration

Razorpay integration for:

- Rent payments
- Food subscription payments
- Security deposits
- Automatic receipt generation
- Webhook handling for payment verification

## 📧 Email Notifications

Automated emails for:

- Email verification
- Password reset
- Booking confirmations
- Payment confirmations
- Subscription renewals
- Maintenance updates

## 🔒 Security Features

- CSRF protection
- XSS prevention
- Rate limiting on sensitive endpoints
- SQL injection prevention (Prisma parameterized queries)
- Encrypted document storage
- IP blocking for failed login attempts
- Security event logging
- Audit trail for all admin actions

## 🎯 Performance Optimization

- Server-side rendering for public pages
- Image optimization with Next.js Image
- Lazy loading for below-fold content
- Code splitting by route
- API response caching
- CDN for static assets

## ♿ Accessibility

- WCAG 2.1 Level AA compliant
- Keyboard navigation support
- Screen reader compatible
- High contrast ratios
- Focus indicators
- ARIA labels and roles

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: 320px, 640px, 768px, 1024px, 1280px, 1536px
- Touch-friendly UI (44x44px minimum tap targets)
- Adaptive layouts for all screen sizes

## 🧪 Testing

The project includes:

- Unit tests for business logic
- Integration tests for API endpoints
- E2E tests for critical user flows
- Visual regression tests
- Accessibility tests

## 📚 Documentation

Comprehensive documentation available in `.kiro/specs/nestify-platform/`:

- **requirements.md** - 40 detailed requirements covering all features
- **design.md** - Technical design, architecture, wireframes, data models
- **tasks.md** - 84 implementation tasks organized by phase

## 🚢 Deployment

### Production Checklist

- [ ] Set strong `NEXTAUTH_SECRET` in environment variables
- [ ] Configure production database (AWS RDS recommended)
- [ ] Set up file storage (AWS S3 or Cloudinary)
- [ ] Configure email service (SendGrid or AWS SES)
- [ ] Set Razorpay production keys
- [ ] Enable SSL/TLS
- [ ] Configure CDN for static assets
- [ ] Set up monitoring (Sentry for errors, Analytics)
- [ ] Configure automated backups
- [ ] Set up CI/CD pipeline
- [ ] Run security audit

### Recommended Hosting

- **Vercel** (recommended for Next.js)
- AWS (EC2, ECS, or Amplify)
- Google Cloud Platform
- DigitalOcean App Platform

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is proprietary software. All rights reserved.

## 📞 Support

For support, email support@nestify.com or create an issue in the repository.

## 🗺️ Roadmap

### Phase 1: MVP (Current)

- ✅ Project setup and infrastructure
- ✅ Database schema design
- ⏳ Authentication system
- ⏳ Core property features
- ⏳ Food vendor features
- ⏳ Basic dashboards

### Phase 2: Enhanced Features

- Real-time chat
- Payment integration
- Reviews and ratings
- Roommate finder
- Admin verification workflows

### Phase 3: Advanced Features

- Analytics and reporting
- SEO optimization
- Performance tuning
- Accessibility enhancements
- Mobile app (React Native)

### Phase 4: Scale & Polish

- Multi-city expansion
- Advanced search (ML-powered)
- In-app calling
- Virtual property tours
- Smart recommendations

---

**Built with ❤️ for the Meerut student and professional community**
