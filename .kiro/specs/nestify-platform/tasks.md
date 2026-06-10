# Implementation Plan: Nestify Platform

## Overview

The Nestify Platform is a comprehensive multi-role rental housing and food subscription platform built with Next.js 14+, TypeScript, Tailwind CSS, and PostgreSQL. This implementation plan breaks down all features into actionable development tasks organized by development phases and dependencies.

**Technology Stack:**
- **Frontend**: Next.js 14+ App Router, React, TypeScript, Tailwind CSS, ShadCN UI
- **Backend**: Next.js API Routes, Prisma ORM, PostgreSQL
- **Real-time**: Socket.io for chat and notifications
- **Payments**: Razorpay integration
- **Storage**: AWS S3 or Cloudinary for media files
- **Email**: SendGrid or AWS SES

**Development Approach:**
- Mobile-first responsive design
- Server-side rendering for public pages
- Client components for interactive features
- Role-based authentication and authorization
- Progressive enhancement strategy

## Tasks

### Phase 1: Project Foundation and Infrastructure

- [x] 1. Set up Next.js 14+ project with TypeScript and App Router
  - Initialize Next.js project with TypeScript configuration
  - Configure App Router directory structure
  - Set up ESLint, Prettier, and TypeScript strict mode
  - Configure path aliases (@/ for imports)
  - Set up Husky for pre-commit hooks
  - _Requirements: Foundation for all features_

- [x] 2. Configure Tailwind CSS and install ShadCN UI
  - Install and configure Tailwind CSS with Next.js
  - Set up design system tokens (colors, typography, spacing)
  - Initialize ShadCN UI components library
  - Install essential ShadCN components (Button, Input, Card, Dialog, etc.)
  - Create custom theme configuration matching design system
  - _Requirements: 29.1 (Responsive design), 32.1 (Accessibility)_

- [x] 3. Set up PostgreSQL database and Prisma ORM
  - Install Prisma and initialize with PostgreSQL
  - Configure database connection strings for dev/prod environments
  - Set up database migrations workflow
  - Create Prisma client singleton for Next.js
  - Configure connection pooling
  - _Requirements: Foundation for all data persistence_


- [x] 4. Define complete Prisma database schema
  - [x] 4.1 Create User model with role enum and authentication fields
    - Define User table with email, phone, passwordHash, role fields
    - Add profile fields (firstName, lastName, avatar, referralCode)
    - Add status fields (emailVerified, phoneVerified, active)
    - Create indexes on email, phone, and role
    - _Requirements: 6.1-6.7 (Authentication), 7.1-7.8 (Registration)_
  
  - [x] 4.2 Create Property-related models
    - Define Property table with landlord relationship
    - Create PropertyImage, PropertyAmenity, PropertyAvailability models
    - Create NearbyPlace model for location context
    - Define enums for property types, status, gender preference
    - Set up cascading deletes and relationships
    - _Requirements: 2.1-2.8 (Property search), 3.1-3.8 (Property details), 9.1-9.9 (Property management)_
  
  - [x] 4.3 Create Food Vendor and Meal Plan models
    - Define FoodVendor table with business information
    - Create MealPlan model with pricing and meal types
    - Create DailyMenu model for daily offerings
    - Create Order model for delivery tracking
    - Define FoodSubscription model linking tenants to vendors
    - _Requirements: 12.1-12.7 (Meal plans), 13.1-13.8 (Subscriptions), 14.1-14.6 (Daily menu)_
  
  - [x] 4.4 Create Booking and Maintenance models
    - Define VisitBooking table with tenant-landlord-property relationships
    - Create MaintenanceRequest model with status tracking
    - Add image arrays for maintenance requests
    - _Requirements: 4.1-4.6 (Visit booking), 11.1-11.7 (Maintenance handling)_
  
  - [x] 4.5 Create Payment and Review models
    - Define Payment table with gateway integration fields
    - Create Review model for properties and vendors
    - Add rating calculations and response capabilities
    - _Requirements: 27.1-27.8 (Payment processing), 16.1-16.7 (Reviews), 35.1-35.8 (Tenant reviews)_
  
  - [x] 4.6 Create Chat and Notification models
    - Define ChatConversation and ChatMessage tables
    - Create Notification model with type enum and preferences
    - Add WebSocket-compatible status fields
    - _Requirements: 5.1-5.6 (Chat), 28.1-28.7 (Notifications)_

  
  - [x] 4.7 Create Admin and Security models
    - Define VerificationRequest model for properties and vendors
    - Create Complaint model with category and status tracking
    - Create AuditLog model for super admin oversight
    - Create SecurityEvent model for failed logins and threats
    - _Requirements: 17.1-17.8 (Property verification), 18.1-18.7 (Vendor verification), 19.1-19.8 (Complaints), 24.1-24.7 (Audit logs), 25.1-25.7 (Security)_
  
  - [x] 4.8 Create Supporting models
    - Define RoommateProfile and RoommateConnection models
    - Create Favorite and SavedSearch models
    - Create Document model for file management
    - Create Referral model for referral program
    - _Requirements: 34.1-34.8 (Roommate finder), 37.1-37.8 (Favorites), 39.1-39.8 (Documents), 40.1-40.8 (Referrals)_

- [x] 5. Run initial database migration and seed development data
  - Execute Prisma migration to create all tables
  - Create seed script with test users for each role
  - Seed sample properties, vendors, and meal plans
  - Generate test data for development environment
  - _Requirements: Foundation for local development_

- [x] 6. Set up environment variables and configuration
  - Create .env.example with all required variables
  - Configure DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL
  - Add Razorpay API keys (test and production)
  - Add AWS S3 or Cloudinary credentials
  - Add SendGrid or SES email service keys
  - Configure WebSocket server URL
  - _Requirements: Foundation for all integrations_

- [x] 7. Set up file storage service (AWS S3 or Cloudinary)
  - Install AWS SDK or Cloudinary SDK
  - Create storage service module with upload/delete functions
  - Implement image optimization and resizing
  - Configure public URL generation
  - Add file type validation and size limits
  - _Requirements: 9.8 (Property images), 12.7 (Meal plan images), 11.7 (Maintenance images)_

- [x] 8. Checkpoint - Verify project foundation
  - Ensure all dependencies installed and database connected
  - Verify Prisma migrations run successfully
  - Test file storage service uploads
  - Confirm environment variables configured
  - Ensure development server runs without errors



### Phase 2: Authentication and Authorization

- [x] 9. Set up NextAuth.js with role-based authentication
  - [x] 9.1 Install and configure NextAuth.js v5 (Auth.js)
    - Install next-auth and supporting packages
    - Create auth configuration file with JWT strategy
    - Configure session callback with role data
    - Set up credential provider for email/password
    - _Requirements: 6.1-6.7 (Role-based authentication)_
  
  - [x] 9.2 Create authentication API routes
    - Implement /api/auth/[...nextauth] catch-all route
    - Create custom login handler with role validation
    - Implement logout endpoint
    - Create refresh token endpoint
    - _Requirements: 6.3 (Authentication within 2 seconds), 6.6 (Session management)_
  
  - [x] 9.3 Implement password hashing with bcrypt
    - Install bcryptjs for password hashing
    - Create password utility functions (hash, compare)
    - Implement secure password validation
    - _Requirements: 7.2-7.4 (Registration with password), 33.4 (Password strength validation)_
  
  - [x] 9.4 Create authentication middleware for protected routes
    - Implement middleware to check session validity
    - Add role-based route protection
    - Create redirect logic for unauthorized access
    - Handle session expiration gracefully
    - _Requirements: 6.5 (Role-specific dashboard redirect), 6.7 (Re-authentication after expiration)_

- [ ] 10. Create user registration flows
  - [x] 10.1 Implement tenant registration
    - Create /api/auth/register endpoint with tenant schema
    - Implement email and phone validation
    - Check for duplicate email/phone
    - Generate verification email token
    - _Requirements: 7.1-7.2 (Tenant registration), 7.5-7.6 (Validation and duplicates)_
  
  - [-] 10.2 Implement landlord registration with document upload
    - Create landlord registration endpoint
    - Integrate file upload for ownership documents
    - Create verification request automatically
    - _Requirements: 7.3 (Landlord registration with documents)_
  
  - [x] 10.3 Implement food vendor registration with licenses
    - Create vendor registration endpoint
    - Handle business license and hygiene certificate uploads
    - Store business information fields
    - _Requirements: 7.4 (Vendor registration with licenses)_


- [ ] 11. Implement email verification system
  - [x] 11.1 Set up email service with SendGrid or SES
    - Configure email service with API keys
    - Create email template system
    - Implement verification email template
    - _Requirements: 7.7 (Verification email), 28.1 (Email notifications)_
  
  - [-] 11.2 Create email verification endpoints
    - Implement /api/auth/verify-email endpoint
    - Generate secure verification tokens
    - Handle token expiration (24 hours)
    - Create resend verification endpoint
    - _Requirements: 7.7-7.8 (Email verification before access)_

