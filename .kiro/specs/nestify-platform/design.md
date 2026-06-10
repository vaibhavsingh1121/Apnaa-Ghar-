# Design Document: Nestify Platform

## Overview

### Purpose

Nestify is a comprehensive multi-role rental housing and food subscription platform designed specifically for the Meerut, Uttar Pradesh market. The platform addresses the unique needs of students and young professionals in areas surrounding LLRM Medical College and CCS University by providing an integrated solution that combines accommodation discovery with meal subscription services.

### Design Philosophy

The Nestify platform follows a **mobile-first, trust-centric** design philosophy inspired by successful platforms like Airbnb, NoBroker, MagicBricks, Zomato, and Uber. The design emphasizes:

- **Simplicity**: Clean, minimalist interfaces that reduce cognitive load and enable quick task completion
- **Trust**: Verification badges, reviews, and transparent information to build confidence
- **Speed**: Fast page loads, optimized images, and streamlined user flows
- **Accessibility**: WCAG 2.1 AA compliance ensuring platform usability for all users
- **Responsiveness**: Seamless experience across desktop, tablet, and mobile devices
- **Visual Hierarchy**: Card-based layouts with large property images and clear CTAs

### Target Users


The platform serves five distinct user roles, each with specialized needs:

1. **Tenants**: Students, working professionals, and families seeking rental housing and meal subscriptions
2. **Landlords**: Property owners managing rental listings, tenant applications, and maintenance requests
3. **Food Vendors**: Local meal service providers offering subscription-based meal plans
4. **Admins**: Platform moderators handling verification, complaints, and content management
5. **Super Admins**: Platform administrators with full system access, analytics, and security oversight

### Technical Stack

- **Framework**: Next.js 14+ with App Router for server-side rendering and optimal performance
- **Styling**: Tailwind CSS for utility-first styling and rapid UI development
- **Component Library**: ShadCN UI for accessible, customizable component primitives
- **State Management**: Zustand for global state and React Context for feature-specific state
- **Real-time Communication**: WebSockets (Socket.io) for chat and live notifications
- **Authentication**: NextAuth.js with JWT-based session management
- **Payment Integration**: Razorpay (primary) with Stripe as fallback for international transactions
- **Image Optimization**: Next.js Image component with automatic WebP conversion
- **Database**: PostgreSQL for relational data with Prisma ORM
- **File Storage**: AWS S3 or Cloudinary for images and documents
- **Email Service**: SendGrid or AWS SES for transactional emails
- **Analytics**: Google Analytics 4 with custom event tracking


## Architecture

### System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Web[Web Browser]
        Mobile[Mobile Browser]
    end
    
    subgraph "Next.js Application"
        AppRouter[App Router]
        Pages[Page Components]
        API[API Routes]
        ServerComponents[Server Components]
        ClientComponents[Client Components]
        Middleware[Auth Middleware]
    end
    
    subgraph "Services Layer"
        AuthService[Authentication Service]
        PropertyService[Property Service]
        FoodService[Food Service]
        PaymentService[Payment Service]
        NotificationService[Notification Service]
        ChatService[Chat Service]
        StorageService[Storage Service]
    end
    
    subgraph "External Services"
        Razorpay[Razorpay API]
        S3[AWS S3 / Cloudinary]
        EmailService[SendGrid / SES]
        SocketIO[Socket.io Server]
    end
    
    subgraph "Data Layer"
        PostgreSQL[(PostgreSQL Database)]
        Redis[(Redis Cache)]
    end
    
    Web --> AppRouter
    Mobile --> AppRouter
    AppRouter --> Pages
    Pages --> ServerComponents
    Pages --> ClientComponents
    AppRouter --> Middleware
    Middleware --> AuthService
    
    ClientComponents --> API
    API --> Services
    Services --> AuthService
    Services --> PropertyService
    Services --> FoodService
    Services --> PaymentService
    Services --> NotificationService
    Services --> ChatService
    Services --> StorageService
    
    PaymentService --> Razorpay
    StorageService --> S3
    NotificationService --> EmailService
    ChatService --> SocketIO
    
    Services --> PostgreSQL
    Services --> Redis
```

### Application Structure

```
nestify-platform/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   ├── register/
│   │   └── role-selection/
│   ├── (public)/
│   │   ├── page.tsx                 # Landing page
│   │   ├── properties/
│   │   │   ├── page.tsx             # Property listing
│   │   │   └── [id]/page.tsx        # Property details
│   │   └── food-vendors/
│   │       ├── page.tsx             # Vendor listing
│   │       └── [id]/page.tsx        # Vendor details
│   ├── (tenant)/
│   │   ├── dashboard/
│   │   ├── bookings/
│   │   ├── subscriptions/
│   │   ├── payments/
│   │   ├── maintenance/
│   │   ├── roommate-finder/
│   │   └── profile/
│   ├── (landlord)/
│   │   ├── dashboard/
│   │   ├── properties/
│   │   ├── tenants/
│   │   ├── visits/
│   │   ├── maintenance/
│   │   ├── financials/
│   │   └── documents/
│   ├── (food-vendor)/
│   │   ├── dashboard/
│   │   ├── meal-plans/
│   │   ├── subscribers/
│   │   ├── daily-menu/
│   │   ├── orders/
│   │   └── reviews/
│   ├── (admin)/
│   │   ├── dashboard/
│   │   ├── verifications/
│   │   ├── complaints/
│   │   ├── content/
│   │   └── analytics/
│   ├── (super-admin)/
│   │   ├── dashboard/
│   │   ├── admin-management/
│   │   ├── audit-logs/
│   │   ├── security/
│   │   └── platform-analytics/
│   ├── chat/
│   │   └── [conversationId]/
│   └── api/
│       ├── auth/
│       ├── properties/
│       ├── food-vendors/
│       ├── bookings/
│       ├── payments/
│       ├── notifications/
│       └── chat/
├── components/
│   ├── ui/                          # ShadCN UI components
│   ├── layout/                      # Layout components
│   ├── features/                    # Feature-specific components
│   └── shared/                      # Shared components
├── lib/
│   ├── db/                          # Database client and queries
│   ├── auth/                        # Authentication utilities
│   ├── validations/                 # Zod schemas
│   └── utils/                       # Utility functions
├── services/                        # Business logic services
├── types/                           # TypeScript type definitions
└── public/                          # Static assets
```


### Authentication Flow

```mermaid
sequenceDiagram
    actor User
    participant RoleSelection
    participant LoginPage
    participant NextAuth
    participant Database
    participant Dashboard
    
    User->>RoleSelection: Select role (Tenant/Landlord/etc.)
    RoleSelection->>LoginPage: Navigate with role context
    User->>LoginPage: Enter credentials
    LoginPage->>NextAuth: Authenticate with role
    NextAuth->>Database: Verify credentials & role
    Database-->>NextAuth: User data with role
    NextAuth-->>LoginPage: Session token (JWT)
    LoginPage->>Dashboard: Redirect to role-specific dashboard
    Dashboard->>NextAuth: Validate session
    NextAuth-->>Dashboard: Authorized access
```

### Real-time Communication Architecture

```mermaid
graph LR
    subgraph "Client"
        ChatUI[Chat Interface]
        NotificationUI[Notification Center]
    end
    
    subgraph "Socket.io Server"
        SocketServer[Socket Server]
        RoomManager[Room Manager]
        EventHandler[Event Handler]
    end
    
    subgraph "Backend Services"
        ChatService[Chat Service]
        NotificationService[Notification Service]
        Database[(Database)]
    end
    
    ChatUI -->|WebSocket| SocketServer
    NotificationUI -->|WebSocket| SocketServer
    SocketServer --> RoomManager
    SocketServer --> EventHandler
    EventHandler --> ChatService
    EventHandler --> NotificationService
    ChatService --> Database
    NotificationService --> Database
    Database -.->|New Message Event| EventHandler
    EventHandler -.->|Emit to Room| SocketServer
    SocketServer -.->|Push| ChatUI
    SocketServer -.->|Push| NotificationUI
```


## Components and Interfaces

### Component Library Structure

#### Core UI Components (ShadCN UI-based)

These components form the foundation of the design system:

- **Button**: Primary, secondary, outline, ghost, and destructive variants with loading states
- **Input**: Text, email, password, number inputs with validation states
- **Card**: Container component with header, content, and footer sections
- **Modal/Dialog**: Overlay components for confirmations and forms
- **Select**: Dropdown selection with search capability
- **Checkbox/Radio**: Form selection components
- **Badge**: Status indicators and tags
- **Alert**: Success, error, warning, and info message displays
- **Tabs**: Navigation component for sectioned content
- **Table**: Data table with sorting, filtering, and pagination
- **Avatar**: User profile image component with fallback
- **Skeleton**: Loading state placeholder components
- **Toast**: Temporary notification popups
- **Calendar**: Date picker for bookings and availability
- **Slider**: Range input for budget filters
- **Accordion**: Expandable content sections
- **Progress**: Progress bars and loading indicators
- **Popover**: Contextual information overlays

#### Layout Components

**Header**
- Logo and branding
- Role-based navigation menu
- Notification bell with unread count
- User profile dropdown
- Responsive hamburger menu for mobile

**Footer**
- Quick links (About, Contact, FAQ, Terms, Privacy)
- Social media links
- Copyright information
- Location-specific information

**DashboardLayout**
- Sidebar navigation (collapsible on mobile)
- Main content area
- Breadcrumb navigation
- Page header with title and actions

**AuthLayout**
- Centered card layout
- Background image or gradient
- Role selection interface
- Form container


#### Feature-Specific Components

**PropertyCard**
```typescript
interface PropertyCardProps {
  id: string;
  title: string;
  type: 'PG' | 'Apartment' | 'Student Housing' | 'Family Home';
  rent: number;
  location: string;
  images: string[];
  amenities: string[];
  verified: boolean;
  rating: number;
  reviews: number;
  foodAvailable: boolean;
  onFavorite?: () => void;
  onCompare?: () => void;
}
```
- Large featured image with image carousel overlay
- Verification badge positioned top-right
- Property type badge
- Rating stars with review count
- Key amenities icons (max 4 visible)
- Price display with "per month" label
- Location with distance indicator
- Favorite and compare action buttons
- "View Details" and "Book Visit" CTAs

**MealPlanCard**
```typescript
interface MealPlanCardProps {
  id: string;
  vendorName: string;
  vendorVerified: boolean;
  planName: string;
  price: number;
  duration: 'Daily' | 'Weekly' | 'Monthly';
  mealTypes: ('Breakfast' | 'Lunch' | 'Dinner')[];
  rating: number;
  subscriberCount: number;
  images: string[];
  onSubscribe: () => void;
}
```
- Vendor name with verification badge
- Meal plan image
- Plan name and duration
- Meal types included (icons)
- Price per duration
- Rating and subscriber count
- "Subscribe Now" CTA


**AnalyticsWidget**
```typescript
interface AnalyticsWidgetProps {
  title: string;
  value: number | string;
  change?: number; // percentage change
  trend?: 'up' | 'down' | 'neutral';
  icon?: ReactNode;
  loading?: boolean;
}
```
- Icon representing the metric
- Large value display
- Trend indicator with percentage
- Descriptive title
- Optional loading skeleton state

**ChatMessage**
```typescript
interface ChatMessageProps {
  id: string;
  senderId: string;
  content: string;
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  attachments?: { type: 'image'; url: string }[];
  isOwnMessage: boolean;
}
```
- Message bubble with role-appropriate styling
- Sender avatar (if not own message)
- Timestamp display
- Status indicator (own messages only)
- Image attachment display with lightbox
- Copy text functionality

**FilterPanel**
```typescript
interface FilterPanelProps {
  filters: FilterConfig[];
  activeFilters: Record<string, any>;
  onFilterChange: (filters: Record<string, any>) => void;
  onClearAll: () => void;
  resultCount: number;
}
```
- Collapsible filter sections
- Range sliders for budget
- Checkbox groups for amenities
- Radio groups for single-select options
- Active filter chips with remove action
- "Clear All" and "Apply" buttons
- Result count display


**MaintenanceRequestForm**
```typescript
interface MaintenanceRequestFormProps {
  propertyId: string;
  onSubmit: (data: MaintenanceRequestData) => Promise<void>;
  onCancel: () => void;
}

interface MaintenanceRequestData {
  title: string;
  description: string;
  urgency: 'Low' | 'Medium' | 'High';
  category: string;
  images?: File[];
}
```
- Title input
- Category selector
- Urgency level selector with visual indicators
- Multi-line description textarea
- Image upload with preview (max 5 images)
- Form validation with error messages
- Submit and cancel buttons

**VerificationQueue**
```typescript
interface VerificationQueueProps {
  items: VerificationItem[];
  type: 'property' | 'vendor';
  onApprove: (id: string) => Promise<void>;
  onReject: (id: string, reason: string) => Promise<void>;
}
```
- List of pending verification requests
- Quick preview card for each item
- Document viewer modal
- Approval and rejection actions
- Rejection reason input modal
- Filtering and sorting options

**PaymentGateway**
```typescript
interface PaymentGatewayProps {
  amount: number;
  paymentType: 'rent' | 'food_subscription';
  recipientId: string;
  recipientName: string;
  onSuccess: (transactionId: string) => void;
  onFailure: (error: string) => void;
}
```
- Amount display with breakdown
- Payment method selection (UPI, Card, Net Banking)
- Razorpay integration component
- Loading state during transaction
- Success/failure feedback
- Receipt generation trigger


### Page Wireframe Specifications

#### 1. Landing Page

**Desktop Layout (1920px+)**
- Full-width hero section (height: 600px)
  - Background: Gradient overlay on hero image
  - Search bar: Centered, 800px width with 4 input fields in row
  - Headline: 48px font, centered
  - Subheadline: 20px font, centered
  - CTA buttons: "Find Properties" and "Browse Food Options"

- Popular Categories section (padding: 80px vertical)
  - Grid: 5 columns, equal width
  - Cards with icon, title, property count
  - Hover effect: Scale 1.05, shadow increase

- Featured Properties section
  - Grid: 3 columns with 16px gap
  - 6 properties displayed
  - PropertyCard component
  - "View All Properties" button centered below

- Why Choose Us section
  - 4 columns with icons and descriptions
  - Icons: 64px size
  - Alternating background color for visual interest

- Testimonials section
  - Carousel with 3 visible cards
  - Auto-rotate every 5 seconds
  - User avatar, name, role, rating, quote

- Footer: Multi-column layout with links and contact info

**Tablet Layout (768px - 1024px)**
- Hero search: Stacked 2x2 grid
- Popular categories: 3 columns
- Featured properties: 2 columns
- Why Choose Us: 2 columns
- Testimonials: 2 visible cards

**Mobile Layout (320px - 767px)**
- Hero search: Stacked vertically
- Popular categories: 2 columns
- Featured properties: 1 column
- Why Choose Us: 1 column
- Testimonials: 1 visible card
- Hamburger menu navigation


#### 2. Property Listing Page

**Desktop Layout**
- Left sidebar (320px width, sticky)
  - Filter sections with expand/collapse
  - Budget range slider
  - Property type checkboxes
  - Amenities checkboxes (top 10, "Show more" expansion)
  - Food available toggle
  - Gender preference radio buttons
  - Distance from college slider
  - Active filters display with clear buttons

- Main content area (remaining width)
  - Results header with count and sort dropdown
  - View toggle: Grid (default) / List
  - Grid: 3 columns for large screens, 2 for medium
  - PropertyCard components
  - Pagination at bottom (10 per page)
  - "No results" state with suggestions

**Tablet Layout**
- Filter panel: Collapsible drawer from left
- Main content: 2-column grid
- Filter button fixed at top

**Mobile Layout**
- Filter panel: Bottom sheet modal
- Main content: Single column
- Sticky filter button at bottom of screen
- Sort and view options in top bar


#### 3. Property Details Page

**Desktop Layout**
- Image gallery section (full width, height: 500px)
  - Main image: 70% width
  - Thumbnail grid: 30% width (4 images visible)
  - Lightbox on click with navigation
  - Video player if available
  - 360° tour placeholder with "Coming Soon" badge

- Content layout: 2-column below gallery
  - Left column (65% width):
    - Property title and type badge
    - Price display (prominent)
    - Rating and review count
    - Location with map embed
    - Description (expandable if > 300 words)
    - Amenities grid with icons
    - Nearby places section with categories
    - Reviews section with pagination
  
  - Right column (35% width, sticky):
    - Landlord info card
      - Avatar, name, verification badge
      - Contact button
      - Chat button
    - Visit booking card
      - Calendar date picker
      - Time slot selector
      - "Request Visit" button
    - Property highlights summary
    - Share and favorite buttons

**Tablet Layout**
- Single column layout
- Sticky CTA bar at bottom with "Book Visit" and "Contact"

**Mobile Layout**
- Stacked vertical layout
- Image carousel full width
- Sticky bottom bar with primary CTAs
- Collapsible sections for amenities and description


#### 4. Tenant Dashboard

**Desktop Layout**
- Dashboard grid (4 columns, responsive gaps)
  - Row 1: Quick stat widgets
    - Current Rent Due (amount, due date, "Pay Now" button)
    - Active Food Subscription (vendor name, plan, expiry)
    - Upcoming Visits (count, next visit date/time)
    - Unread Messages (count, "View All" link)
  
  - Row 2: Main content sections (2 columns)
    - Recent Payments table (last 5 transactions)
      - Columns: Date, Type, Amount, Status, Receipt
      - "View All" link to full payment history
    - Maintenance Requests list
      - Card layout with status badges
      - "+ New Request" button
  
  - Row 3: Full-width sections
    - Saved Properties carousel
    - Recommended Properties based on search history

- Sidebar navigation (fixed left, 250px width)
  - Dashboard (home icon)
  - My Bookings
  - Food Subscriptions
  - Payments
  - Maintenance Requests
  - Roommate Finder
  - Favorites
  - Profile Settings
  - Logout

**Tablet Layout**
- 2-column grid for stats
- Single column for content sections
- Collapsible sidebar

**Mobile Layout**
- Stacked cards
- Bottom navigation bar
- Summary cards swipeable carousel


#### 5. Landlord Dashboard

**Desktop Layout**
- Property portfolio overview (top section)
  - Metrics row: Total Properties, Occupied Units, Vacant Units, Monthly Revenue
  - "+ Add Property" prominent button

- Properties management section
  - Tab navigation: All Properties | Active Listings | Occupied | Drafts
  - Grid view: 3 columns
  - Each property card shows:
    - Featured image
    - Title and status badge
    - Quick stats (views, inquiries, visit requests)
    - Action buttons: Edit, View, Manage Tenants, Availability Calendar
  
- Recent activity feed (right sidebar, 30% width)
  - Visit requests (with Accept/Decline buttons)
  - New tenant applications
  - Maintenance requests
  - Payment notifications
  - Real-time updates with timestamps

- Financial overview section
  - Revenue chart (monthly for current year)
  - Pending payments list
  - "Generate Report" button

**Tablet & Mobile Layout**
- Stacked sections
- Properties in 2-column grid (tablet) / 1-column (mobile)
- Activity feed as separate tab or page
- Bottom navigation


#### 6. Food Vendor Dashboard

**Desktop Layout**
- Metrics row (4 equal-width cards)
  - Active Subscribers
  - Monthly Revenue
  - Average Rating
  - Pending Orders

- Main content area (2-column layout)
  - Left column (70% width):
    - Today's orders section
      - Table with: Order ID, Subscriber Name, Meal Type, Delivery Address, Status
      - Status update dropdown per row
      - "Mark as Delivered" bulk action
    - Daily menu management
      - "+ Create Menu" button
      - Calendar view showing published menus
      - Quick edit functionality
  
  - Right column (30% width, sticky):
    - Subscriber list (scrollable)
      - Avatar, name, plan type
      - Expiry date indicator
      - Quick contact button
    - Recent reviews
      - Star rating, excerpt, timestamp
      - "Reply" button
      - Link to full reviews page

- Meal plans management (tab or separate section)
  - Card grid showing all meal plans
  - Active/Inactive toggle
  - Edit and analytics buttons per plan

**Tablet Layout**
- Single column with collapsible sections
- Orders table scrollable horizontally

**Mobile Layout**
- Stacked cards for orders
- Swipe actions for status updates
- Bottom sheet for subscriber list


#### 7. Admin Dashboard

**Desktop Layout**
- Analytics overview (top section)
  - Grid of stat cards: Total Users, Properties Listed, Verified Vendors, Open Complaints
  - Trend indicators and percentage changes

- Verification queue section (tabbed interface)
  - Tabs: Property Verifications | Vendor Verifications
  - Table with pending items:
    - Columns: ID, Submitted By, Submission Date, Type, Actions
    - "Review" button opens modal with full details and documents
    - Approve/Reject buttons with reason input for rejections

- Complaints management section
  - Filter by status: New | In Review | Resolved | Closed
  - Filter by category: Property, Food Quality, Payment, Behavior
  - Table with complaint cards:
    - Complainant name, subject, submission date, status
    - Expand to view full details and add resolution notes
    - Escalate to Super Admin button

- Content management shortcuts
  - Quick edit buttons for: Landing Page Content, Testimonials, Featured Properties, FAQs
  - Announcements creator (rich text editor)

**Tablet & Mobile Layout**
- Stacked sections
- Tables convert to card lists
- Modal sheets for detail views


#### 8. Super Admin Dashboard

**Desktop Layout**
- Platform analytics (full-width charts section)
  - Revenue trend line chart (12 months)
  - User growth area chart (12 months)
  - Interactive filters: Date range, User role, Region

- KPI grid (4 columns)
  - Total Platform Revenue
  - Total Users (breakdown by role)
  - Property Occupancy Rate
  - Average Transaction Value

- Admin management section
  - Table: Admin Name, Email, Last Login, Status (Active/Inactive)
  - Actions: View Activity, Deactivate/Activate, Edit Permissions
  - "+ Create Admin" button

- Audit logs viewer
  - Searchable and filterable table
  - Columns: Timestamp, Admin, Action Type, Entity Affected, Details
  - Export to CSV button
  - Date range filter

- Security center section
  - Failed login attempts chart
  - Blocked IPs list with unblock action
  - Active sessions table with terminate action
  - Security alerts feed

**Tablet & Mobile Layout**
- Charts stack vertically
- Tables with horizontal scroll
- Mobile: Simplified card views


#### 9. Login & Registration Flow

**Login Selection Page**
- Centered layout with role cards (5 cards in responsive grid)
- Each card contains:
  - Icon representing the role
  - Role name
  - Brief description
  - "Login as [Role]" button
- Visual hierarchy: Tenant and Landlord cards larger/prominent

**Login Pages (role-specific)**
- Split-screen layout (desktop):
  - Left: Branding, benefits specific to role, testimonial
  - Right: Login form
- Form fields: Email, Password, "Remember me" checkbox
- "Forgot Password" link
- "Login" button (full width)
- "Don't have an account? Register" link
- Social login options (Google, Facebook) for Tenants

**Registration Pages**
- Progressive disclosure multi-step form
- Step indicator at top
- Step 1: Basic info (Name, Email, Phone, Password)
- Step 2: Role-specific info
  - Tenant: Preferences (budget, property type, location)
  - Landlord: Property ownership documents upload
  - Food Vendor: Business details, license upload
- Step 3: Verification email sent confirmation
- "Back" and "Next/Submit" navigation buttons


#### 10. Chat Interface

**Desktop Layout**
- Three-column layout:
  - Left sidebar (300px): Conversation list
    - Search conversations input
    - List of conversations with:
      - Avatar
      - Name
      - Last message preview
      - Timestamp
      - Unread count badge
    - Active conversation highlighted
  
  - Center (main area): Active conversation
    - Header: Contact name, online status, info button
    - Messages area (scrollable):
      - Messages grouped by date
      - Own messages: right-aligned, primary color
      - Other messages: left-aligned, gray background
      - Timestamp shown on hover
      - Status indicators for own messages
      - Image attachments with lightbox
    - Input area (sticky bottom):
      - Text input (auto-expanding)
      - Image attachment button
      - Send button
  
  - Right sidebar (250px, toggleable): Contact info
    - Avatar and name
    - Role badge
    - Contact details
    - Shared property/subscription context
    - "Block User" option (admin only)

**Tablet Layout**
- Two-column: List and active conversation
- Contact info in modal

**Mobile Layout**
- Single view switching between list and conversation
- Back button to return to list
- Contact info in bottom sheet


#### 11. Visit Booking Flow

**Step 1: Select Date & Time**
- Property summary card (image, title, location, rent)
- Calendar component
  - Current month displayed
  - Unavailable dates grayed out
  - Selected date highlighted
- Available time slots grid
  - Morning, Afternoon, Evening sections
  - Specific time buttons (e.g., "10:00 AM", "2:00 PM")
  - Disabled state for booked slots
- "Continue" button (disabled until selection made)

**Step 2: Confirmation**
- Booking summary card:
  - Property details recap
  - Selected date and time
  - Landlord contact info
- Optional note textarea ("Message to landlord")
- Terms acceptance checkbox
- "Confirm Booking" button
- "Back to Edit" button

**Step 3: Success**
- Success icon and message
- Booking confirmation details
- Add to calendar button
- "View My Bookings" button
- "Browse More Properties" button


#### 12. Food Subscription Flow

**Step 1: Vendor Browse**
- Grid of verified food vendors
- Each vendor card shows:
  - Vendor image/logo
  - Name and verification badge
  - Average rating
  - Subscriber count
  - Starting price
  - "View Plans" button

**Step 2: Plan Selection**
- Vendor header with image, name, rating, description
- Grid of meal plans (card layout)
  - Plan name and featured image
  - Price and duration
  - Meal types included (icons)
  - "Select Plan" button
- Selected plan highlighted with checkmark
- "Continue" button

**Step 3: Customization**
- Selected plan summary
- Start date picker
- Delivery address selection/input
- Dietary preferences checkboxes (vegetarian, vegan, etc.)
- Special instructions textarea
- Price calculation display
- "Proceed to Payment" button

**Step 4: Payment**
- Order summary card
- Payment method selection (UPI, Card, Net Banking)
- Razorpay payment gateway integration
- Secure payment badge

**Step 5: Success**
- Success confirmation
- Subscription details
- First delivery date
- Download receipt button
- "View My Subscriptions" button


#### 13. Roommate Finder

**Profile Creation**
- Form sections:
  - About You: Bio, age, occupation, gender
  - Preferences: Budget range, preferred locations, property type
  - Lifestyle: Smoking, drinking, pets, night owl/early bird
  - Interests: Tags selection (e.g., "Foodie", "Fitness", "Movies")
- Profile photo upload
- "Create Profile" / "Update Profile" button

**Browse Roommates**
- Filter sidebar:
  - Gender
  - Budget range
  - Location
  - Lifestyle compatibility filters
- Results grid (card layout):
  - Profile photo
  - Name, age, occupation
  - Budget range and preferred location
  - Compatibility score (if algorithm implemented)
  - Shared interests tags
  - "Send Request" button

**Connection Requests**
- Tabs: Received | Sent
- Request cards showing:
  - Profile info
  - Request message
  - Accept/Decline buttons (received)
  - Status indicator (sent)

**Connections**
- Grid of connected roommate seekers
- "Chat" button for each connection
- Option to mark as "Found Roommate"


### User Journey Maps

#### Tenant Journey: Finding and Renting a Property

```mermaid
journey
    title Tenant Journey: Property Search to Rental
    section Discovery
      Visit landing page: 5: Tenant
      Search properties: 4: Tenant
      Apply filters: 4: Tenant
      View property listings: 5: Tenant
    section Evaluation
      Click property details: 5: Tenant
      View images and amenities: 5: Tenant
      Check location and reviews: 4: Tenant
      Compare with other properties: 4: Tenant
      Add to favorites: 5: Tenant
    section Engagement
      Contact landlord via chat: 4: Tenant
      Book property visit: 5: Tenant
      Receive confirmation: 5: Tenant
      Attend visit: 4: Tenant
    section Transaction
      Decide to rent: 5: Tenant
      Submit application: 4: Tenant
      Provide documents: 3: Tenant
      Make payment: 4: Tenant
      Receive confirmation: 5: Tenant
    section Ongoing
      Access tenant dashboard: 5: Tenant
      Submit maintenance requests: 4: Tenant
      Make monthly payments: 4: Tenant
      Leave review: 4: Tenant