- [x] 12. Implement password reset flow
  - Create /api/auth/forgot-password endpoint
  - Generate password reset tokens with expiration
  - Send password reset email with secure link
  - Implement /api/auth/reset-password endpoint
  - Validate reset token and update password
  - _Requirements: 25.5 (Password reset logging)_

- [ ] 13. Create authentication UI components
  - [-] 13.1 Build role selection page (/auth/role-selection)
    - Create role cards for 5 user types
    - Implement role selection routing
    - Style with visual hierarchy (Tenant/Landlord prominent)
    - _Requirements: 6.1 (Role selection display)_
  
  - [-] 13.2 Build role-specific login pages
    - Create login form component with email/password
    - Implement "Remember me" functionality
    - Add forgot password link
    - Show role-specific branding and benefits
    - Add form validation with error display
    - _Requirements: 6.2-6.4 (Role-specific login and error handling)_
  
  - [ ] 13.3 Build registration form components
    - Create multi-step registration forms for each role
    - Implement progressive disclosure pattern
    - Add file upload for documents (landlord/vendor)
    - Show step indicators
    - _Requirements: 7.1-7.4 (Role-specific registration forms)_

- [ ] 14. Checkpoint - Test authentication flows
  - Verify all 5 role types can register successfully
  - Test login/logout for each role
  - Confirm email verification works
  - Test password reset flow end-to-end
  - Verify protected routes redirect correctly
  - Ensure session management works as expected



### Phase 3: Core UI Components and Layout

- [ ] 15. Create layout components
  - [ ] 15.1 Build header component with role-based navigation
    - Create responsive header with logo and navigation
    - Implement role-based menu items
    - Add notification bell with unread count
    - Create user profile dropdown
    - Implement hamburger menu for mobile
    - _Requirements: 29.1 (Responsive), 29.6 (Hamburger menu < 768px)_
  
  - [ ] 15.2 Build footer component
    - Create multi-column footer layout
    - Add quick links (About, Contact, FAQ, Terms, Privacy)
    - Include social media links
    - Add location-specific information
    - Make responsive for mobile
    - _Requirements: 1.6 (Footer with contact and links)_
  
  - [ ] 15.3 Create dashboard layout component
    - Build sidebar navigation (collapsible on mobile)
    - Implement breadcrumb navigation
    - Create page header with title and actions
    - Make sidebar sticky on desktop
    - _Requirements: All dashboard requirements_

- [ ] 16. Build reusable UI components
  - [ ] 16.1 Create PropertyCard component
    - Implement card with image carousel
    - Add verification badge display
    - Show property type, rent, rating, amenities
    - Add favorite and compare buttons
    - Create grid and list view variants
    - _Requirements: 1.3 (Featured properties), 2.1 (Property search results)_
  
  - [ ] 16.2 Create MealPlanCard component
    - Build card with vendor info and meal plan details
    - Display meal types with icons
    - Show pricing and subscriber count
    - Add subscribe CTA button
    - _Requirements: 12.1-12.7 (Meal plan display)_
  
  - [ ] 16.3 Create AnalyticsWidget component
    - Build stat display with icon and value
    - Add trend indicator with percentage change
    - Implement loading skeleton state
    - _Requirements: 21.1-21.8 (Admin analytics), 22.1-22.9 (Super admin analytics)_

  
  - [ ] 16.4 Create FilterPanel component
    - Build collapsible filter sections
    - Implement range sliders for budget
    - Add checkbox groups for amenities
    - Create active filter chips with remove action
    - Show result count
    - _Requirements: 2.2-2.8 (Property filtering)_
  
  - [ ] 16.5 Create ChatMessage component
    - Build message bubble with role-based styling
    - Display sender avatar and timestamp
    - Add status indicators (sent/delivered/read)
    - Support image attachments with lightbox
    - _Requirements: 5.1-5.6 (Chat communication)_
  
  - [ ] 16.6 Create ReviewCard component
    - Display star rating, user info, and review text
    - Add review date and verified badge
    - Implement landlord/vendor response section
    - Add helpful votes counter
    - _Requirements: 16.1-16.7 (Reviews), 35.1-35.8 (Rating system)_

- [ ] 17. Implement notification bell component
  - Create notification dropdown with recent notifications
  - Display unread count badge
  - Implement mark as read functionality
  - Add "View All" link to full notification page
  - Connect to WebSocket for real-time updates
  - _Requirements: 28.1-28.7 (Notification system)_

- [ ] 18. Create image upload component with preview
  - Build drag-and-drop file upload
  - Show image previews before upload
  - Implement multi-image upload with ordering
  - Add progress indicators
  - Validate file types and sizes
  - _Requirements: 9.8 (Property images max 10MB), 11.7 (Maintenance images max 5MB)_

- [ ] 19. Checkpoint - Verify UI components work correctly
  - Test all components in isolation (Storybook optional)
  - Verify responsive behavior on mobile/tablet/desktop
  - Confirm accessibility (keyboard navigation, ARIA labels)
  - Test image upload component with various file types



### Phase 4: Public Pages and Property Features

- [ ] 20. Build landing page
  - [ ] 20.1 Create hero section with search
    - Build hero section with background image
    - Implement search form with 4 inputs (Location, Property Type, Budget, Food Required)
    - Add headline and CTA buttons
    - Make fully responsive
    - _Requirements: 1.1 (Hero section with search), 29.1 (Responsive design)_
  
  - [ ] 20.2 Create popular categories section
    - Display 5 category cards (Student Housing, PG, Apartments, Family Homes, Food Included)
    - Add hover effects and animations
    - Make responsive (5 cols desktop, 3 tablet, 2 mobile)
    - _Requirements: 1.2 (Popular categories)_
  
  - [ ] 20.3 Implement featured properties section
    - Fetch and display featured properties
    - Show verification badges
    - Create 3-column grid (responsive)
    - Add "View All Properties" button
    - _Requirements: 1.3 (Featured properties with trust badges)_
  
  - [ ] 20.4 Build "Why Choose Us" section
    - Create 4-column layout with icons and descriptions
    - Make responsive
    - _Requirements: 1.4 (Why Choose Us section)_
  
  - [ ] 20.5 Add testimonials carousel
    - Implement auto-rotating carousel (5 seconds)
    - Show 3 visible cards on desktop
    - Display user avatar, name, role, rating, quote
    - _Requirements: 1.5 (Testimonials)_

- [ ] 21. Implement property search and listing
  - [ ] 21.1 Create /api/properties endpoint with filtering
    - Implement GET endpoint with query parameter support
    - Add filters: budget range, type, food available, furnished, gender, distance
    - Implement pagination (10 per page)
    - Add sorting options (price, rating, newest)
    - Return results within 2 seconds
    - _Requirements: 2.1-2.8 (Property search and filtering)_
  
  - [ ] 21.2 Build property listing page UI (/properties)
    - Create filter sidebar (collapsible on mobile)
    - Implement results grid (3 cols desktop, 2 tablet, 1 mobile)
    - Add sort dropdown and view toggle (grid/list)
    - Show results count
    - Implement pagination
    - Handle no results state
    - _Requirements: 2.1 (Display within 2 seconds), 2.8 (No results message)_


- [ ] 22. Create property details page
  - [ ] 22.1 Implement /api/properties/[id] endpoint
    - Create GET endpoint for single property
    - Include all related data (images, amenities, nearby places, reviews)
    - Increment view count
    - _Requirements: 3.1-3.8 (Property details)_
  
  - [ ] 22.2 Build property details page UI (/properties/[id])
    - Create image gallery with lightbox (main image + thumbnails)
    - Display all property information
    - Show landlord info card with contact and chat buttons
    - Display amenities grid with icons
    - Show nearby places with categories
    - Implement reviews section with pagination
    - Add verification badge display
    - _Requirements: 3.1-3.8 (All property detail requirements)_
  
  - [ ] 22.3 Add property comparison feature
    - Create comparison state management (max 3 properties)
    - Build comparison modal/page
    - Display side-by-side property details
    - Highlight differences in amenities
    - _Requirements: 36.1-36.7 (Property comparison)_

- [ ] 23. Implement favorites and saved searches
  - [ ] 23.1 Create favorites API endpoints
    - Implement POST /api/favorites (add to favorites)
    - Implement DELETE /api/favorites/:id (remove)
    - Implement GET /api/favorites (list user favorites)
    - _Requirements: 37.1-37.3 (Favorites management)_
  
  - [ ] 23.2 Create saved searches API endpoints
    - Implement POST /api/saved-searches (save search)
    - Implement GET /api/saved-searches (list saved searches)
    - Implement DELETE /api/saved-searches/:id
    - Implement POST /api/saved-searches/:id/execute
    - Add notification job for new matching properties
    - _Requirements: 37.4-37.8 (Saved searches with notifications)_
  
  - [ ] 23.3 Build favorites and saved searches UI
    - Add favorite button to property cards
    - Create favorites page in tenant dashboard
    - Build saved search management interface
    - Show notification for new matches
    - _Requirements: 37.1-37.8 (Complete favorites feature)_