```


#### Landlord Journey: Listing and Managing Property

```mermaid
journey
    title Landlord Journey: Property Listing to Tenant Management
    section Onboarding
      Register as landlord: 4: Landlord
      Upload ownership documents: 3: Landlord
      Email verification: 5: Landlord
      Wait for verification: 2: Landlord
    section Listing Creation
      Access dashboard: 5: Landlord
      Create new property: 4: Landlord
      Upload photos and videos: 4: Landlord
      Add amenities and details: 4: Landlord
      Set pricing: 5: Landlord
      Submit for verification: 4: Landlord
    section Approval Process
      Admin reviews property: 3: Landlord
      Receive approval: 5: Landlord
      Property goes live: 5: Landlord
    section Lead Management
      Receive visit requests: 5: Landlord
      Respond to inquiries: 4: Landlord
      Schedule visits: 4: Landlord
      Review applications: 4: Landlord
    section Tenancy
      Accept tenant: 5: Landlord
      Receive payments: 5: Landlord
      Handle maintenance: 3: Landlord
      View financial reports: 5: Landlord
```


#### Food Vendor Journey: Creating Meal Plans to Serving Subscribers

```mermaid
journey
    title Food Vendor Journey: Onboarding to Subscription Management
    section Onboarding
      Register as food vendor: 4: Vendor
      Upload business documents: 3: Vendor
      Provide hygiene certificates: 3: Vendor
      Wait for verification: 2: Vendor
      Receive approval: 5: Vendor
    section Menu Setup
      Access vendor dashboard: 5: Vendor
      Create meal plans: 4: Vendor
      Set pricing and duration: 4: Vendor
      Upload food images: 4: Vendor
      Publish plans: 5: Vendor
    section Subscriber Acquisition
      Tenants discover plans: 5: Vendor
      Receive subscription: 5: Vendor
      Confirm start date: 4: Vendor
    section Daily Operations
      Update daily menu: 4: Vendor
      View today's orders: 5: Vendor
      Prepare meals: 4: Vendor
      Mark orders delivered: 5: Vendor
      Receive payments: 5: Vendor
    section Growth
      View reviews and ratings: 4: Vendor
      Respond to feedback: 4: Vendor
      Analyze revenue reports: 5: Vendor
      Create new meal plans: 4: Vendor
```


#### Admin Journey: Verification and Platform Management

```mermaid
journey
    title Admin Journey: Daily Moderation Tasks
    section Login
      Access admin portal: 5: Admin
      View dashboard metrics: 5: Admin
    section Verifications
      Review property queue: 4: Admin
      Check documents: 3: Admin
      Approve/reject properties: 4: Admin
      Review vendor applications: 4: Admin
      Verify licenses: 3: Admin
      Notify applicants: 5: Admin
    section Complaint Handling
      View new complaints: 4: Admin
      Investigate issues: 3: Admin
      Contact involved parties: 4: Admin
      Resolve complaints: 4: Admin
      Close tickets: 5: Admin
    section Content Management
      Update landing page: 4: Admin
      Manage testimonials: 4: Admin
      Feature properties: 5: Admin
      Create announcements: 4: Admin
```

#### Super Admin Journey: Platform Oversight

```mermaid
journey
    title Super Admin Journey: Strategic Platform Management
    section Analytics Review
      View platform metrics: 5: SuperAdmin
      Analyze revenue trends: 5: SuperAdmin
      Check user growth: 5: SuperAdmin
      Review KPIs: 5: SuperAdmin
    section Admin Management
      Monitor admin activity: 4: SuperAdmin
      Review audit logs: 4: SuperAdmin
      Create new admin: 4: SuperAdmin
      Manage permissions: 4: SuperAdmin
    section Security Oversight
      Check security center: 4: SuperAdmin
      Review failed logins: 4: SuperAdmin
      Manage blocked IPs: 4: SuperAdmin
      Investigate alerts: 3: SuperAdmin
    section Strategic Planning
      Export analytics data: 5: SuperAdmin
      Generate reports: 5: SuperAdmin
      Make policy decisions: 4: SuperAdmin
```


### Sitemap and Navigation Hierarchy

```
Nestify Platform Sitemap

PUBLIC PAGES
├── Home (/)
├── Properties (/properties)
│   ├── Search Results (/properties?filters)
│   └── Property Details (/properties/[id])
├── Food Vendors (/food-vendors)
│   ├── Vendor Listing (/food-vendors?filters)
│   └── Vendor Details (/food-vendors/[id])
├── About (/about)
├── How It Works (/how-it-works)
├── FAQ (/faq)
├── Contact (/contact)
├── Blog (/blog)
│   └── Article (/blog/[slug])
└── Legal
    ├── Terms of Service (/terms)
    ├── Privacy Policy (/privacy)
    └── Refund Policy (/refund-policy)

AUTHENTICATION
├── Role Selection (/auth/role-selection)
├── Login (/auth/login?role=[role])
├── Register (/auth/register?role=[role])
├── Forgot Password (/auth/forgot-password)
└── Reset Password (/auth/reset-password?token=[token])

TENANT PORTAL
├── Dashboard (/tenant/dashboard)
├── Property Search (/tenant/properties)
├── My Bookings (/tenant/bookings)
├── Food Subscriptions (/tenant/subscriptions)
│   └── New Subscription (/tenant/subscriptions/new)
├── Payments (/tenant/payments)
│   └── Payment History (/tenant/payments/history)
├── Maintenance Requests (/tenant/maintenance)
│   └── New Request (/tenant/maintenance/new)
├── Roommate Finder (/tenant/roommate-finder)
│   ├── My Profile (/tenant/roommate-finder/profile)
│   ├── Browse (/tenant/roommate-finder/browse)
│   └── Connections (/tenant/roommate-finder/connections)
├── Favorites (/tenant/favorites)
├── Saved Searches (/tenant/saved-searches)
├── Profile Settings (/tenant/profile)
└── Chat (/chat/[conversationId])

LANDLORD PORTAL
├── Dashboard (/landlord/dashboard)
├── My Properties (/landlord/properties)
│   ├── Add Property (/landlord/properties/new)
│   ├── Edit Property (/landlord/properties/[id]/edit)
│   └── Property Analytics (/landlord/properties/[id]/analytics)
├── Tenants (/landlord/tenants)
│   └── Tenant Details (/landlord/tenants/[id])
├── Visit Requests (/landlord/visits)
├── Maintenance Requests (/landlord/maintenance)
│   └── Request Details (/landlord/maintenance/[id])
├── Financial Reports (/landlord/financials)
│   └── Generate Report (/landlord/financials/generate)
├── Documents (/landlord/documents)
│   └── Property Documents (/landlord/documents/property/[id])
├── Availability Calendar (/landlord/calendar)
├── Profile Settings (/landlord/profile)
└── Chat (/chat/[conversationId])

FOOD VENDOR PORTAL
├── Dashboard (/vendor/dashboard)
├── Meal Plans (/vendor/meal-plans)
│   ├── Create Plan (/vendor/meal-plans/new)
│   └── Edit Plan (/vendor/meal-plans/[id]/edit)
├── Subscribers (/vendor/subscribers)
│   └── Subscriber Details (/vendor/subscribers/[id])
├── Daily Menu (/vendor/daily-menu)
│   └── Create Menu (/vendor/daily-menu/new)
├── Orders (/vendor/orders)
│   └── Order Details (/vendor/orders/[id])
├── Reviews (/vendor/reviews)
├── Financial Reports (/vendor/financials)
├── Profile Settings (/vendor/profile)
└── Chat (/chat/[conversationId])

ADMIN PORTAL
├── Dashboard (/admin/dashboard)
├── Verifications (/admin/verifications)
│   ├── Property Verification (/admin/verifications/properties)
│   └── Vendor Verification (/admin/verifications/vendors)
├── Complaints (/admin/complaints)
│   └── Complaint Details (/admin/complaints/[id])
├── Content Management (/admin/content)
│   ├── Landing Page (/admin/content/landing)
│   ├── Testimonials (/admin/content/testimonials)
│   ├── Featured Properties (/admin/content/featured)
│   ├── Announcements (/admin/content/announcements)
│   └── FAQ Management (/admin/content/faq)
├── Analytics (/admin/analytics)
└── Profile Settings (/admin/profile)

SUPER ADMIN PORTAL
├── Dashboard (/super-admin/dashboard)
├── Platform Analytics (/super-admin/analytics)
│   └── Export Data (/super-admin/analytics/export)
├── Admin Management (/super-admin/admins)
│   ├── Create Admin (/super-admin/admins/new)
│   └── Admin Details (/super-admin/admins/[id])
├── Audit Logs (/super-admin/audit-logs)
├── Security Center (/super-admin/security)
│   ├── Failed Logins (/super-admin/security/failed-logins)
│   ├── Blocked IPs (/super-admin/security/blocked-ips)
│   └── Active Sessions (/super-admin/security/sessions)
└── System Settings (/super-admin/settings)
```


## Data Models

### Database Schema Design

The Nestify platform uses PostgreSQL as the primary relational database. The schema is organized around five core entities corresponding to user roles, with supporting entities for properties, subscriptions, payments, and platform activities.

#### Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Property : owns
    User ||--o{ FoodVendor : manages
    User ||--o{ VisitBooking : creates
    User ||--o{ FoodSubscription : subscribes
    User ||--o{ MaintenanceRequest : submits
    User ||--o{ Payment : makes
    User ||--o{ Review : writes
    User ||--o{ ChatMessage : sends
    User ||--o{ RoommateProfile : has
    User ||--o{ Notification : receives
    
    Property ||--o{ VisitBooking : receives
    Property ||--o{ PropertyImage : has
    Property ||--o{ PropertyAmenity : has
    Property ||--o{ MaintenanceRequest : has
    Property ||--o{ Review : receives
    Property ||--o{ PropertyAvailability : has
    
    FoodVendor ||--o{ MealPlan : offers
    FoodVendor ||--o{ FoodSubscription : has
    FoodVendor ||--o{ DailyMenu : publishes
    FoodVendor ||--o{ Review : receives
    
    MealPlan ||--o{ FoodSubscription : generates
    
    FoodSubscription ||--o{ Order : generates
    FoodSubscription ||--o{ Payment : requires
    
    Complaint }o--|| User : filed_by
    Complaint }o--o| User : resolved_by
    
    VerificationRequest }o--|| User : submitted_by
    VerificationRequest }o--o| User : reviewed_by
    
    AuditLog }o--|| User : performed_by
```


#### Core Models

**User**
```typescript
interface User {
  id: string; // UUID
  email: string; // unique, indexed
  phone: string; // unique, indexed
  passwordHash: string;
  role: 'TENANT' | 'LANDLORD' | 'FOOD_VENDOR' | 'ADMIN' | 'SUPER_ADMIN';
  firstName: string;
  lastName: string;
  avatar?: string; // URL to profile image
  emailVerified: boolean;
  phoneVerified: boolean;
  active: boolean;
  referralCode: string; // unique
  referredBy?: string; // User ID
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}
```

**Property**
```typescript
interface Property {
  id: string; // UUID
  landlordId: string; // Foreign key to User
  title: string;
  description: string;
  type: 'PG' | 'APARTMENT' | 'STUDENT_HOUSING' | 'FAMILY_HOME';
  rent: number; // Monthly rent in INR
  deposit: number; // Security deposit
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  genderPreference: 'MALE' | 'FEMALE' | 'ANY';
  furnished: boolean;
  foodAvailable: boolean;
  status: 'DRAFT' | 'PENDING_VERIFICATION' | 'ACTIVE' | 'OCCUPIED' | 'INACTIVE';
  verified: boolean;
  verifiedAt?: Date;
  verifiedBy?: string; // Admin User ID
  featured: boolean;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}
```


**PropertyImage**
```typescript
interface PropertyImage {
  id: string; // UUID
  propertyId: string; // Foreign key
  url: string;
  thumbnail: string; // Optimized smaller version
  caption?: string;
  order: number; // Display order
  isPrimary: boolean; // Featured image
  createdAt: Date;
}
```

**PropertyAmenity**
```typescript
interface PropertyAmenity {
  id: string; // UUID
  propertyId: string; // Foreign key
  name: string; // e.g., "WiFi", "AC", "Parking", "Gym"
  category: 'BASIC' | 'COMFORT' | 'SAFETY' | 'RECREATION';
  icon?: string; // Icon identifier
}
```

**PropertyAvailability**
```typescript
interface PropertyAvailability {
  id: string; // UUID
  propertyId: string; // Foreign key
  date: Date;
  available: boolean;
  note?: string;
  createdAt: Date;
}
```

**NearbyPlace**
```typescript
interface NearbyPlace {
  id: string; // UUID
  propertyId: string; // Foreign key
  name: string;
  category: 'COLLEGE' | 'HOSPITAL' | 'MARKET' | 'TRANSPORT' | 'RESTAURANT';
  distance: number; // in meters
  walkingTime?: number; // in minutes
}
```


**FoodVendor**
```typescript
interface FoodVendor {
  id: string; // UUID
  userId: string; // Foreign key to User
  businessName: string;
  description: string;
  logo?: string; // URL
  licenseNumber: string;
  hygieneCertificate: string; // Document URL
  address: string;
  city: string;
  state: string;
  pincode: string;
  verified: boolean;
  verifiedAt?: Date;
  verifiedBy?: string; // Admin User ID
  active: boolean;
  rating: number; // Average rating 0-5
  totalReviews: number;
  totalSubscribers: number;
  createdAt: Date;
  updatedAt: Date;
}
```

**MealPlan**
```typescript
interface MealPlan {
  id: string; // UUID
  vendorId: string; // Foreign key to FoodVendor
  name: string;
  description: string;
  price: number; // Price in INR
  duration: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  mealTypes: ('BREAKFAST' | 'LUNCH' | 'DINNER')[]; // JSON array
  vegetarian: boolean;
  vegan: boolean;
  glutenFree: boolean;
  images: string[]; // JSON array of URLs
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```