- [ ] 24. Checkpoint - Test property features
  - Verify property search with all filter combinations
  - Test property details page loads all data correctly
  - Confirm image gallery and lightbox work
  - Test favorites add/remove functionality
  - Verify saved searches execute correctly



### Phase 5: Food Vendor Features

- [ ] 25. Implement food vendor listing and details
  - [ ] 25.1 Create /api/food-vendors endpoint
    - Implement GET with filtering (location, rating, meal types)
    - Show only verified vendors
    - Return vendor with rating and subscriber count
    - _Requirements: 26.1 (Display available meal plans)_
  
  - [ ] 25.2 Build vendor listing page (/food-vendors)
    - Create vendor card grid
    - Display verification badges
    - Show ratings and subscriber counts
    - Add filter options
    - _Requirements: 26.1 (Display vendors)_
  
  - [ ] 25.3 Create vendor details page (/food-vendors/[id])
    - Display vendor profile with business info
    - Show all available meal plans
    - Display ratings and reviews
    - Add subscribe button for each meal plan
    - _Requirements: 26.2 (Display plan details)_

- [ ] 26. Implement food subscription flow
  - [ ] 26.1 Create subscription API endpoints
    - Implement POST /api/subscriptions (create subscription)
    - Implement GET /api/subscriptions (list user subscriptions)
    - Implement PUT /api/subscriptions/:id (update)
    - Implement DELETE /api/subscriptions/:id (cancel with 24hr notice)
    - Send notifications to vendor on create/cancel
    - _Requirements: 26.1-26.8 (Food subscription enrollment)_
  
  - [ ] 26.2 Build multi-step subscription flow UI
    - Create vendor browse page
    - Build plan selection interface
    - Implement customization form (start date, address, dietary preferences)
    - Add payment gateway integration
    - Show success confirmation
    - _Requirements: 26.1-26.8 (Complete subscription flow)_
  
  - [ ] 26.3 Create subscription management UI in tenant dashboard
    - Display active subscriptions with vendor and plan info
    - Show subscription expiry dates
    - Add cancel subscription functionality
    - Send expiry notifications (3 days before)
    - _Requirements: 8.2 (Active subscription details), 13.8 (Expiry notifications)_


- [ ] 27. Build food vendor dashboard
  - [ ] 27.1 Create meal plan management API
    - Implement POST /api/food-vendors/:id/meal-plans (create plan)
    - Implement PUT /api/meal-plans/:id (update)
    - Implement DELETE /api/meal-plans/:id
    - Implement GET /api/food-vendors/:id/meal-plans
    - _Requirements: 12.1-12.7 (Meal plan management)_
  
  - [ ] 27.2 Build meal plan CRUD interface
    - Create meal plan creation form
    - Build meal plan listing page
    - Implement edit and delete functionality
    - Add active/inactive toggle
    - _Requirements: 12.1-12.7 (Meal plan management)_
  
  - [ ] 27.3 Create daily menu management
    - Implement POST /api/food-vendors/:id/menus (create menu)
    - Implement PUT /api/daily-menus/:id (update)
    - Implement GET /api/food-vendors/:id/menus (list menus)
    - Build calendar view for menu planning
    - Add menu image upload
    - Restrict edits to 24 hours before date
    - Send notification to subscribers on publish
    - _Requirements: 14.1-14.6 (Daily menu management)_
  
  - [ ] 27.4 Implement order management for vendors
    - Create GET /api/food-vendors/:id/orders endpoint
    - Implement PUT /api/orders/:id/status (update status)
    - Build daily orders table/list
    - Add status update dropdown per order
    - Send notification on status change (within 2 min)
    - _Requirements: 13.4-13.6 (Order tracking and updates)_
  
  - [ ] 27.5 Create vendor financial dashboard
    - Implement GET /api/food-vendors/:id/financials
    - Display monthly revenue and breakdown by plan
    - Show active subscriber count
    - List pending payments
    - Generate monthly reports (PDF export)
    - _Requirements: 15.1-15.7 (Vendor financial tracking)_

- [ ] 28. Checkpoint - Test food vendor features
  - Verify vendors can create and manage meal plans
  - Test subscription flow from tenant perspective
  - Confirm daily menu management works
  - Test order status updates and notifications
  - Verify financial reports generate correctly



### Phase 6: Visit Booking and Maintenance

- [ ] 29. Implement visit booking system
  - [ ] 29.1 Create visit booking API endpoints
    - Implement POST /api/visits (create booking)
    - Implement GET /api/visits (list user bookings)
    - Implement GET /api/visits/:id (get details)
    - Implement DELETE /api/visits/:id (cancel with 2hr notice)
    - Implement POST /api/visits/:id/confirm (landlord confirms)
    - Implement POST /api/visits/:id/complete (mark completed)
    - Send notifications within 1 minute on create/respond
    - _Requirements: 4.1-4.6 (Visit booking management)_
  
  - [ ] 29.2 Build visit booking flow UI for tenants
    - Create date picker with available dates
    - Build time slot selector
    - Add optional message input
    - Show booking confirmation
    - Display booking status in tenant dashboard
    - _Requirements: 4.1 (Capture date/time), 4.4 (Display in dashboard)_
  
  - [ ] 29.3 Build visit request management for landlords
    - Display pending visit requests in landlord dashboard
    - Show tenant contact information
    - Add accept/decline buttons with response input
    - Update booking status
    - _Requirements: 9.6-9.7 (Display and respond to visit requests)_

- [ ] 30. Implement property availability calendar
  - [ ] 30.1 Create availability API endpoints
    - Implement POST /api/properties/:id/availability (set dates)
    - Implement GET /api/properties/:id/availability (get calendar)
    - Support marking dates as available/unavailable
    - Prevent bookings on unavailable dates
    - _Requirements: 38.1-38.7 (Availability calendar)_
  
  - [ ] 30.2 Build calendar UI for landlords
    - Create calendar view with month navigation
    - Allow clicking dates to toggle availability
    - Support recurring patterns (weekdays/weekends)
    - Show booked dates with tenant info
    - _Requirements: 38.1-38.7 (Calendar management)_


- [ ] 31. Implement maintenance request system
  - [ ] 31.1 Create maintenance API endpoints
    - Implement POST /api/maintenance (create request)
    - Implement GET /api/maintenance (list requests by user/property)
    - Implement GET /api/maintenance/:id (get details)
    - Implement PUT /api/maintenance/:id (update status)
    - Implement POST /api/maintenance/:id/notes (add landlord notes)
    - Implement POST /api/maintenance/:id/images (upload images)
    - Send notifications within 1 minute on create/update
    - _Requirements: 11.1-11.7 (Maintenance request handling)_
  
  - [ ] 31.2 Build maintenance request form for tenants
    - Create form with title, description, category, urgency
    - Add image upload (max 5 images)
    - Show form validation
    - Display submission confirmation
    - _Requirements: 8.6 (Submit from dashboard)_
  
  - [ ] 31.3 Build maintenance management for landlords
    - Display all maintenance requests with status filters
    - Show urgency level with visual indicators
    - Add status update dropdown (Pending/In Progress/Resolved)
    - Implement notes/comments section
    - Display attached images
    - _Requirements: 11.2-11.7 (Landlord maintenance handling)_

- [ ] 32. Checkpoint - Test booking and maintenance features
  - Verify visit booking flow end-to-end
  - Test availability calendar functionality
  - Confirm maintenance requests create and update correctly
  - Verify all notifications send within required timeframes
  - Test image uploads for maintenance requests



### Phase 7: Landlord Property Management