**DailyMenu**
```typescript
interface DailyMenu {
  id: string; // UUID
  vendorId: string; // Foreign key to FoodVendor
  date: Date; // Menu date
  mealType: 'BREAKFAST' | 'LUNCH' | 'DINNER';
  items: string[]; // JSON array of dish names
  description: string;
  images?: string[]; // JSON array of URLs
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

**FoodSubscription**
```typescript
interface FoodSubscription {
  id: string; // UUID
  tenantId: string; // Foreign key to User
  vendorId: string; // Foreign key to FoodVendor
  mealPlanId: string; // Foreign key to MealPlan
  startDate: Date;
  endDate: Date;
  deliveryAddress: string;
  dietaryPreferences?: string; // JSON
  specialInstructions?: string;
  status: 'ACTIVE' | 'PAUSED' | 'CANCELLED' | 'EXPIRED';
  autoRenew: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

**Order**
```typescript
interface Order {
  id: string; // UUID
  subscriptionId: string; // Foreign key to FoodSubscription
  date: Date;
  mealType: 'BREAKFAST' | 'LUNCH' | 'DINNER';
  status: 'PENDING' | 'PREPARED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  deliveryAddress: string;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```


**VisitBooking**
```typescript
interface VisitBooking {
  id: string; // UUID
  tenantId: string; // Foreign key to User
  propertyId: string; // Foreign key to Property
  landlordId: string; // Foreign key to User
  requestedDate: Date;
  requestedTime: string; // e.g., "10:00 AM"
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  tenantNote?: string;
  landlordResponse?: string;
  confirmedDate?: Date;
  confirmedTime?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**MaintenanceRequest**
```typescript
interface MaintenanceRequest {
  id: string; // UUID
  tenantId: string; // Foreign key to User
  propertyId: string; // Foreign key to Property
  landlordId: string; // Foreign key to User
  title: string;
  description: string;
  category: string; // e.g., "Plumbing", "Electrical", "Appliance"
  urgency: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  images: string[]; // JSON array of URLs
  landlordNotes?: string;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```


**Payment**
```typescript
interface Payment {
  id: string; // UUID
  payerId: string; // Foreign key to User (tenant)
  recipientId: string; // Foreign key to User (landlord or vendor)
  amount: number;
  currency: string; // Default "INR"
  type: 'RENT' | 'FOOD_SUBSCRIPTION' | 'SECURITY_DEPOSIT';
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  paymentMethod: 'UPI' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'NET_BANKING';
  gatewayTransactionId: string; // Razorpay transaction ID
  gatewayResponse?: string; // JSON
  propertyId?: string; // For rent payments
  subscriptionId?: string; // For food payments
  receiptUrl?: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

**Review**
```typescript
interface Review {
  id: string; // UUID
  reviewerId: string; // Foreign key to User
  entityType: 'PROPERTY' | 'FOOD_VENDOR';
  entityId: string; // Property ID or FoodVendor ID
  rating: number; // 1-5
  title: string;
  content: string;
  images?: string[]; // JSON array
  landlordResponse?: string; // For property reviews
  vendorResponse?: string; // For vendor reviews
  helpful: number; // Count of helpful votes
  verified: boolean; // Verified purchase/rental
  editedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```


**ChatConversation**
```typescript
interface ChatConversation {
  id: string; // UUID
  participants: string[]; // JSON array of User IDs
  lastMessageAt: Date;
  lastMessagePreview: string;
  propertyContext?: string; // Property ID if chat is about a property
  createdAt: Date;
  updatedAt: Date;
}
```

**ChatMessage**
```typescript
interface ChatMessage {
  id: string; // UUID
  conversationId: string; // Foreign key to ChatConversation
  senderId: string; // Foreign key to User
  content: string;
  messageType: 'TEXT' | 'IMAGE';
  attachments?: string[]; // JSON array of URLs
  status: 'SENT' | 'DELIVERED' | 'READ';
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

**RoommateProfile**
```typescript
interface RoommateProfile {
  id: string; // UUID
  userId: string; // Foreign key to User
  bio: string;
  age: number;
  occupation: string;
  budgetMin: number;
  budgetMax: number;
  preferredLocations: string[]; // JSON array
  propertyType: ('PG' | 'APARTMENT' | 'STUDENT_HOUSING')[];
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  smoking: boolean;
  drinking: boolean;
  pets: boolean;
  lifestyle: 'EARLY_BIRD' | 'NIGHT_OWL' | 'FLEXIBLE';
  interests: string[]; // JSON array of tags
  status: 'ACTIVELY_LOOKING' | 'FOUND_ROOMMATE' | 'INACTIVE';
  createdAt: Date;
  updatedAt: Date;
}
```


**RoommateConnection**
```typescript
interface RoommateConnection {
  id: string; // UUID
  requesterId: string; // Foreign key to User
  recipientId: string; // Foreign key to User
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  message: string;
  respondedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

**Notification**
```typescript
interface Notification {
  id: string; // UUID
  userId: string; // Foreign key to User
  type: 'MESSAGE' | 'BOOKING' | 'PAYMENT' | 'VERIFICATION' | 'MAINTENANCE' | 'SUBSCRIPTION' | 'REVIEW';
  title: string;
  content: string;
  actionUrl?: string; // Link to relevant page
  read: boolean;
  readAt?: Date;
  emailSent: boolean;
  createdAt: Date;
}
```

**Complaint**
```typescript
interface Complaint {
  id: string; // UUID
  complainantId: string; // Foreign key to User
  category: 'PROPERTY_ISSUE' | 'FOOD_QUALITY' | 'PAYMENT_DISPUTE' | 'BEHAVIOR' | 'OTHER';
  subject: string;
  description: string;
  relatedEntityType?: 'PROPERTY' | 'FOOD_VENDOR' | 'USER';
  relatedEntityId?: string;
  status: 'NEW' | 'IN_REVIEW' | 'RESOLVED' | 'CLOSED' | 'ESCALATED';
  assignedTo?: string; // Admin User ID
  resolutionNotes?: string;
  resolvedBy?: string; // Admin User ID
  resolvedAt?: Date;
  resolutionTime?: number; // Minutes from creation to resolution
  createdAt: Date;
  updatedAt: Date;
}
```


**VerificationRequest**
```typescript
interface VerificationRequest {
  id: string; // UUID
  requestType: 'PROPERTY' | 'VENDOR';
  entityId: string; // Property ID or FoodVendor ID
  submittedBy: string; // Foreign key to User
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  documents: string[]; // JSON array of document URLs
  reviewedBy?: string; // Admin User ID
  reviewNotes?: string;
  rejectionReason?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

**AuditLog**
```typescript
interface AuditLog {
  id: string; // UUID
  performedBy: string; // Foreign key to User
  action: string; // e.g., "PROPERTY_APPROVED", "USER_CREATED", "PAYMENT_PROCESSED"
  entityType: 'USER' | 'PROPERTY' | 'FOOD_VENDOR' | 'PAYMENT' | 'COMPLAINT' | 'VERIFICATION';
  entityId: string;
  changes?: string; // JSON of before/after values
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}
```

**SecurityEvent**
```typescript
interface SecurityEvent {
  id: string; // UUID
  eventType: 'FAILED_LOGIN' | 'IP_BLOCKED' | 'PASSWORD_RESET' | 'SESSION_TERMINATED' | 'SUSPICIOUS_ACTIVITY';
  userId?: string; // Foreign key to User
  username?: string; // For failed logins
  ipAddress: string;
  userAgent: string;
  details?: string; // JSON
  resolved: boolean;
  resolvedBy?: string; // Super Admin User ID
  resolvedAt?: Date;
  createdAt: Date;
}
```


**Favorite**
```typescript
interface Favorite {
  id: string; // UUID
  userId: string; // Foreign key to User
  entityType: 'PROPERTY' | 'FOOD_VENDOR';
  entityId: string;
  createdAt: Date;
}
```

**SavedSearch**
```typescript
interface SavedSearch {
  id: string; // UUID
  userId: string; // Foreign key to User
  name: string;
  searchType: 'PROPERTY' | 'FOOD_VENDOR';
  filters: string; // JSON of filter parameters
  notificationsEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

**Document**
```typescript
interface Document {
  id: string; // UUID
  uploadedBy: string; // Foreign key to User
  relatedEntityType: 'PROPERTY' | 'USER' | 'FOOD_VENDOR';
  relatedEntityId: string;
  documentType: 'LEASE_AGREEMENT' | 'IDENTITY_PROOF' | 'RENT_RECEIPT' | 'OWNERSHIP_DOC' | 'FOOD_LICENSE' | 'HYGIENE_CERT' | 'OTHER';
  fileName: string;
  fileUrl: string;
  fileSize: number; // in bytes
  mimeType: string;
  encrypted: boolean;
  sharedWith?: string[]; // JSON array of User IDs
  createdAt: Date;
  updatedAt: Date;
}
```


**Referral**
```typescript
interface Referral {
  id: string; // UUID
  referrerId: string; // Foreign key to User
  referredUserId: string; // Foreign key to User
  status: 'PENDING' | 'QUALIFIED' | 'REWARDED';
  rewardAmount: number;
  rewardCredited: boolean;
  creditedAt?: Date;
  qualifiedAt?: Date; // When referred user made first payment
  createdAt: Date;
  updatedAt: Date;
}
```

### API Endpoint Structure

The API follows RESTful conventions and is organized by resource type. All endpoints are prefixed with `/api/v1/`.

#### Authentication Endpoints

```
POST   /api/auth/register               # User registration
POST   /api/auth/login                  # User login
POST   /api/auth/logout                 # User logout
POST   /api/auth/refresh-token          # Refresh JWT token
POST   /api/auth/forgot-password        # Request password reset
POST   /api/auth/reset-password         # Reset password with token
POST   /api/auth/verify-email           # Verify email address
POST   /api/auth/resend-verification    # Resend verification email
GET    /api/auth/me                     # Get current user info
```

#### Property Endpoints

```
GET    /api/properties                  # List properties with filters
GET    /api/properties/:id              # Get property details
POST   /api/properties                  # Create new property (landlord)
PUT    /api/properties/:id              # Update property (landlord)
DELETE /api/properties/:id              # Delete property (landlord)
GET    /api/properties/:id/images       # Get property images
POST   /api/properties/:id/images       # Upload property image
DELETE /api/properties/:id/images/:imgId # Delete property image
GET    /api/properties/:id/amenities    # Get property amenities
POST   /api/properties/:id/amenities    # Add amenity
DELETE /api/properties/:id/amenities/:amenityId # Remove amenity
GET    /api/properties/:id/availability # Get availability calendar
POST   /api/properties/:id/availability # Update availability
GET    /api/properties/:id/reviews      # Get property reviews
POST   /api/properties/:id/reviews      # Submit review
```


#### Food Vendor Endpoints

```
GET    /api/food-vendors                # List food vendors with filters
GET    /api/food-vendors/:id            # Get vendor details
POST   /api/food-vendors                # Register as food vendor
PUT    /api/food-vendors/:id            # Update vendor profile
GET    /api/food-vendors/:id/meal-plans # Get vendor meal plans
POST   /api/food-vendors/:id/meal-plans # Create meal plan
PUT    /api/meal-plans/:id              # Update meal plan
DELETE /api/meal-plans/:id              # Delete meal plan
GET    /api/food-vendors/:id/menus      # Get daily menus
POST   /api/food-vendors/:id/menus      # Create daily menu
PUT    /api/daily-menus/:id             # Update daily menu
GET    /api/food-vendors/:id/subscribers # Get subscribers list
GET    /api/food-vendors/:id/orders     # Get orders
PUT    /api/orders/:id/status           # Update order status
GET    /api/food-vendors/:id/reviews    # Get vendor reviews
POST   /api/food-vendors/:id/reviews    # Submit vendor review
POST   /api/reviews/:id/response        # Vendor responds to review
```

#### Subscription Endpoints

```
GET    /api/subscriptions               # Get user subscriptions (tenant)
GET    /api/subscriptions/:id           # Get subscription details
POST   /api/subscriptions               # Create new subscription
PUT    /api/subscriptions/:id           # Update subscription
DELETE /api/subscriptions/:id           # Cancel subscription
POST   /api/subscriptions/:id/pause     # Pause subscription
POST   /api/subscriptions/:id/resume    # Resume subscription
GET    /api/subscriptions/:id/orders    # Get subscription orders
```

#### Visit Booking Endpoints

```
GET    /api/visits                      # Get user visit bookings
GET    /api/visits/:id                  # Get visit booking details
POST   /api/visits                      # Create visit booking
PUT    /api/visits/:id                  # Update visit booking
DELETE /api/visits/:id                  # Cancel visit booking
POST   /api/visits/:id/confirm          # Landlord confirms visit
POST   /api/visits/:id/complete         # Mark visit as completed
```

#### Maintenance Endpoints

```
GET    /api/maintenance                 # Get maintenance requests
GET    /api/maintenance/:id             # Get request details
POST   /api/maintenance                 # Create maintenance request
PUT    /api/maintenance/:id             # Update request status
POST   /api/maintenance/:id/notes       # Add landlord notes
POST   /api/maintenance/:id/images      # Upload request images
```

#### Payment Endpoints

```
GET    /api/payments                    # Get user payment history
GET    /api/payments/:id                # Get payment details
POST   /api/payments                    # Create payment intent
POST   /api/payments/:id/verify         # Verify payment completion
GET    /api/payments/:id/receipt        # Download payment receipt
POST   /api/payments/webhook            # Razorpay webhook handler
```

#### Chat Endpoints

```
GET    /api/chat/conversations          # Get user conversations
GET    /api/chat/conversations/:id      # Get conversation messages
POST   /api/chat/conversations          # Create new conversation
POST   /api/chat/conversations/:id/messages # Send message
PUT    /api/chat/messages/:id/read      # Mark message as read
POST   /api/chat/messages/:id/attachments # Upload attachment
```

#### Notification Endpoints

```
GET    /api/notifications               # Get user notifications
GET    /api/notifications/unread/count  # Get unread count
PUT    /api/notifications/:id/read      # Mark as read
PUT    /api/notifications/read-all      # Mark all as read
PUT    /api/notifications/preferences   # Update notification settings
DELETE /api/notifications/:id           # Delete notification
```

#### Roommate Finder Endpoints

```
GET    /api/roommate-profiles           # Browse roommate profiles
GET    /api/roommate-profiles/:id       # Get profile details
POST   /api/roommate-profiles           # Create profile
PUT    /api/roommate-profiles/:id       # Update profile
DELETE /api/roommate-profiles/:id       # Delete profile
POST   /api/roommate-connections        # Send connection request
PUT    /api/roommate-connections/:id/accept # Accept request
PUT    /api/roommate-connections/:id/decline # Decline request
GET    /api/roommate-connections        # Get connections
```

#### Admin Endpoints

```
GET    /api/admin/verifications         # Get verification queue
GET    /api/admin/verifications/:id     # Get verification details
PUT    /api/admin/verifications/:id/approve # Approve verification
PUT    /api/admin/verifications/:id/reject # Reject verification
GET    /api/admin/complaints            # Get complaints
GET    /api/admin/complaints/:id        # Get complaint details
PUT    /api/admin/complaints/:id/status # Update complaint status
POST   /api/admin/complaints/:id/notes  # Add resolution notes
POST   /api/admin/complaints/:id/escalate # Escalate to super admin
GET    /api/admin/analytics             # Get admin analytics
POST   /api/admin/content/testimonials  # Manage testimonials
PUT    /api/admin/content/landing       # Update landing page
POST   /api/admin/content/announcements # Create announcement
```

#### Super Admin Endpoints

```
GET    /api/super-admin/analytics       # Get platform analytics
GET    /api/super-admin/analytics/export # Export analytics data
GET    /api/super-admin/admins          # Get admin list
POST   /api/super-admin/admins          # Create admin account
PUT    /api/super-admin/admins/:id      # Update admin
PUT    /api/super-admin/admins/:id/deactivate # Deactivate admin
PUT    /api/super-admin/admins/:id/activate # Activate admin
GET    /api/super-admin/audit-logs      # Get audit logs
GET    /api/super-admin/audit-logs/export # Export audit logs
GET    /api/super-admin/security/events # Get security events
GET    /api/super-admin/security/blocked-ips # Get blocked IPs
POST   /api/super-admin/security/block-ip # Block IP address
DELETE /api/super-admin/security/blocked-ips/:id # Unblock IP
GET    /api/super-admin/security/sessions # Get active sessions
DELETE /api/super-admin/security/sessions/:id # Terminate session
```

#### Favorites and Saved Searches

```
GET    /api/favorites                   # Get user favorites
POST   /api/favorites                   # Add to favorites
DELETE /api/favorites/:id               # Remove from favorites
GET    /api/saved-searches              # Get saved searches
POST   /api/saved-searches              # Save search
PUT    /api/saved-searches/:id          # Update saved search
DELETE /api/saved-searches/:id          # Delete saved search
POST   /api/saved-searches/:id/execute  # Execute saved search
```

#### Documents

```
GET    /api/documents                   # Get documents
POST   /api/documents                   # Upload document
GET    /api/documents/:id               # Download document
DELETE /api/documents/:id               # Delete document
POST   /api/documents/:id/share         # Share document with user
```

#### Referral

```
GET    /api/referrals                   # Get referral statistics
POST   /api/referrals/share             # Generate share links
```

### Design System Recommendations

#### Color Palette

**Primary Colors**
```css
--primary-50: #E3F2FD;    /* Lightest blue for backgrounds */
--primary-100: #BBDEFB;   /* Light blue for hover states */
--primary-200: #90CAF9;   
--primary-300: #64B5F6;   
--primary-400: #42A5F5;   
--primary-500: #2196F3;   /* Main brand color - trust, reliability */
--primary-600: #1E88E5;   /* Darker blue for active states */
--primary-700: #1976D2;   
--primary-800: #1565C0;   
--primary-900: #0D47A1;   /* Darkest for text on light backgrounds */
```

**Secondary Colors**
```css
--secondary-50: #FFF3E0;   
--secondary-100: #FFE0B2;  
--secondary-200: #FFCC80;  
--secondary-300: #FFB74D;  
--secondary-400: #FFA726;  
--secondary-500: #FF9800;  /* Orange for CTAs and accents */
--secondary-600: #FB8C00;  
--secondary-700: #F57C00;  
--secondary-800: #EF6C00;  
--secondary-900: #E65100;  
```

**Neutral/Gray Colors**
```css
--gray-50: #FAFAFA;        /* Lightest - backgrounds */
--gray-100: #F5F5F5;       /* Section backgrounds */
--gray-200: #EEEEEE;       /* Borders, dividers */
--gray-300: #E0E0E0;       /* Disabled states */
--gray-400: #BDBDBD;       /* Placeholder text */
--gray-500: #9E9E9E;       /* Secondary text */
--gray-600: #757575;       
--gray-700: #616161;       /* Body text */
--gray-800: #424242;       /* Headings */
--gray-900: #212121;       /* Primary text */
```

**Semantic Colors**
```css
--success-500: #4CAF50;    /* Green for success messages */
--warning-500: #FF9800;    /* Orange for warnings */
--error-500: #F44336;      /* Red for errors */
--info-500: #2196F3;       /* Blue for informational messages */
```

**Verification Badge**
```css
--verified-green: #10B981; /* Trust badge color */
--verified-bg: #D1FAE5;    /* Badge background */
```

#### Typography

**Font Family**
```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 
             'Helvetica Neue', Arial, sans-serif;
--font-heading: 'Poppins', 'Inter', sans-serif; /* For headings */
--font-mono: 'Fira Code', 'Courier New', monospace; /* For code/technical content */
```

**Font Sizes**
```css
--text-xs: 0.75rem;    /* 12px - Small labels, captions */
--text-sm: 0.875rem;   /* 14px - Body text small, metadata */
--text-base: 1rem;     /* 16px - Base body text */
--text-lg: 1.125rem;   /* 18px - Emphasized text */
--text-xl: 1.25rem;    /* 20px - Small headings */
--text-2xl: 1.5rem;    /* 24px - H3 headings */
--text-3xl: 1.875rem;  /* 30px - H2 headings */
--text-4xl: 2.25rem;   /* 36px - H1 headings */
--text-5xl: 3rem;      /* 48px - Hero headings */
--text-6xl: 3.75rem;   /* 60px - Large hero */
```

**Font Weights**
```css
--font-light: 300;
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
--font-extrabold: 800;
```

**Line Heights**
```css
--leading-tight: 1.25;    /* Headings */
--leading-snug: 1.375;    
--leading-normal: 1.5;    /* Body text */
--leading-relaxed: 1.625; 
--leading-loose: 2;       /* Spacious paragraphs */
```

#### Spacing System

Based on Tailwind CSS 8px baseline:
```css
--spacing-0: 0;
--spacing-1: 0.25rem;   /* 4px */
--spacing-2: 0.5rem;    /* 8px */
--spacing-3: 0.75rem;   /* 12px */
--spacing-4: 1rem;      /* 16px */
--spacing-5: 1.25rem;   /* 20px */
--spacing-6: 1.5rem;    /* 24px */
--spacing-8: 2rem;      /* 32px */
--spacing-10: 2.5rem;   /* 40px */
--spacing-12: 3rem;     /* 48px */
--spacing-16: 4rem;     /* 64px */
--spacing-20: 5rem;     /* 80px */
--spacing-24: 6rem;     /* 96px */
--spacing-32: 8rem;     /* 128px */
```

#### Border Radius

```css
--radius-sm: 0.25rem;   /* 4px - Small elements */
--radius-md: 0.5rem;    /* 8px - Buttons, inputs */
--radius-lg: 0.75rem;   /* 12px - Cards */
--radius-xl: 1rem;      /* 16px - Modals, large cards */
--radius-2xl: 1.5rem;   /* 24px - Special containers */
--radius-full: 9999px;  /* Circular - Avatars, pills */
```

#### Shadows

```css
--shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 
             0 2px 4px -1px rgba(0, 0, 0, 0.06);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 
             0 4px 6px -2px rgba(0, 0, 0, 0.05);
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 
             0 10px 10px -5px rgba(0, 0, 0, 0.04);
--shadow-2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
```

#### Responsive Breakpoints

```css
/* Mobile-first approach */
--breakpoint-sm: 640px;    /* Small tablets */
--breakpoint-md: 768px;    /* Tablets */
--breakpoint-lg: 1024px;   /* Small laptops */
--breakpoint-xl: 1280px;   /* Desktops */
--breakpoint-2xl: 1536px;  /* Large desktops */
```

**Breakpoint Usage**
- **Mobile (< 640px)**: Single column layouts, stacked components, full-width CTAs
- **Tablet (640px - 1023px)**: 2-column grids, collapsible sidebars, adjusted font sizes
- **Desktop (1024px+)**: Multi-column layouts, fixed sidebars, optimal readability

#### Animation & Transitions

```css
--transition-fast: 150ms ease-in-out;
--transition-base: 250ms ease-in-out;
--transition-slow: 350ms ease-in-out;

/* Common easing functions */
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
```

**Animation Guidelines**
- Hover states: 150ms for instant feedback
- Modals/Overlays: 250ms for smooth appearance
- Page transitions: 350ms for elegant movement
- Micro-interactions: Use transform and opacity for performance

### Component Library Recommendations

#### ShadCN UI Components

ShadCN UI provides accessible, customizable primitives built on Radix UI. Recommended components:

**Essential Components**
- `Button` - Multiple variants (primary, secondary, outline, ghost, link, destructive)
- `Input` - Text inputs with validation states
- `Textarea` - Multi-line text input
- `Select` - Dropdown selection with search
- `Checkbox` - Boolean selection
- `Radio Group` - Single selection from options
- `Switch` - Toggle control
- `Label` - Form labels with accessibility
- `Form` - Complete form handling with React Hook Form integration
- `Card` - Container with header, content, footer sections
- `Badge` - Status indicators, tags, counts
- `Avatar` - User profile images with fallback
- `Separator` - Visual divider
- `Skeleton` - Loading placeholders
- `Popover` - Contextual overlays
- `Tooltip` - Hover information
- `Alert` - Message notifications
- `Alert Dialog` - Confirmation modals
- `Dialog` - Modal windows
- `Sheet` - Slide-out panels
- `Tabs` - Tabbed content navigation
- `Accordion` - Expandable content sections
- `Dropdown Menu` - Context menus
- `Calendar` - Date picker
- `Date Picker` - Date selection component
- `Slider` - Range input
- `Progress` - Progress indicators
- `Table` - Data tables with sorting
- `Toast` - Temporary notifications
- `Command` - Command palette/search
- `Scroll Area` - Custom scrollbars

**Installation Pattern**
```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add card
# Add components as needed
```

**Customization**
All ShadCN components are copied into your project at `components/ui/` and can be fully customized with Tailwind classes.

#### Custom Feature Components to Build

**PropertyCard**
- Uses: Card, Badge, Avatar
- Features: Image carousel, favorite button, compare checkbox, verification badge
- Variants: Grid view, list view, featured

**MealPlanCard**
- Uses: Card, Badge
- Features: Vendor info, rating display, meal type icons, subscribe CTA
- Variants: Compact, expanded

**DashboardWidget**
- Uses: Card
- Features: Icon, title, value, trend indicator, loading skeleton
- Types: Stat, chart, list, action

**ChatMessage**
- Uses: Avatar, Popover
- Features: Message bubble, timestamp, status indicator, image attachments
- Variants: Sent, received

**ReviewCard**
- Uses: Card, Avatar, Badge
- Features: Star rating, user info, review text, response section, helpful votes
- Actions: Reply, mark helpful

**FilterSidebar**
- Uses: Accordion, Checkbox, Radio Group, Slider, Select
- Features: Collapsible sections, active filter chips, clear all, result count
- Responsive: Drawer on mobile

**VerificationQueueItem**
- Uses: Card, Badge, Dialog
- Features: Document preview, approve/reject actions, notes input
- States: Pending, reviewing, completed

**NotificationBell**
- Uses: Popover, Badge, Scroll Area
- Features: Unread count, notification list, mark as read, clear all
- Real-time: WebSocket updates

### Information Architecture

#### Content Hierarchy

**Level 1: Primary Navigation** (Top-level sections)
- Home
- Properties
- Food Vendors
- Dashboard (role-specific)
- Chat
- Profile

**Level 2: Section Navigation** (Within each primary section)
- Properties → Search | My Listings | My Bookings | Favorites
- Food Vendors → Browse | My Subscriptions | Daily Menu
- Dashboard → Overview | Financials | Analytics | Settings

**Level 3: Detail Pages** (Specific items)
- Property Details
- Vendor Details
- Booking Details
- Subscription Details
- Payment Receipt
- Maintenance Request Details

**Level 4: Actions & Forms** (Task completion)
- Create Listing
- Book Visit
- Subscribe to Plan
- Submit Maintenance Request
- Make Payment

#### Navigation Patterns

**Tenant Navigation**
```
Header: Logo | Properties | Food Vendors | Chat | Notifications | Profile
Dashboard Sidebar:
  - Dashboard
  - My Bookings
  - Food Subscriptions
  - Payments
  - Maintenance Requests
  - Roommate Finder
  - Favorites & Searches
  - Profile Settings
```

**Landlord Navigation**
```
Header: Logo | Dashboard | Chat | Notifications | Profile
Dashboard Sidebar:
  - Dashboard
  - My Properties
  - Tenants
  - Visit Requests
  - Maintenance Requests
  - Financial Reports
  - Documents
  - Availability Calendar
  - Profile Settings
```

**Food Vendor Navigation**
```
Header: Logo | Dashboard | Chat | Notifications | Profile
Dashboard Sidebar:
  - Dashboard
  - Meal Plans
  - Subscribers
  - Daily Menu
  - Orders
  - Reviews
  - Financial Reports
  - Profile Settings
```

**Admin Navigation**
```
Header: Logo | Dashboard | Notifications | Profile
Dashboard Sidebar:
  - Dashboard
  - Verifications
    - Properties
    - Food Vendors
  - Complaints
  - Content Management
  - Analytics
  - Profile Settings
```

**Super Admin Navigation**
```
Header: Logo | Dashboard | Notifications | Profile
Dashboard Sidebar:
  - Dashboard
  - Platform Analytics
  - Admin Management
  - Audit Logs
  - Security Center
  - System Settings
```

#### Breadcrumb Strategy

Breadcrumbs shown on all pages except landing and dashboards:
- Format: Home > Section > Subsection > Current Page
- Example 1: Home > Properties > Search Results > Property Name
- Example 2: Dashboard > My Properties > Edit Property
- Example 3: Dashboard > Subscribers > Subscriber Name > Subscription Details
- Clickable: All items except current page
- Mobile: Show only parent and current page

### Screen Inventory

#### Public Screens (17 total)

1. **Landing Page** - Hero search, categories, featured properties, testimonials
2. **Property Listing Page** - Search results with filters
3. **Property Details Page** - Full property information with booking
4. **Food Vendor Listing** - Browse vendors with filters
5. **Food Vendor Details** - Vendor profile with meal plans
6. **Role Selection Page** - Choose user role for login/registration
7. **Login Page (Tenant)** - Authentication for tenants
8. **Login Page (Landlord)** - Authentication for landlords
9. **Login Page (Food Vendor)** - Authentication for vendors
10. **Login Page (Admin)** - Authentication for admins
11. **Login Page (Super Admin)** - Authentication for super admins
12. **Registration Page (Tenant)** - Tenant signup flow
13. **Registration Page (Landlord)** - Landlord signup with documents
14. **Registration Page (Food Vendor)** - Vendor signup with licenses
15. **About Us Page** - Company information
16. **FAQ Page** - Frequently asked questions
17. **Contact Page** - Contact form and information

#### Tenant Screens (15 total)

1. **Tenant Dashboard** - Overview of rent, subscriptions, bookings
2. **Property Search** - Search with advanced filters
3. **My Bookings** - All visit bookings (upcoming, past, cancelled)
4. **Booking Details** - Single booking information
5. **Food Subscriptions List** - Active and past subscriptions
6. **New Subscription Flow** - Multi-step subscription creation
7. **Subscription Details** - Individual subscription management
8. **Payment History** - All payment transactions
9. **Make Payment** - Payment gateway integration
10. **Maintenance Requests** - Submit and track requests
11. **Roommate Finder Profile** - Create/edit roommate profile
12. **Browse Roommates** - Search potential roommates
13. **Roommate Connections** - Manage connection requests
14. **Favorites** - Saved properties and vendors
15. **Profile Settings** - Account and notification preferences

#### Landlord Screens (14 total)

1. **Landlord Dashboard** - Property portfolio overview
2. **My Properties List** - All properties management
3. **Add Property** - Create new property listing
4. **Edit Property** - Modify property details
5. **Property Analytics** - Views, inquiries, performance metrics
6. **Tenants List** - Current and past tenants
7. **Tenant Details** - Individual tenant information
8. **Visit Requests** - Incoming booking requests
9. **Maintenance Requests** - Tenant-submitted issues
10. **Maintenance Request Details** - Single request management
11. **Financial Reports** - Revenue and payment tracking
12. **Generate Report** - Custom report creation
13. **Documents** - Lease agreements and tenant documents
14. **Availability Calendar** - Manage property availability

#### Food Vendor Screens (10 total)

1. **Vendor Dashboard** - Orders, subscribers, revenue overview
2. **Meal Plans List** - All meal plan offerings
3. **Create Meal Plan** - New plan creation
4. **Edit Meal Plan** - Modify existing plan
5. **Subscribers List** - Active and past subscribers
6. **Subscriber Details** - Individual subscriber information
7. **Daily Menu Calendar** - Menu planning interface
8. **Create Daily Menu** - New menu entry
9. **Orders List** - Daily order management
10. **Reviews** - Customer reviews and ratings

#### Admin Screens (9 total)

1. **Admin Dashboard** - Platform metrics and pending tasks
2. **Property Verifications** - Review property submissions
3. **Vendor Verifications** - Review vendor applications
4. **Verification Details** - Document review interface
5. **Complaints List** - All submitted complaints
6. **Complaint Details** - Investigation and resolution
7. **Content Management** - Landing page, testimonials, featured items
8. **Create Announcement** - Platform-wide announcements
9. **Analytics Dashboard** - Platform activity metrics

#### Super Admin Screens (8 total)

1. **Super Admin Dashboard** - High-level platform overview
2. **Platform Analytics** - Comprehensive metrics and trends
3. **Export Analytics** - Data export interface
4. **Admin Management** - Create and manage admin accounts
5. **Audit Logs** - System activity tracking
6. **Security Center** - Security events and threats
7. **Blocked IPs Management** - IP blocking interface
8. **Active Sessions** - User session monitoring

#### Shared Screens (3 total)

1. **Chat Interface** - Real-time messaging (all roles)
2. **Notifications** - In-app notification center (all roles)
3. **Profile Settings** - Account management (all roles)

**Total Screens: 76**

### Feature Matrix by Role

| Feature | Tenant | Landlord | Food Vendor | Admin | Super Admin |
|---------|--------|----------|-------------|-------|-------------|
| **Authentication** |
| Login/Logout | ✓ | ✓ | ✓ | ✓ | ✓ |
| Registration | ✓ | ✓ | ✓ | - | - |
| Password Reset | ✓ | ✓ | ✓ | ✓ | ✓ |
| Email Verification | ✓ | ✓ | ✓ | - | - |
| **Property Features** |
| Search Properties | ✓ | ✓ | - | ✓ | ✓ |
| View Property Details | ✓ | ✓ | - | ✓ | ✓ |
| List Property | - | ✓ | - | - | - |
| Edit Property | - | ✓ | - | - | - |
| Delete Property | - | ✓ | - | - | - |
| Property Verification | - | - | - | ✓ | - |
| Featured Properties | - | - | - | ✓ | - |
| Compare Properties | ✓ | - | - | - | - |
| Save Favorites | ✓ | - | - | - | - |
| **Visit Booking** |
| Request Visit | ✓ | - | - | - | - |
| Accept/Decline Visits | - | ✓ | - | - | - |
| View Visit Requests | ✓ | ✓ | - | - | - |
| Cancel Visit | ✓ | ✓ | - | - | - |
| **Food Services** |
| Browse Food Vendors | ✓ | ✓ | - | ✓ | ✓ |
| Subscribe to Meal Plan | ✓ | - | - | - | - |
| Manage Subscriptions | ✓ | - | - | - | - |
| Create Meal Plans | - | - | ✓ | - | - |
| Manage Daily Menu | - | - | ✓ | - | - |
| View Orders | - | - | ✓ | - | - |
| Update Order Status | - | - | ✓ | - | - |
| Vendor Verification | - | - | - | ✓ | - |
| **Payments** |
| Make Payment | ✓ | - | - | - | - |
| View Payment History | ✓ | ✓ | ✓ | - | ✓ |
| Generate Receipt | ✓ | ✓ | ✓ | - | - |
| Financial Reports | - | ✓ | ✓ | - | ✓ |
| **Maintenance** |
| Submit Request | ✓ | - | - | - | - |
| View Requests | ✓ | ✓ | - | - | - |
| Update Request Status | - | ✓ | - | - | - |
| Add Notes | - | ✓ | - | - | - |
| **Reviews & Ratings** |
| Write Property Review | ✓ | - | - | - | - |
| Write Vendor Review | ✓ | - | - | - | - |
| View Reviews | ✓ | ✓ | ✓ | ✓ | ✓ |
| Respond to Reviews | - | ✓ | ✓ | - | - |
| **Chat** |
| Send Messages | ✓ | ✓ | ✓ | - | - |
| View Conversations | ✓ | ✓ | ✓ | - | - |
| Image Attachments | ✓ | ✓ | ✓ | - | - |
| **Roommate Finder** |
| Create Profile | ✓ | - | - | - | - |
| Browse Profiles | ✓ | - | - | - | - |
| Send Connection Request | ✓ | - | - | - | - |
| Accept/Decline Requests | ✓ | - | - | - | - |
| **Documents** |
| Upload Documents | - | ✓ | ✓ | - | - |
| View Shared Documents | ✓ | ✓ | - | - | - |
| Download Documents | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Notifications** |
| Receive Notifications | ✓ | ✓ | ✓ | ✓ | ✓ |
| Configure Preferences | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Admin Features** |
| Verify Properties | - | - | - | ✓ | - |
| Verify Vendors | - | - | - | ✓ | - |
| Manage Complaints | - | - | - | ✓ | - |
| Content Management | - | - | - | ✓ | - |
| Create Announcements | - | - | - | ✓ | - |
| View Analytics | - | ✓ | ✓ | ✓ | ✓ |
| **Super Admin Features** |
| Platform Analytics | - | - | - | - | ✓ |
| Create Admin Accounts | - | - | - | - | ✓ |
| Manage Admins | - | - | - | - | ✓ |
| View Audit Logs | - | - | - | - | ✓ |
| Security Center | - | - | - | - | ✓ |
| Block/Unblock IPs | - | - | - | - | ✓ |
| Terminate Sessions | - | - | - | - | ✓ |
| **Referral Program** |
| Generate Referral Code | ✓ | ✓ | ✓ | - | - |
| View Referral Stats | ✓ | ✓ | ✓ | - | ✓ |
| Earn Rewards | ✓ | ✓ | ✓ | - | - |

## Error Handling

### Error Handling Strategy

The Nestify platform implements a comprehensive error handling strategy that provides clear feedback to users while maintaining security and logging detailed information for debugging.

#### Frontend Error Handling

**Form Validation Errors**
- Real-time validation feedback as users type
- Field-specific error messages displayed below inputs
- Visual indicators (red borders, error icons)
- Prevent form submission until all validation passes
- Example: "Email format is invalid" | "Password must be at least 8 characters"

**Network Errors**
- Detect network failures and timeouts
- Show user-friendly message with retry option
- Cache form data to prevent loss on network failure
- Automatic retry with exponential backoff for critical operations
- Example: "Unable to connect. Please check your internet connection and try again."

**API Error Responses**
- Parse error codes from backend
- Map error codes to user-friendly messages
- Display contextual error messages (toast for minor errors, modal for critical errors)
- Log errors to monitoring service (Sentry, LogRocket)
- Example API error: `{ "code": "PROPERTY_NOT_FOUND", "message": "The property you're looking for doesn't exist" }`

**UI Component Errors**
- React Error Boundaries to catch component crashes
- Fallback UI for crashed components
- "Something went wrong" message with refresh option
- Send error details to logging service
- Don't show technical stack traces to users

**Loading States**
- Skeleton loaders for initial page loads
- Spinner overlays for form submissions
- Progress indicators for multi-step processes
- Disable buttons during async operations to prevent double-submission

**404 and Route Errors**
- Custom 404 page with navigation options
- Redirect invalid routes to appropriate pages
- Suggest alternative pages based on URL
- Search functionality on error pages

#### Backend Error Handling

**Error Response Structure**
```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;           // Machine-readable error code
    message: string;        // User-friendly error message
    details?: any;          // Additional error context (dev only)
    timestamp: string;      // ISO 8601 timestamp
    requestId: string;      // Unique request identifier for debugging
  };
}
```

**HTTP Status Codes**
- `400 Bad Request` - Invalid input data, validation failures
- `401 Unauthorized` - Missing or invalid authentication token
- `403 Forbidden` - Authenticated but not authorized for this resource
- `404 Not Found` - Resource doesn't exist
- `409 Conflict` - Duplicate entry, conflicting state
- `422 Unprocessable Entity` - Semantic validation failure
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Unexpected server error
- `503 Service Unavailable` - Temporary unavailability (maintenance, overload)

**Database Errors**
- Catch connection errors and retry with exponential backoff
- Handle constraint violations (unique, foreign key)
- Transaction rollback on failure
- Log detailed database errors server-side
- Return generic message to client: "Unable to process request"

**Validation Errors**
- Use Zod schemas for request validation
- Return all validation errors in single response
- Field-level error messages
- Example:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "email": "Invalid email format",
      "phone": "Phone number must be 10 digits"
    }
  }
}
```

**Authentication Errors**
- Invalid credentials: Generic message to prevent user enumeration
- Expired token: Trigger automatic token refresh on client
- Missing token: Redirect to login page
- Rate limiting on failed login attempts

**Authorization Errors**
- Check role-based permissions on all protected routes
- Return 403 with clear message: "You don't have permission to access this resource"
- Log authorization failures for security monitoring

**Third-Party Service Errors**
- Payment gateway failures: Retry logic with circuit breaker
- Email service failures: Queue for later retry
- File storage failures: Fallback to local storage temporarily
- WebSocket connection failures: Automatic reconnection with exponential backoff

**Logging Strategy**
- Error logs: All 500 errors with full stack trace
- Warning logs: Validation failures, authorization denials
- Info logs: Successful operations (payment, verification)
- Debug logs: Development only
- Structured logging with context (userId, requestId, endpoint)
- Integration with monitoring tools (Sentry, Datadog, CloudWatch)

**Error Monitoring**
- Real-time error tracking with Sentry
- Set up alerts for critical errors (payment failures, authentication issues)
- Error rate thresholds trigger notifications
- Group similar errors to reduce noise
- Include user context (role, browser, OS) for debugging

## Testing Strategy

### Overview

The Nestify platform testing strategy focuses on ensuring reliability, security, and performance through a multi-layered approach. Since this is a full-stack web application with UI rendering, API endpoints, and infrastructure components, **property-based testing is NOT appropriate**. Instead, we use:

1. **Unit Tests** - Test individual functions and components
2. **Integration Tests** - Test API endpoints and database interactions
3. **End-to-End Tests** - Test complete user workflows
4. **Visual Regression Tests** - Detect UI changes
5. **Manual Testing** - Exploratory testing and edge cases

**Why No Property-Based Testing?**
- The platform is primarily UI-driven with CRUD operations
- Most functionality involves database operations, API calls, and side effects
- Infrastructure as code (deployment, configuration) is not suitable for PBT
- Testing approach focuses on concrete user scenarios rather than universal properties

### Unit Testing

**Frontend Unit Tests (React Components)**
- Framework: **Vitest** + **React Testing Library**
- Test component rendering with different props
- Test user interactions (clicks, form inputs)
- Test conditional rendering and state changes
- Mock external dependencies (API calls, context providers)
- Test custom hooks in isolation

**Example Test Structure:**
```typescript
describe('PropertyCard', () => {
  it('renders property details correctly', () => {
    // Render with test data
    // Assert expected elements are present
  });

  it('shows verification badge when property is verified', () => {
    // Render verified property
    // Assert badge is visible
  });

  it('calls onFavorite when favorite button is clicked', () => {
    // Render with mock callback
    // Click favorite button
    // Assert callback was called
  });
});
```

**Backend Unit Tests (Business Logic)**
- Framework: **Jest** or **Vitest**
- Test validation functions (email, phone, password strength)
- Test utility functions (date formatting, price calculations)
- Test service layer methods with mocked database
- Test authentication/authorization logic
- Mock external services (payment gateway, email service)

**Example Test Structure:**
```typescript
describe('PropertyService', () => {
  it('creates property with valid data', async () => {
    // Mock database call
    // Call service method
    // Assert correct data was inserted
  });

  it('throws error when landlord is not verified', async () => {
    // Mock unverified landlord
    // Expect error to be thrown
  });
});
```

**Coverage Goals:**
- Aim for 80%+ code coverage on business logic
- 100% coverage on critical paths (authentication, payments)
- Don't chase 100% coverage on UI components (diminishing returns)

### Integration Testing

**API Endpoint Tests**
- Framework: **Supertest** + **Jest**
- Test complete request/response cycle
- Test authentication and authorization
- Test database operations (create, read, update, delete)
- Test error scenarios (invalid input, missing auth, not found)
- Use test database that's reset between tests

**Example Test Structure:**
```typescript
describe('POST /api/properties', () => {
  it('creates property when landlord is authenticated', async () => {
    // Authenticate as landlord
    // Send valid property data
    // Assert 201 response
    // Assert property exists in database
  });

  it('returns 401 when not authenticated', async () => {
    // Send request without auth token
    // Assert 401 response
  });

  it('returns 403 when user is not a landlord', async () => {
    // Authenticate as tenant
    // Attempt to create property
    // Assert 403 response
  });

  it('returns 400 when required fields are missing', async () => {
    // Authenticate as landlord
    // Send incomplete data
    // Assert 400 response with validation errors
  });
});
```

**Database Integration Tests**
- Test database queries and transactions
- Test data integrity and constraints
- Test cascade deletes and updates
- Use Docker container for PostgreSQL test database
- Seed database with test data before each test suite
- Clean up after each test

**Third-Party Service Integration Tests**
- Mock external APIs in unit tests
- Use sandbox environments for integration tests
- Payment Gateway: Test with Razorpay test mode
- Email Service: Use email capture service (Mailhog, Mailtrap)
- File Storage: Use local storage or test bucket

**WebSocket/Real-time Tests**
- Test chat message delivery
- Test notification broadcasting
- Test connection handling and reconnection
- Test room-based messaging
- Use Socket.io client for testing

### End-to-End Testing

**E2E Testing Framework: Playwright**
- Test complete user workflows across multiple pages
- Test in real browsers (Chromium, Firefox, WebKit)
- Test responsive layouts (desktop, tablet, mobile viewports)
- Visual regression testing with screenshots

**Critical User Journeys to Test:**

1. **Tenant Property Search and Booking**
   - Navigate to landing page
   - Search for properties with filters
   - View property details
   - Book a visit
   - Receive confirmation

2. **Landlord Property Listing**
   - Register as landlord
   - Upload documents
   - Create property listing
   - Upload images
   - Submit for verification
   - Check verification status

3. **Food Subscription Flow**
   - Browse food vendors
   - View meal plans
   - Subscribe to a plan
   - Make payment
   - View subscription in dashboard

4. **Chat Communication**
   - Tenant initiates chat with landlord
   - Send text message
   - Upload image
   - Verify message delivery
   - Check read status

5. **Admin Verification Process**
   - Login as admin
   - Review pending property verification
   - View documents
   - Approve property
   - Verify property shows as verified

**Example E2E Test:**
```typescript
test('tenant can search and book property visit', async ({ page }) => {
  // Navigate to landing page
  await page.goto('/');
  
  // Search for properties
  await page.fill('[data-testid="search-location"]', 'LLRM Medical College');
  await page.click('[data-testid="search-button"]');
  
  // Wait for results
  await page.waitForSelector('[data-testid="property-card"]');
  
  // Click first property
  await page.click('[data-testid="property-card"]');
  
  // Book a visit
  await page.click('[data-testid="book-visit-button"]');
  await page.selectOption('[data-testid="visit-date"]', '2024-02-15');
  await page.selectOption('[data-testid="visit-time"]', '10:00 AM');
  await page.click('[data-testid="confirm-booking"]');
  
  // Verify confirmation
  await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
});
```

**E2E Test Best Practices:**
- Use data-testid attributes for stable selectors
- Run tests against staging environment
- Parallelize test execution for speed
- Record videos of failed tests for debugging
- Run smoke tests on every deployment

### Visual Regression Testing

**Tool: Playwright with Screenshot Comparison**
- Capture screenshots of key UI components and pages
- Compare against baseline images
- Flag visual differences for review
- Useful for detecting unintended CSS changes

**Components to Test:**
- Landing page hero section
- Property card in grid and list views
- Dashboard widgets across all roles
- Form layouts (login, registration)
- Modal dialogs
- Mobile responsive layouts

**Example Visual Test:**
```typescript
test('property card matches baseline', async ({ page }) => {
  await page.goto('/properties');
  const propertyCard = page.locator('[data-testid="property-card"]').first();
  expect(await propertyCard.screenshot()).toMatchSnapshot('property-card.png');
});
```

### Performance Testing

**Tools: Lighthouse CI, WebPageTest**
- Measure page load times
- Test Time to Interactive (TTI)
- Measure First Contentful Paint (FCP)
- Test Largest Contentful Paint (LCP)
- Measure Cumulative Layout Shift (CLS)

**Performance Goals:**
- Landing page: < 2 seconds load time on 3G
- Dashboard pages: < 1.5 seconds after authentication
- Lighthouse score: 90+ for performance
- Images: Lazy loading, WebP format, responsive sizes
- JavaScript: Code splitting, tree shaking
- API responses: < 500ms for most endpoints

**Load Testing:**
- Tool: **k6** or **Artillery**
- Simulate concurrent users (100, 500, 1000)
- Test API endpoint throughput
- Test database connection pooling
- Test WebSocket connection limits
- Identify bottlenecks and optimize

### Security Testing

**Automated Security Scans:**
- Dependency vulnerability scanning (npm audit, Snyk)
- OWASP Top 10 checks
- SQL injection testing
- XSS vulnerability testing
- CSRF protection verification

**Authentication & Authorization Tests:**
- Test JWT token expiration and refresh
- Test role-based access control
- Test password hashing (bcrypt)
- Test rate limiting on login attempts
- Test session hijacking prevention

**Penetration Testing:**
- Manual security testing by security professionals
- Test for common vulnerabilities
- Test file upload restrictions
- Test input sanitization
- Test API rate limiting

### Accessibility Testing

**Automated Accessibility Testing:**
- Tool: **axe-core** integrated with Playwright
- Test WCAG 2.1 Level AA compliance
- Check color contrast ratios
- Verify keyboard navigation
- Test screen reader compatibility

**Manual Accessibility Testing:**
- Test with actual screen readers (NVDA, JAWS, VoiceOver)
- Test keyboard-only navigation
- Test with browser zoom (up to 200%)
- Test with high contrast mode
- Ensure all interactive elements have focus indicators

**Example Accessibility Test:**
```typescript
test('landing page passes accessibility checks', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
```

### Test Environment Setup

**Local Development:**
- Docker Compose for database and services
- Test database seeded with sample data
- Environment variables for test mode
- Mock payment gateway responses
- Mock email service

**CI/CD Pipeline:**
- GitHub Actions or GitLab CI
- Run unit tests on every commit
- Run integration tests on pull requests
- Run E2E tests before deployment
- Block merge if tests fail

**Test Data Management:**
- Use factory functions for test data generation
- Seed database with realistic test data
- Clean database between test suites
- Use transaction rollback for fast cleanup
- Separate test data from production data

**Example Factory Function:**
```typescript
function createTestProperty(overrides = {}) {
  return {
    id: faker.string.uuid(),
    title: faker.location.streetAddress(),
    type: 'PG',
    rent: 5000,
    verified: false,
    status: 'ACTIVE',
    ...overrides
  };
}
```

### Testing Timeline

**Phase 1: Foundation (Weeks 1-2)**
- Set up testing frameworks (Vitest, Playwright)
- Configure test databases
- Write initial unit tests for core utilities
- Set up CI/CD pipeline

**Phase 2: Component Testing (Weeks 3-4)**
- Unit test all UI components
- Unit test service layer methods
- Integration test authentication APIs
- E2E test user registration and login

**Phase 3: Feature Testing (Weeks 5-8)**
- Integration test property APIs
- Integration test food vendor APIs
- E2E test property search and booking
- E2E test food subscription flow
- Visual regression tests for key components

**Phase 4: Advanced Testing (Weeks 9-10)**
- Performance testing and optimization
- Security testing and fixes
- Accessibility testing and remediation
- Load testing with simulated users

**Phase 5: Continuous Testing (Ongoing)**
- Write tests for new features
- Update tests when requirements change
- Monitor test coverage and maintain 80%+
- Review and refactor flaky tests
- Add regression tests for reported bugs

### Test Documentation

**Test Naming Convention:**
```typescript
// Pattern: describe what, test scenario, assert expected outcome
describe('PropertyCard component', () => {
  it('displays verification badge when property is verified', () => {
    // Test implementation
  });
});
```

**Test Organization:**
```
tests/
├── unit/
│   ├── components/
│   │   ├── PropertyCard.test.tsx
│   │   ├── MealPlanCard.test.tsx
│   ├── services/
│   │   ├── PropertyService.test.ts
│   │   ├── AuthService.test.ts
│   └── utils/
│       ├── validation.test.ts
│       └── formatting.test.ts
├── integration/
│   ├── api/
│   │   ├── properties.test.ts
│   │   ├── auth.test.ts
│   │   └── payments.test.ts
│   └── database/
│       └── queries.test.ts
├── e2e/
│   ├── tenant-flows.spec.ts
│   ├── landlord-flows.spec.ts
│   ├── vendor-flows.spec.ts
│   └── admin-flows.spec.ts
├── visual/
│   └── component-snapshots.spec.ts
└── fixtures/
    ├── users.ts
    ├── properties.ts
    └── subscriptions.ts
```

### Success Metrics

**Test Coverage:**
- Overall code coverage: 80%+
- Critical paths coverage: 100%
- Service layer coverage: 90%+

**Test Reliability:**
- Test flakiness: < 1%
- All tests pass before deployment
- No skipped or disabled tests in main branch

**Test Performance:**
- Unit tests: Complete in < 30 seconds
- Integration tests: Complete in < 2 minutes
- E2E tests: Complete in < 10 minutes
- Full test suite: Complete in < 15 minutes

**Defect Detection:**
- Catch 95%+ of bugs before production
- Zero critical bugs in production
- Regression rate: < 2%

---

## Summary

The Nestify platform design provides a comprehensive blueprint for building a modern, scalable multi-role rental and food subscription platform. The design emphasizes:

- **User-centric design** with mobile-first responsive layouts
- **Trust and transparency** through verification badges and reviews
- **Role-based access control** with five distinct user experiences
- **Real-time communication** via WebSockets for chat and notifications
- **Robust error handling** with clear user feedback
- **Comprehensive testing** across unit, integration, E2E, and accessibility layers
- **Performance optimization** with image optimization, code splitting, and caching
- **Security-first approach** with authentication, authorization, and input validation
- **Scalable architecture** using Next.js, PostgreSQL, and modern best practices

This design document serves as the foundation for implementation, guiding development teams through the technical requirements, component structure, API design, and testing strategy needed to deliver a high-quality platform for the Meerut market.