- [ ] 33. Create property listing management for landlords
  - [ ] 33.1 Implement property CRUD API endpoints
    - Create POST /api/properties (create property)
    - Create PUT /api/properties/:id (update property)
    - Create DELETE /api/properties/:id (delete property)
    - Create GET /api/properties (landlord's properties)
    - Validate image count (max 20 images)
    - Create verification request automatically on submit
    - _Requirements: 9.2-9.4 (Property CRUD), 9.8-9.9 (Image limits)_
  
  - [ ] 33.2 Build add/edit property form
    - Create multi-section form (details, location, amenities, pricing, images)
    - Add image upload with drag-and-drop
    - Implement amenity selection
    - Add nearby places input
    - Show form validation
    - Support draft saving
    - _Requirements: 9.2 (Add property with all details)_
  
  - [ ] 33.3 Build property listing management page
    - Display all landlord properties in grid/list
    - Show property status badges (Draft, Pending Verification, Active, Occupied)
    - Add quick action buttons (Edit, View, Manage Tenants, Calendar)
    - Display property metrics (views, inquiries, visit requests)
    - _Requirements: 9.1 (Display all owned properties), 9.3-9.4 (Edit and status management)_
  
  - [ ] 33.4 Create property analytics view
    - Show view count trends
    - Display inquiry and booking metrics
    - Show occupancy history
    - _Requirements: Dashboard analytics needs_

- [ ] 34. Implement landlord financial reporting
  - [ ] 34.1 Create financial API endpoints
    - Implement GET /api/landlord/financials
    - Calculate total monthly income across properties
    - Get income breakdown by property
    - List pending and completed payments
    - _Requirements: 10.1-10.4 (Financial reporting)_
  
  - [ ] 34.2 Build financial dashboard UI
    - Display total monthly rental income
    - Show income breakdown by property
    - Create payment history table
    - List pending rent with due dates
    - Add year-to-date statistics
    - Implement PDF report generation
    - _Requirements: 10.1-10.7 (Complete financial reporting)_


- [ ] 35. Implement document management
  - [ ] 35.1 Create document API endpoints
    - Implement POST /api/documents (upload document)
    - Implement GET /api/documents (list documents)
    - Implement GET /api/documents/:id (download)
    - Implement DELETE /api/documents/:id (delete)
    - Implement POST /api/documents/:id/share (share with user)
    - Encrypt documents at rest
    - _Requirements: 39.1-39.8 (Document management)_
  
  - [ ] 35.2 Build document management UI
    - Create document upload interface
    - Organize documents by property and tenant
    - Display document list with metadata
    - Add download and delete actions
    - Implement sharing with tenants
    - _Requirements: 39.3-39.7 (Document organization and management)_

- [ ] 36. Build landlord dashboard
  - Create dashboard layout with sidebar navigation
  - Implement property portfolio overview with metrics
  - Display recent activity feed (visit requests, applications, maintenance, payments)
  - Show quick stat widgets (Total Properties, Occupied Units, Vacant Units, Monthly Revenue)
  - Add "+ Add Property" prominent button
  - _Requirements: 9.1 (Dashboard with all properties)_

- [ ] 37. Checkpoint - Test landlord features
  - Verify property CRUD operations work correctly
  - Test image uploads (up to 20 images)
  - Confirm financial reports display accurately
  - Test document upload and sharing
  - Verify dashboard displays all relevant data



### Phase 8: Real-Time Features (Chat and Notifications)

- [ ] 38. Set up WebSocket server with Socket.io
  - [ ] 38.1 Install and configure Socket.io
    - Install socket.io and socket.io-client
    - Create Socket.io server instance
    - Set up connection authentication
    - Configure CORS for WebSocket connections
    - _Requirements: 5.1 (Real-time chat), 28.1 (Real-time notifications)_
  
  - [ ] 38.2 Implement Socket.io room management
    - Create room join/leave logic for conversations
    - Implement user presence tracking
    - Set up event handlers for messages
    - _Requirements: 5.1 (Chat sessions)_

- [ ] 39. Implement chat system
  - [ ] 39.1 Create chat API endpoints
    - Implement GET /api/chat/conversations (list user conversations)
    - Implement POST /api/chat/conversations (create conversation)
    - Implement GET /api/chat/conversations/:id (get messages)
    - Implement POST /api/chat/conversations/:id/messages (send message)
    - Implement PUT /api/chat/messages/:id/read (mark as read)
    - Implement POST /api/chat/messages/:id/attachments (upload image)
    - _Requirements: 5.1-5.6 (Chat system)_
  
  - [ ] 39.2 Build real-time chat UI
    - Create three-column chat layout (conversations, active chat, contact info)
    - Implement conversation list with search
    - Build message display area with grouping by date
    - Create message input with auto-expanding textarea
    - Add image attachment support (max 5MB)
    - Show typing indicators
    - Display message status (sent/delivered/read)
    - _Requirements: 5.1-5.6 (Complete chat interface)_
  
  - [ ] 39.3 Implement chat WebSocket events
    - Emit message:sent event on new message
    - Listen for message:received event
    - Emit message:read event when viewing
    - Update UI in real-time on events
    - Handle offline message delivery
    - _Requirements: 5.2 (Deliver within 2 seconds), 5.3 (Message status)_


- [ ] 40. Implement notification system
  - [ ] 40.1 Create notification API endpoints
    - Implement GET /api/notifications (get user notifications)
    - Implement GET /api/notifications/unread/count (unread count)
    - Implement PUT /api/notifications/:id/read (mark as read)
    - Implement PUT /api/notifications/read-all (mark all read)
    - Implement PUT /api/notifications/preferences (update settings)
    - Implement DELETE /api/notifications/:id (delete notification)
    - _Requirements: 28.2-28.7 (Notification management)_
  
  - [ ] 40.2 Create notification generation service
    - Build notification creation helper for all event types
    - Implement email sending for critical notifications
    - Create notification templates for each type
    - Store notifications for 30 days
    - _Requirements: 28.1 (Email notifications), 28.5 (30-day retention)_
  
  - [ ] 40.3 Build in-app notification center
    - Create notification dropdown in header
    - Display unread count badge
    - Show recent notifications with icons
    - Add "Mark all as read" action
    - Link to full notification page
    - _Requirements: 28.2-28.4 (In-app notifications and read status)_
  
  - [ ] 40.4 Implement WebSocket notification delivery
    - Emit notification:new event on creation
    - Listen for events in client
    - Update notification count in real-time
    - Show toast for important notifications
    - _Requirements: Real-time notification delivery_
  
  - [ ] 40.5 Build notification preferences page
    - Create settings form with email/in-app toggles per type
    - Save preferences to user profile
    - Apply preferences immediately
    - _Requirements: 28.6-28.7 (Notification preferences)_

- [ ] 41. Checkpoint - Test real-time features
  - Verify chat messages send and receive in real-time
  - Test message status updates (sent/delivered/read)
  - Confirm image attachments work in chat
  - Test notification delivery across different event types
  - Verify notification preferences apply correctly
  - Test WebSocket reconnection on network issues



### Phase 9: Payment Integration

- [ ] 42. Integrate Razorpay payment gateway
  - [ ] 42.1 Set up Razorpay integration
    - Install razorpay SDK
    - Configure API keys (test and production)
    - Create Razorpay client instance
    - _Requirements: 27.1-27.8 (Payment processing)_
  
  - [ ] 42.2 Create payment API endpoints
    - Implement POST /api/payments (create payment intent)
    - Implement POST /api/payments/:id/verify (verify payment)
    - Implement GET /api/payments (payment history)
    - Implement GET /api/payments/:id (payment details)
    - Implement GET /api/payments/:id/receipt (download receipt)
    - Implement POST /api/payments/webhook (Razorpay webhook)
    - _Requirements: 27.1-27.8 (Complete payment flow)_
  
  - [ ] 42.3 Build payment flow UI
    - Create payment method selection (UPI, Card, Net Banking)
    - Implement Razorpay checkout integration
    - Show amount breakdown before payment
    - Display payment processing state
    - Handle payment success/failure
    - Generate and display receipt
    - _Requirements: 27.2-27.4 (Payment gateway and feedback)_
  
  - [ ] 42.4 Implement payment notifications and receipts
    - Send email confirmation within 5 minutes on success
    - Send notification to landlord/vendor within 5 minutes
    - Generate PDF receipts
    - Store payment records with transaction IDs
    - _Requirements: 27.5-27.7 (Confirmations and receipts)_
  
  - [ ] 42.5 Handle payment webhooks and reconciliation
    - Implement webhook signature verification
    - Handle payment.success events
    - Handle payment.failed events
    - Update payment status in database
    - Retry failed webhook processing
    - _Requirements: 27.3-27.4 (Payment completion and failure)_


- [ ] 43. Build payment management interfaces
  - [ ] 43.1 Create payment history for tenants
    - Display all payment transactions with filters
    - Show payment status and details
    - Add download receipt button per payment
    - Filter by type (rent/food subscription) and date range
    - _Requirements: 8.3 (Payment history), 27.8 (Download receipts)_
  
  - [ ] 43.2 Display pending payments for tenants
    - Show current rent due with amount and due date
    - Add "Pay Now" button linking to payment flow
    - Display upcoming subscription renewals
    - _Requirements: 8.1 (Current rent due)_
  
  - [ ] 43.3 Integrate payments in landlord/vendor dashboards
    - Show received payments in financial reports
    - Display payment notifications in activity feed
    - Link payments to specific properties/subscriptions
    - _Requirements: 10.3 (Payment history), 15.3 (Revenue tracking)_

- [ ] 44. Checkpoint - Test payment integration
  - Verify Razorpay test mode transactions work
  - Test payment flow for rent and subscriptions
  - Confirm webhooks process correctly
  - Test receipt generation and download
  - Verify email notifications send within 5 minutes
  - Test payment failure handling



### Phase 10: Reviews and Ratings

- [ ] 45. Implement review system
  - [ ] 45.1 Create review API endpoints
    - Implement POST /api/properties/:id/reviews (submit property review)
    - Implement POST /api/food-vendors/:id/reviews (submit vendor review)
    - Implement GET /api/properties/:id/reviews (get property reviews)
    - Implement GET /api/food-vendors/:id/reviews (get vendor reviews)
    - Implement POST /api/reviews/:id/response (landlord/vendor response)
    - Implement PUT /api/reviews/:id (edit review within 7 days)
    - Validate tenant has active/past rental or subscription
    - Prevent multiple reviews for same entity
    - Calculate and update average ratings
    - _Requirements: 35.1-35.8 (Tenant reviews), 16.1-16.7 (Vendor reviews)_
  
  - [ ] 45.2 Build review submission form
    - Create star rating selector (1-5)
    - Add title and content inputs (20-500 characters)
    - Implement image upload (optional)
    - Show form validation
    - Display submission confirmation
    - _Requirements: 35.2-35.3 (Rating and review text)_
  
  - [ ] 45.3 Build review display components
    - Create review list with pagination
    - Display star rating, reviewer name, and date
    - Show verified badge for confirmed rentals/subscriptions
    - Display landlord/vendor response if present
    - Show average rating calculation
    - _Requirements: 35.4-35.6 (Review display), 16.2-16.4 (Rating and details)_
  
  - [ ] 45.4 Implement review response interface
    - Create response form for landlords/vendors
    - Allow one response per review
    - Display response under review
    - Send notification to reviewer
    - _Requirements: 16.5 (Reply to reviews)_
  
  - [ ] 45.5 Add review editing functionality
    - Allow review edits within 7 days
    - Preserve original submission date
    - Show "edited" indicator
    - _Requirements: 35.8 (Edit within 7 days)_

- [ ] 46. Checkpoint - Test review system
  - Verify only eligible tenants can submit reviews
  - Test review submission for properties and vendors
  - Confirm average rating calculations
  - Test review responses from landlords/vendors
  - Verify edit functionality within 7-day window
  - Confirm duplicate review prevention works



### Phase 11: Tenant Dashboard and Roommate Finder

- [ ] 47. Build tenant dashboard
  - Create tenant dashboard layout
  - Display quick stat widgets (Current Rent Due, Active Subscription, Upcoming Visits, Unread Messages)
  - Show recent payments table (last 5 transactions)
  - Display maintenance requests list
  - Show saved properties carousel
  - Add recommended properties based on search history
  - Implement sidebar navigation for all tenant features
  - _Requirements: 8.1-8.7 (Complete tenant dashboard)_

- [ ] 48. Implement roommate finder feature
  - [ ] 48.1 Create roommate profile API endpoints
    - Implement POST /api/roommate-profiles (create profile)
    - Implement GET /api/roommate-profiles (browse profiles with filters)
    - Implement GET /api/roommate-profiles/:id (get profile)
    - Implement PUT /api/roommate-profiles/:id (update profile)
    - Implement DELETE /api/roommate-profiles/:id (delete profile)
    - _Requirements: 34.1-34.8 (Roommate finder)_
  
  - [ ] 48.2 Create roommate connection API endpoints
    - Implement POST /api/roommate-connections (send request)
    - Implement PUT /api/roommate-connections/:id/accept (accept)
    - Implement PUT /api/roommate-connections/:id/decline (decline)
    - Implement GET /api/roommate-connections (get connections)
    - Send notification within 1 minute on request/response
    - Enable chat on accepted connection
    - _Requirements: 34.4-34.7 (Connection management)_
  
  - [ ] 48.3 Build roommate profile creation/edit form
    - Create form with bio, age, occupation, preferences
    - Add budget range and location selectors
    - Implement lifestyle preference inputs
    - Add interests tag selection
    - Include profile photo upload
    - _Requirements: 34.1 (Profile with all preferences)_
  
  - [ ] 48.4 Build roommate browsing interface
    - Create filter sidebar (gender, budget, location, lifestyle)
    - Display profile cards with key information
    - Show compatibility score (if implemented)
    - Add "Send Request" button per profile
    - _Requirements: 34.2-34.3 (Browse and filter)_
  
  - [ ] 48.5 Create connection management UI
    - Build tabs for Received and Sent requests
    - Display request cards with profile info
    - Add Accept/Decline buttons for received requests
    - Show status for sent requests
    - Display connected roommates with chat buttons
    - _Requirements: 34.5-34.7 (Request handling), 34.8 (Status display)_

- [ ] 49. Checkpoint - Test tenant features
  - Verify tenant dashboard displays all widgets correctly
  - Test roommate profile creation and editing
  - Confirm roommate browsing with filters works
  - Test connection request flow end-to-end
  - Verify chat enables on accepted connections



### Phase 12: Admin Verification and Content Management

- [ ] 50. Implement property and vendor verification
  - [ ] 50.1 Create verification API endpoints
    - Implement GET /api/admin/verifications (get queue with filters)
    - Implement GET /api/admin/verifications/:id (get details)
    - Implement PUT /api/admin/verifications/:id/approve (approve)
    - Implement PUT /api/admin/verifications/:id/reject (reject with reason)
    - Add trust badge within 1 minute on approval
    - Send notification within 1 minute on approval/rejection
    - _Requirements: 17.1-17.8 (Property verification), 18.1-18.7 (Vendor verification)_
  
  - [ ] 50.2 Build verification queue UI
    - Create tabs for Property and Vendor verifications
    - Display pending items in table/list
    - Show submission date and submitter info
    - Add "Review" button opening detail modal
    - _Requirements: 17.1 (Display pending queue), 18.1 (Display vendor queue)_
  
  - [ ] 50.3 Build verification review interface
    - Create modal/page showing all submission details
    - Display uploaded documents with viewer
    - Show property/vendor information
    - Add Approve and Reject buttons
    - Implement rejection reason input
    - _Requirements: 17.2-17.4 (Review and approve/reject), 18.2-18.4 (Vendor review)_

- [ ] 51. Implement complaint management
  - [ ] 51.1 Create complaint API endpoints
    - Implement POST /api/complaints (submit complaint)
    - Implement GET /api/admin/complaints (list with filters)
    - Implement GET /api/admin/complaints/:id (get details)
    - Implement PUT /api/admin/complaints/:id/status (update status)
    - Implement POST /api/admin/complaints/:id/notes (add notes)
    - Implement POST /api/admin/complaints/:id/escalate (escalate)
    - Send notification within 1 minute on resolution
    - Calculate resolution time
    - _Requirements: 19.1-19.8 (Complaint management)_
  
  - [ ] 51.2 Build complaint submission form
    - Create form with category selector
    - Add subject and description inputs
    - Allow optional entity linking (property/vendor/user)
    - Show submission confirmation
    - _Requirements: Users submitting complaints_

  
  - [ ] 51.3 Build complaint management interface for admins
    - Display all complaints with status filters
    - Add category filters
    - Show complaint details in expandable cards
    - Implement status update dropdown
    - Add resolution notes input
    - Show escalation button
    - Display resolution time
    - _Requirements: 19.2-19.8 (Complete complaint handling)_

- [ ] 52. Implement content management for admins
  - [ ] 52.1 Create content management API endpoints
    - Implement PUT /api/admin/content/landing (update landing page)
    - Implement POST /api/admin/content/testimonials (manage testimonials)
    - Implement PUT /api/admin/content/featured (feature properties)
    - Implement POST /api/admin/content/announcements (create)
    - Implement PUT /api/admin/content/faq (manage FAQs)
    - _Requirements: 20.1-20.7 (Content management)_
  
  - [ ] 52.2 Build content management UI
    - Create landing page content editor
    - Build testimonial management interface
    - Implement featured property selector
    - Create announcement creation form with rich text editor
    - Build FAQ management interface
    - _Requirements: 20.1-20.6 (Edit all content types)_
  
  - [ ] 52.3 Implement announcement broadcasting
    - Display announcements on user dashboards
    - Show announcement banner when published
    - Mark announcements as read
    - _Requirements: 20.5 (Display to all users)_

- [ ] 53. Build admin dashboard
  - Create admin dashboard layout
  - Display analytics overview (Total Users, Properties, Verified Vendors, Open Complaints)
  - Show verification queue counts
  - Display recent complaints
  - Add quick links to all admin functions
  - _Requirements: 21.1-21.8 (Admin analytics)_

- [ ] 54. Checkpoint - Test admin features
  - Verify property and vendor verification flows
  - Test complaint submission and management
  - Confirm content management updates reflect on site
  - Test announcement broadcasting
  - Verify all admin dashboard metrics display correctly



### Phase 13: Super Admin Features

- [ ] 55. Implement platform analytics for super admin
  - [ ] 55.1 Create analytics API endpoints
    - Implement GET /api/super-admin/analytics (comprehensive metrics)
    - Implement GET /api/super-admin/analytics/export (export data)
    - Calculate total platform revenue
    - Generate revenue trends (12 months)
    - Calculate user growth trends
    - Get property listing trends
    - Calculate average occupancy rate
    - Get top performing properties and vendors
    - _Requirements: 22.1-22.9 (Platform analytics)_
  
  - [ ] 55.2 Build analytics dashboard UI
    - Display KPI grid (Total Revenue, Total Users, Occupancy Rate, Avg Transaction)
    - Create revenue trend line chart
    - Build user growth area chart
    - Show property and subscription trends
    - Add interactive date range filters
    - Display top performers lists
    - Implement CSV export functionality
    - _Requirements: 22.1-22.9 (Complete analytics display)_

- [ ] 56. Implement admin user management
  - [ ] 56.1 Create admin management API endpoints
    - Implement GET /api/super-admin/admins (list all admins)
    - Implement POST /api/super-admin/admins (create admin)
    - Implement PUT /api/super-admin/admins/:id (update admin)
    - Implement PUT /api/super-admin/admins/:id/deactivate
    - Implement PUT /api/super-admin/admins/:id/activate
    - Prevent deactivated admins from logging in
    - Track last login dates
    - _Requirements: 23.1-23.8 (Admin management)_
  
  - [ ] 56.2 Build admin management UI
    - Display admin list in table format
    - Show status badges (Active/Inactive)
    - Display last login dates
    - Add "Create Admin" button and form
    - Implement activate/deactivate actions
    - Add admin activity view
    - _Requirements: 23.3-23.8 (Admin account management)_


- [ ] 57. Implement audit log system
  - [ ] 57.1 Create audit logging infrastructure
    - Build audit log creation service
    - Log all verification actions with admin ID and timestamp
    - Log all admin account changes with super admin ID
    - Log all content changes with admin ID
    - Log all complaint resolutions with admin ID
    - Store logs for minimum 2 years
    - _Requirements: 24.1-24.6 (Audit logging)_
  
  - [ ] 57.2 Create audit log API endpoints
    - Implement GET /api/super-admin/audit-logs (list with filters)
    - Implement GET /api/super-admin/audit-logs/export (CSV export)
    - Add filters for action type and date range
    - _Requirements: 24.5 (Display with filters), 24.7 (Export)_
  
  - [ ] 57.3 Build audit log viewer UI
    - Display logs in searchable table
    - Show timestamp, admin, action type, entity
    - Implement filtering by action type and date
    - Add CSV export button
    - Show detailed changes in modal
    - _Requirements: 24.5-24.7 (Display and export)_

- [ ] 58. Implement security center
  - [ ] 58.1 Create security event logging
    - Log all failed login attempts with username, IP, timestamp
    - Log password reset requests
    - Implement automatic IP blocking (5 failures in 10 minutes)
    - Auto-unblock after 30 minutes
    - _Requirements: 25.1-25.2 (Failed logins and blocking)_
  
  - [ ] 58.2 Create security API endpoints
    - Implement GET /api/super-admin/security/events
    - Implement GET /api/super-admin/security/blocked-ips
    - Implement POST /api/super-admin/security/block-ip
    - Implement DELETE /api/super-admin/security/blocked-ips/:id
    - Implement GET /api/super-admin/security/sessions
    - Implement DELETE /api/super-admin/security/sessions/:id
    - _Requirements: 25.3-25.7 (Security monitoring)_
  
  - [ ] 58.3 Build security center UI
    - Display security events with filters
    - Show failed login attempts table
    - Display blocked IPs list with unblock action
    - Create IP blocking form
    - Show active user sessions with login time and IP
    - Add session termination action
    - _Requirements: 25.3-25.7 (Complete security center)_

- [ ] 59. Build super admin dashboard
  - Create super admin dashboard layout
  - Display high-level platform metrics
  - Show revenue and user growth charts
  - Display recent admin activity
  - Add quick links to analytics, admin management, audit logs, security
  - _Requirements: 22.1-22.9 (Dashboard overview)_

- [ ] 60. Checkpoint - Test super admin features
  - Verify analytics display accurate data
  - Test admin account creation and management
  - Confirm audit logs capture all required actions
  - Test security event logging and IP blocking
  - Verify session termination works
  - Test data export functionality



### Phase 14: Referral Program and Additional Features

- [ ] 61. Implement referral program
  - [ ] 61.1 Create referral API endpoints
    - Implement GET /api/referrals (get user referral stats)
    - Implement POST /api/referrals/share (generate share links)
    - Track referral code usage during registration
    - Link new users to referrer
    - Credit rewards on first payment (10% with 500 rupee cap)
    - Apply rewards to future payments
    - _Requirements: 40.1-40.8 (Referral program)_
  
  - [ ] 61.2 Build referral UI
    - Display unique referral code in dashboard
    - Show referral statistics (total referrals, earned rewards)
    - Create share buttons (email, SMS, social media)
    - Display reward balance
    - Show reward credit history
    - _Requirements: 40.2-40.6 (Referral display and sharing)_
  
  - [ ] 61.3 Integrate referral rewards in payment flow
    - Apply available reward credits automatically
    - Show reward discount in payment breakdown
    - Update reward balance after payment
    - _Requirements: 40.7 (Apply to payments)_

- [ ] 62. Build static pages
  - [ ] 62.1 Create About Us page
    - Write company information content
    - Add mission and vision statements
    - Include team information
    - _Requirements: Supporting public pages_
  
  - [ ] 62.2 Create FAQ page
    - Organize FAQs by category
    - Implement expandable accordion sections
    - Add search functionality
    - Make admin-editable
    - _Requirements: 1.6 (FAQ link in footer), 20.6 (Admin manages FAQ)_
  
  - [ ] 62.3 Create legal pages
    - Write Terms of Service
    - Write Privacy Policy
    - Write Refund Policy
    - Ensure mobile-responsive formatting
    - _Requirements: Legal compliance_
  
  - [ ] 62.4 Create Contact page
    - Add contact form with validation
    - Display contact information
    - Show location map
    - _Requirements: 1.6 (Contact link in footer)_


- [ ] 63. Implement profile settings for all roles
  - Create unified profile settings page
  - Add profile photo upload
  - Implement name and contact info editing
  - Add password change functionality
  - Include notification preference toggles
  - Add account deactivation option
  - _Requirements: User profile management needs_

- [ ] 64. Checkpoint - Test additional features
  - Verify referral code generation and tracking
  - Test reward credits application in payments
  - Confirm all static pages render correctly
  - Test contact form submission
  - Verify profile settings update correctly



### Phase 15: SEO, Performance, and Accessibility

- [ ] 65. Implement SEO optimization
  - [ ] 65.1 Add meta tags to all pages
    - Create reusable SEO component
    - Add meta description tags (50-160 characters)
    - Add meta title tags (50-60 characters)
    - Include Open Graph tags for social sharing
    - Add Twitter Card tags
    - _Requirements: 30.1-30.3 (Meta tags and Open Graph)_
  
  - [ ] 65.2 Implement structured data markup
    - Add Schema.org markup for properties (RealEstateListing)
    - Add LocalBusiness markup for food vendors
    - Add BreadcrumbList markup
    - Validate with Google Structured Data Testing Tool
    - _Requirements: 30.8 (Schema.org structured data)_
  
  - [ ] 65.3 Generate sitemap and robots.txt
    - Create dynamic sitemap.xml with all public pages
    - Generate robots.txt with crawling directives
    - Submit sitemap to Google Search Console
    - _Requirements: 30.6-30.7 (Sitemap and robots.txt)_
  
  - [ ] 65.4 Optimize images for SEO
    - Add descriptive alt text to all images
    - Implement automatic alt text for uploaded images
    - _Requirements: 30.5 (Alt text for all images)_
  
  - [ ] 65.5 Implement semantic HTML
    - Use proper heading hierarchy (h1, h2, h3)
    - Use semantic HTML5 elements (header, nav, main, article, aside, footer)
    - Ensure proper document outline
    - _Requirements: 30.4 (Semantic HTML with heading hierarchy)_


- [ ] 66. Optimize performance
  - [ ] 66.1 Implement image optimization
    - Use Next.js Image component throughout
    - Configure automatic WebP conversion
    - Implement lazy loading for below-fold images
    - Set up responsive image sizes
    - Optimize uploaded images on server
    - _Requirements: 31.5 (Lazy loading), 29.4 (Optimized images)_
  
  - [ ] 66.2 Configure caching strategies
    - Set cache headers for static assets (7+ days)
    - Implement API response caching where appropriate
    - Configure CDN caching rules
    - _Requirements: 31.6 (Cache static assets)_
  
  - [ ] 66.3 Enable compression
    - Configure gzip or brotli compression for text assets
    - Compress API responses
    - _Requirements: 31.7 (gzip/brotli compression)_
  
  - [ ] 66.4 Optimize bundle size
    - Implement code splitting by route
    - Use dynamic imports for large components
    - Tree-shake unused dependencies
    - Analyze bundle with webpack-bundle-analyzer
    - _Requirements: Performance optimization_
  
  - [ ] 66.5 Run Lighthouse audits and optimize
    - Run Lighthouse on key pages
    - Achieve performance score of 90+ on public pages
    - Optimize based on Lighthouse recommendations
    - Test on 3G network simulation
    - _Requirements: 31.1-31.4 (Load times and performance score)_

- [ ] 67. Implement accessibility features
  - [ ] 67.1 Add keyboard navigation support
    - Ensure all interactive elements are keyboard accessible
    - Implement logical tab order
    - Add skip navigation links
    - Test navigation with keyboard only
    - _Requirements: 32.2 (Keyboard navigation)_
  
  - [ ] 67.2 Add focus indicators
    - Style focus states for all interactive elements
    - Ensure 3:1 contrast ratio for focus indicators
    - Test focus visibility
    - _Requirements: 32.3 (Focus indicators with contrast)_

  
  - [ ] 67.3 Ensure color contrast compliance
    - Verify 4.5:1 contrast ratio for normal text
    - Verify 3:1 contrast ratio for large text
    - Test with contrast checker tools
    - Fix any failing contrast combinations
    - _Requirements: 32.5-32.6 (Color contrast ratios)_
  
  - [ ] 67.4 Add ARIA labels and roles
    - Add ARIA labels to icon buttons
    - Add ARIA roles where semantic HTML isn't sufficient
    - Add ARIA live regions for dynamic content
    - Add ARIA expanded states for accordions
    - _Requirements: 32.7 (ARIA labels for interactive elements)_
  
  - [ ] 67.5 Add text alternatives
    - Ensure all images have alt text
    - Add text alternatives for icon-only buttons
    - Provide transcripts for video content
    - _Requirements: 32.4 (Text alternatives for non-text content)_
  
  - [ ] 67.6 Test text resizing
    - Ensure text can resize to 200% without loss of functionality
    - Test layout at various text sizes
    - Fix any overflow or layout issues
    - _Requirements: 32.8 (Text resize to 200%)_
  
  - [ ] 67.7 Run accessibility audits
    - Run axe DevTools on all key pages
    - Run WAVE accessibility checker
    - Test with screen reader (NVDA or JAWS)
    - Fix all critical and serious accessibility issues
    - Document any known limitations
    - _Requirements: 32.1 (WCAG 2.1 Level AA compliance)_

- [ ] 68. Ensure mobile responsiveness
  - [ ] 68.1 Test responsive layouts
    - Test all pages on viewport widths 320px to 2560px
    - Verify layouts adapt correctly at all breakpoints
    - Test on real mobile devices (iOS and Android)
    - Fix any layout issues
    - _Requirements: 29.1 (Responsive 320px-2560px)_
  
  - [ ] 68.2 Optimize touch interactions
    - Ensure minimum 44x44px tap targets
    - Add appropriate touch feedback
    - Test all interactive elements on touch devices
    - _Requirements: 29.2 (Touch-friendly 44x44px)_
  
  - [ ] 68.3 Test text readability on mobile
    - Verify text is readable without horizontal scrolling
    - Adjust font sizes for mobile if needed
    - Test on small screens (320px width)
    - _Requirements: 29.3 (No horizontal scroll)_
  
  - [ ] 68.4 Test orientation changes
    - Ensure layout adjusts within 1 second on rotation
    - Test portrait and landscape modes
    - Fix any orientation-related issues
    - _Requirements: 29.7 (Adjust layout within 1 second)_

- [ ] 69. Checkpoint - Verify SEO, performance, and accessibility
  - Run Lighthouse audits on all page types
  - Verify SEO meta tags on all pages
  - Test with screen readers
  - Confirm keyboard navigation works throughout
  - Test on multiple devices and browsers
  - Verify performance targets met (load times < 2 seconds)



### Phase 16: Security and Data Validation

- [ ] 70. Implement comprehensive data validation
  - [ ] 70.1 Create validation schemas with Zod
    - Define Zod schemas for all API endpoints
    - Validate email format with standard regex
    - Validate Indian phone numbers (10 digits)
    - Implement password strength validation (8+ chars, uppercase, lowercase, number, special)
    - _Requirements: 33.2-33.4 (Email, phone, password validation)_
  
  - [ ] 70.2 Implement client-side form validation
    - Add real-time validation feedback as users type
    - Display field-specific error messages
    - Prevent form submission with validation errors
    - Show validation state with visual indicators
    - _Requirements: 33.1 (Display errors within 1 second), 33.7 (Prevent submission)_
  
  - [ ] 70.3 Add server-side validation
    - Validate all incoming API requests with Zod
    - Return structured error responses
    - Sanitize all user input to prevent XSS
    - _Requirements: 33.8 (Sanitize input to prevent XSS)_
  
  - [ ] 70.4 Implement error handling
    - Create user-friendly error messages for all scenarios
    - Handle network errors with retry options
    - Log detailed errors on server for debugging
    - Display generic errors for server failures
    - _Requirements: 33.5-33.6 (Network and server error handling)_

- [ ] 71. Implement security measures
  - [ ] 71.1 Add CSRF protection
    - Implement CSRF tokens for all state-changing operations
    - Validate tokens on server
    - _Requirements: Security best practices_
  
  - [ ] 71.2 Implement rate limiting
    - Add rate limiting to API endpoints
    - Protect authentication endpoints from brute force
    - Limit file uploads per user
    - _Requirements: Security best practices_
  
  - [ ] 71.3 Secure file uploads
    - Validate file types before upload
    - Enforce file size limits
    - Scan uploaded files for malware
    - Store files with generated names (not user-provided)
    - _Requirements: 9.8 (Image size limits), 11.7 (Maintenance image limits)_

  
  - [ ] 71.4 Implement SQL injection prevention
    - Use Prisma parameterized queries throughout
    - Never concatenate user input into SQL
    - Validate and sanitize all database inputs
    - _Requirements: Security best practices_
  
  - [ ] 71.5 Add security headers
    - Configure Content-Security-Policy headers
    - Add X-Frame-Options, X-Content-Type-Options
    - Enable Strict-Transport-Security (HSTS)
    - _Requirements: Security best practices_
  
  - [ ] 71.6 Implement document encryption
    - Encrypt sensitive documents at rest
    - Use encryption for license and certificate files
    - _Requirements: 39.8 (Encrypt documents at rest)_

- [ ] 72. Checkpoint - Test security and validation
  - Verify all forms have proper validation
  - Test XSS prevention with malicious inputs
  - Confirm CSRF protection works
  - Test rate limiting on sensitive endpoints
  - Verify file upload security measures
  - Run security audit with tools like npm audit



### Phase 17: Testing and Quality Assurance

- [ ] 73. Set up testing infrastructure
  - [ ] 73.1 Configure Jest for unit testing
    - Install and configure Jest with TypeScript
    - Set up test environment for Next.js
    - Configure code coverage reporting
    - _Requirements: Testing foundation_
  
  - [ ] 73.2 Configure React Testing Library
    - Install React Testing Library
    - Set up testing utilities
    - Create test helpers for common patterns
    - _Requirements: Component testing_
  
  - [ ] 73.3 Set up Playwright for E2E testing
    - Install and configure Playwright
    - Create test fixtures for common user scenarios
    - Set up test database for E2E tests
    - _Requirements: End-to-end testing_

- [ ] 74. Write unit tests for critical business logic
  - Write tests for authentication utilities
  - Test payment calculation logic
  - Test notification generation service
  - Test rating calculation functions
  - Test referral reward calculations
  - Aim for 80%+ code coverage on utility functions
  - _Requirements: Code quality and reliability_

- [ ] 75. Write integration tests for API endpoints
  - Test authentication endpoints (register, login, verify)
  - Test property CRUD endpoints
  - Test payment endpoints with mock gateway
  - Test notification delivery
  - Test file upload endpoints
  - _Requirements: API reliability_

- [ ] 76. Write E2E tests for critical user flows
  - Test tenant registration and property search flow
  - Test landlord property listing creation
  - Test visit booking end-to-end
  - Test food subscription flow
  - Test payment flow with mock gateway
  - Test chat message sending
  - _Requirements: User experience quality_

- [ ] 77. Perform manual testing
  - Test all user flows for each role
  - Test cross-browser compatibility (Chrome, Firefox, Safari, Edge)
  - Test on multiple devices (desktop, tablet, mobile)
  - Test error scenarios and edge cases
  - Verify all notifications send correctly
  - _Requirements: Comprehensive quality assurance_

- [ ] 78. Checkpoint - Ensure test coverage and quality
  - Verify all tests pass
  - Confirm code coverage meets targets
  - Review and fix any failing tests
  - Document known issues or limitations



### Phase 18: Deployment and DevOps

- [ ] 79. Set up production environment
  - [ ] 79.1 Configure production database
    - Set up PostgreSQL instance (AWS RDS or managed service)
    - Configure connection pooling for production
    - Set up automated backups (daily)
    - Configure database monitoring
    - _Requirements: Production infrastructure_
  
  - [ ] 79.2 Configure production file storage
    - Set up AWS S3 bucket or Cloudinary account
    - Configure CDN for media delivery
    - Set up backup strategy for uploaded files
    - _Requirements: Media storage infrastructure_
  
  - [ ] 79.3 Set up email service for production
    - Configure SendGrid or AWS SES with production credentials
    - Set up domain authentication (SPF, DKIM)
    - Configure email templates
    - Set up email deliverability monitoring
    - _Requirements: Email infrastructure_
  
  - [ ] 79.4 Configure production environment variables
    - Set all required production environment variables
    - Configure Razorpay production keys
    - Set up secure secrets management
    - _Requirements: Production configuration_

- [ ] 80. Deploy to production hosting
  - [ ] 80.1 Choose and configure hosting platform
    - Set up Vercel, AWS, or other hosting platform
    - Configure custom domain
    - Set up SSL certificates
    - Configure CDN and caching
    - _Requirements: Production hosting_
  
  - [ ] 80.2 Configure CI/CD pipeline
    - Set up GitHub Actions or similar CI/CD
    - Configure automated testing on PR
    - Set up automated deployment on merge to main
    - Configure deployment previews for PRs
    - _Requirements: Automated deployment_
  
  - [ ] 80.3 Run production database migrations
    - Execute Prisma migrations on production database
    - Seed essential data (categories, initial admin)
    - Verify database integrity
    - _Requirements: Production data setup_


- [ ] 81. Set up monitoring and logging
  - [ ] 81.1 Configure application monitoring
    - Set up application performance monitoring (New Relic, Datadog, or similar)
    - Configure error tracking (Sentry)
    - Set up uptime monitoring
    - Configure alerting for critical issues
    - _Requirements: Production monitoring_
  
  - [ ] 81.2 Set up logging infrastructure
    - Configure structured logging
    - Set up log aggregation (CloudWatch, Papertrail)
    - Configure log retention policies
    - Set up log analysis and searching
    - _Requirements: Debugging and troubleshooting_
  
  - [ ] 81.3 Configure analytics
    - Set up Google Analytics 4
    - Configure custom event tracking
    - Set up conversion tracking
    - Configure user behavior analysis
    - _Requirements: Business intelligence_

- [ ] 82. Perform production smoke tests
  - Test all critical user flows in production
  - Verify payment gateway works with real transactions
  - Test email delivery
  - Verify file uploads work
  - Test WebSocket connections
  - Confirm all integrations work correctly
  - _Requirements: Production readiness_

- [ ] 83. Create deployment documentation
  - Document deployment process
  - Create runbook for common issues
  - Document database migration procedures
  - Create environment variable documentation
  - Document rollback procedures
  - _Requirements: Operational documentation_

- [ ] 84. Final checkpoint - Production readiness
  - Verify all features work in production
  - Confirm monitoring and alerting configured
  - Test disaster recovery procedures
  - Verify backups are working
  - Review security configurations
  - Ensure all documentation complete



## Notes

### Task Organization
- Tasks are organized into 18 phases representing logical development milestones
- Each phase builds upon previous phases to ensure proper dependency management
- Checkpoint tasks are included at the end of major phases to verify progress

### Task Estimation Guidelines
- **Small (S)**: 1-4 hours - Simple components, basic API endpoints, configuration
- **Medium (M)**: 4-16 hours - Complex components, multiple related endpoints, feature sections
- **Large (L)**: 16-32 hours - Complete features, dashboard pages, major integrations
- **Extra Large (XL)**: 32+ hours - Complex systems like real-time chat, payment gateway, full phase implementation

### Implementation Priorities
1. **MVP Core** (Phases 1-6): Foundation, authentication, core UI, properties, food vendors, bookings
2. **User Features** (Phases 7-11): Landlord management, real-time features, payments, reviews, tenant features
3. **Admin Features** (Phases 12-13): Verification, content management, platform analytics
4. **Polish** (Phases 14-15): Referrals, SEO, performance, accessibility
5. **Quality & Launch** (Phases 16-18): Security, testing, deployment

### Testing Strategy
- No property-based testing tasks included (design has no Correctness Properties section)
- Unit tests focus on business logic and utility functions
- Integration tests verify API endpoint behavior
- E2E tests cover critical user journeys
- Manual testing ensures quality across browsers and devices

### Technology Decisions
- **Language**: TypeScript throughout for type safety
- **Framework**: Next.js 14+ App Router for optimal performance and developer experience
- **Database**: PostgreSQL with Prisma ORM for reliable relational data
- **Real-time**: Socket.io for chat and notifications
- **Payments**: Razorpay as primary payment gateway
- **Styling**: Tailwind CSS + ShadCN UI for rapid development and consistency

### Key Integration Points
- Razorpay for payment processing (test mode for development)
- SendGrid or AWS SES for email notifications
- AWS S3 or Cloudinary for file storage
- Socket.io for WebSocket connections
- Google Analytics for user behavior tracking

### Requirements Coverage
- All 40 requirements from requirements.md are covered
- Each task explicitly references the requirements it implements
- Cross-cutting concerns (responsive design, accessibility, security) integrated throughout


## Task Dependency Graph

```json
{
  "waves": [
    {
      "id": 0,
      "tasks": ["1", "2", "3", "6", "7"]
    },
    {
      "id": 1,
      "tasks": ["4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "4.8", "5"]
    },
    {
      "id": 2,
      "tasks": ["9.1", "9.2", "9.3", "9.4"]
    },
    {
      "id": 3,
      "tasks": ["10.1", "10.2", "10.3", "11.1", "12"]
    },
    {
      "id": 4,
      "tasks": ["11.2", "13.1", "13.2", "13.3"]
    },
    {
      "id": 5,
      "tasks": ["15.1", "15.2", "15.3"]
    },
    {
      "id": 6,
      "tasks": ["16.1", "16.2", "16.3", "16.4", "16.5", "16.6", "17", "18"]
    },
    {
      "id": 7,
      "tasks": ["20.1", "20.2", "20.3", "20.4", "20.5"]
    },
    {
      "id": 8,
      "tasks": ["21.1", "22.1"]
    },
    {
      "id": 9,
      "tasks": ["21.2", "22.2", "22.3", "23.1"]
    },
    {
      "id": 10,
      "tasks": ["23.2", "23.3"]
    },
    {
      "id": 11,
      "tasks": ["25.1", "25.2"]
    },
    {
      "id": 12,
      "tasks": ["25.3", "26.1"]
    },
    {
      "id": 13,
      "tasks": ["26.2", "26.3", "27.1"]
    },
    {
      "id": 14,
      "tasks": ["27.2", "27.3", "27.4", "27.5"]
    },
    {
      "id": 15,
      "tasks": ["29.1", "30.1", "31.1"]
    },
    {
      "id": 16,
      "tasks": ["29.2", "29.3", "30.2", "31.2", "31.3"]
    },
    {
      "id": 17,
      "tasks": ["33.1", "34.1"]
    },
    {
      "id": 18,
      "tasks": ["33.2", "33.3", "33.4", "34.2", "35.1"]
    },
    {
      "id": 19,
      "tasks": ["35.2", "36"]
    },
    {
      "id": 20,
      "tasks": ["38.1", "38.2"]
    },
    {
      "id": 21,
      "tasks": ["39.1", "40.1"]
    },
    {
      "id": 22,
      "tasks": ["39.2", "39.3", "40.2", "40.3", "40.4", "40.5"]
    },
    {
      "id": 23,
      "tasks": ["42.1", "42.2"]
    },
    {
      "id": 24,
      "tasks": ["42.3", "42.4", "42.5"]
    },
    {
      "id": 25,
      "tasks": ["43.1", "43.2", "43.3"]
    },
    {
      "id": 26,
      "tasks": ["45.1"]
    },
    {
      "id": 27,
      "tasks": ["45.2", "45.3", "45.4", "45.5"]
    },
    {
      "id": 28,
      "tasks": ["47", "48.1", "48.2"]
    },
    {
      "id": 29,
      "tasks": ["48.3", "48.4", "48.5"]
    },
    {
      "id": 30,
      "tasks": ["50.1", "51.1", "52.1"]
    },
    {
      "id": 31,
      "tasks": ["50.2", "50.3", "51.2", "51.3", "52.2", "52.3"]
    },
    {
      "id": 32,
      "tasks": ["53"]
    },
    {
      "id": 33,
      "tasks": ["55.1", "56.1", "57.1", "58.1"]
    },
    {
      "id": 34,
      "tasks": ["55.2", "56.2", "57.2", "57.3", "58.2", "58.3"]
    },
    {
      "id": 35,
      "tasks": ["59"]
    },
    {
      "id": 36,
      "tasks": ["61.1"]
    },
    {
      "id": 37,
      "tasks": ["61.2", "61.3", "62.1", "62.2", "62.3", "62.4", "63"]
    },
    {
      "id": 38,
      "tasks": ["65.1", "65.2", "65.3", "65.4", "65.5"]
    },
    {
      "id": 39,
      "tasks": ["66.1", "66.2", "66.3", "66.4", "66.5"]
    },
    {
      "id": 40,
      "tasks": ["67.1", "67.2", "67.3", "67.4", "67.5", "67.6", "67.7"]
    },
    {
      "id": 41,
      "tasks": ["68.1", "68.2", "68.3", "68.4"]
    },
    {
      "id": 42,
      "tasks": ["70.1", "70.2", "70.3", "70.4"]
    },
    {
      "id": 43,
      "tasks": ["71.1", "71.2", "71.3", "71.4", "71.5", "71.6"]
    },
    {
      "id": 44,
      "tasks": ["73.1", "73.2", "73.3"]
    },
    {
      "id": 45,
      "tasks": ["74", "75"]
    },
    {
      "id": 46,
      "tasks": ["76", "77"]
    },
    {
      "id": 47,
      "tasks": ["79.1", "79.2", "79.3", "79.4"]
    },
    {
      "id": 48,
      "tasks": ["80.1", "80.2", "80.3"]
    },
    {
      "id": 49,
      "tasks": ["81.1", "81.2", "81.3"]
    },
    {
      "id": 50,
      "tasks": ["82", "83"]
    }
  ]
}
```
