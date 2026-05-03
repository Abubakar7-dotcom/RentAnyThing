# Design Document: RentAnything Platform

## Overview

RentAnything is a production-level peer-to-peer rental marketplace that enables users to list items for rent and browse/rent items from other users. The platform manages the complete rental lifecycle from listing creation through booking to item return, providing a secure, scalable, and user-friendly marketplace for the sharing economy.

### Design Goals

1. **Scalability**: Architecture designed to handle growth from hundreds to thousands of concurrent users
2. **Security**: Multi-layered security with authentication, authorization, input validation, and data protection
3. **Performance**: Fast load times (<3s on 3G), optimized queries, efficient caching strategies
4. **Maintainability**: Clear separation of concerns, modular design, comprehensive documentation
5. **Testability**: Design supports unit, integration, and property-based testing

### Key Features

- **User Management**: Session-based authentication with role-based access control (Guest, User, Admin)
- **Listing Management**: Full CRUD operations for rental listings with image uploads and availability calendars
- **Rental System**: Complete booking workflow with date conflict prevention and status tracking
- **Payment Simulation**: Simulated payment processing with deposit management
- **Notifications**: Real-time in-app notifications with optional email alerts
- **Reviews & Ratings**: User reviews with aggregated ratings and helpfulness voting
- **Search & Discovery**: Advanced filtering, sorting, and search with autocomplete
- **Admin Tools**: Comprehensive admin dashboard for platform management and monitoring

## Architecture

### High-Level System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Web Browser]
        PWA[Progressive Web App]
    end
    
    subgraph "Frontend Layer - React + Vite"
        UI[UI Components]
        State[State Management<br/>Context API + React Query]
        Router[React Router]
    end
    
    subgraph "Backend Layer - Next.js API"
        API[API Routes]
        Auth[Auth Middleware]
        Validation[Request Validation]
        Business[Business Logic]
    end
    
    subgraph "Data Layer"
        DB[(PostgreSQL<br/>Database)]
        Cache[(Redis Cache)]
        Storage[File Storage<br/>Cloudinary/S3]
    end
    
    subgraph "External Services"
        Email[Email Service<br/>SendGrid/Resend]
        Monitor[Monitoring<br/>Sentry]
        CDN[CDN<br/>Cloudflare]
    end
    
    Browser --> UI
    PWA --> UI
    UI --> State
    State --> Router
    Router --> API
    API --> Auth
    Auth --> Validation
    Validation --> Business
    Business --> DB
    Business --> Cache
    Business --> Storage
    Business --> Email
    API --> Monitor
    Storage --> CDN
    CDN --> Browser
```

### Component Interaction Patterns

**Request Flow:**
1. User interacts with UI component
2. Component dispatches action through state management
3. State management triggers API call via React Query
4. API route receives request and validates authentication
5. Middleware validates request schema and rate limits
6. Business logic processes request and interacts with database
7. Response flows back through layers with caching where appropriate

**Authentication Flow:**
1. User submits credentials to `/api/auth/login`
2. API validates credentials against database
3. On success, creates session and sets HTTP-only cookie
4. Frontend stores user data in AuthContext
5. Protected routes check authentication via middleware
6. Session expires after 24 hours of inactivity

### Technology Stack Justification

**Frontend: React + Vite**
- Fast development with Hot Module Replacement (HMR)
- Modern build tooling with optimized production builds
- Excellent developer experience with TypeScript support
- Large ecosystem of libraries and components
- Strong community support and documentation

**Backend: Next.js API Routes**
- Unified TypeScript codebase with frontend
- Built-in API route handling with middleware support
- Server-side rendering capabilities for SEO
- Simplified deployment to Vercel
- Built-in image optimization
- File-based routing for API endpoints

**Database: PostgreSQL**
- ACID compliance for data integrity
- Strong support for complex queries and joins
- JSON/JSONB support for flexible data structures
- Excellent performance with proper indexing
- Mature ecosystem with ORMs (Prisma, TypeORM)
- Built-in full-text search capabilities

**State Management: Context API + React Query**
- Context API for global UI state (auth, notifications)
- React Query for server state with automatic caching
- Optimistic updates for better UX
- Automatic background refetching
- Built-in loading and error states
- Reduced boilerplate compared to Redux

**Authentication: Session-Based**
- More secure with HTTP-only cookies
- Simpler server-side session management
- Easier logout and session invalidation
- Better for web applications with frequent API calls
- No token refresh complexity

## Components and Interfaces

### Frontend Component Hierarchy

```
App
├── AuthProvider (Context)
├── NotificationProvider (Context)
├── Router
│   ├── PublicRoutes
│   │   ├── LandingPage
│   │   │   ├── Hero
│   │   │   ├── FeaturedListings
│   │   │   ├── Categories
│   │   │   └── RecentlyViewed
│   │   ├── AuthPage
│   │   │   ├── LoginForm
│   │   │   └── SignupForm
│   │   ├── BrowsePage
│   │   │   ├── SearchBar
│   │   │   ├── FilterPanel
│   │   │   ├── SortDropdown
│   │   │   └── ListingGrid
│   │   ├── ProductDetailPage
│   │   │   ├── ImageGallery
│   │   │   ├── ListingInfo
│   │   │   ├── AvailabilityCalendar
│   │   │   ├── BookingForm
│   │   │   ├── ReviewsList
│   │   │   └── QuestionsSection
│   │   ├── CategoriesPage
│   │   └── AboutPage
│   └── ProtectedRoutes
│       ├── Dashboard
│       │   ├── DashboardLayout
│       │   ├── MyListings
│       │   ├── MyRentals
│       │   ├── RentalRequests
│       │   ├── Wishlist
│       │   └── RecentlyViewed
│       ├── RentOutPage (Create/Edit Listing)
│       │   ├── ListingForm
│       │   ├── ImageUploader
│       │   └── AvailabilitySettings
│       ├── SettingsPage
│       │   ├── ProfileSettings
│       │   ├── PasswordChange
│       │   └── NotificationPreferences
│       └── AdminDashboard (Admin only)
│           ├── UserManagement
│           ├── ListingManagement
│           ├── RentalManagement
│           ├── AuditLogs
│           └── SystemHealth
└── SharedComponents
    ├── Navbar
    ├── Footer
    ├── NotificationDropdown
    ├── ListingCard
    ├── Modal
    ├── Toast
    └── ErrorBoundary
```

### Key Component Interfaces

**ListingCard Component:**
```typescript
interface ListingCardProps {
  listing: {
    id: string;
    name: string;
    description: string;
    category: string;
    dailyPrice: number;
    depositAmount: number;
    images: string[];
    averageRating: number;
    reviewCount: number;
    owner: {
      id: string;
      name: string;
      profilePicture: string;
    };
  };
  onWishlistToggle?: (listingId: string) => void;
  isInWishlist?: boolean;
  showOwner?: boolean;
}
```

**AvailabilityCalendar Component:**
```typescript
interface AvailabilityCalendarProps {
  listingId: string;
  unavailableDates: Date[];
  onDateSelect: (startDate: Date, endDate: Date) => void;
  selectedDates?: { start: Date; end: Date };
  minDays?: number;
  maxDays?: number;
}
```

**BookingForm Component:**
```typescript
interface BookingFormProps {
  listing: Listing;
  selectedDates: { start: Date; end: Date };
  onSubmit: (bookingData: BookingRequest) => Promise<void>;
  isLoading: boolean;
}

interface BookingRequest {
  listingId: string;
  startDate: string;
  endDate: string;
  totalCost: number;
  depositAmount: number;
}
```

### Backend API Structure

**API Route Organization:**
```
/api
├── /auth
│   ├── POST /signup
│   ├── POST /login
│   ├── POST /logout
│   └── GET /session
├── /listings
│   ├── GET / (with query params: search, category, minPrice, maxPrice, sortBy, page)
│   ├── GET /:id
│   ├── POST / (authenticated)
│   ├── PUT /:id (owner only)
│   └── DELETE /:id (owner or admin)
├── /rentals
│   ├── POST / (authenticated)
│   ├── GET /my-rentals (authenticated)
│   ├── GET /my-requests (authenticated)
│   ├── PUT /:id/approve (owner only)
│   ├── PUT /:id/reject (owner only)
│   └── PUT /:id/cancel (renter only)
├── /reviews
│   ├── POST / (authenticated, completed rental required)
│   ├── GET /listing/:listingId
│   └── POST /:id/helpful (authenticated)
├── /notifications
│   ├── GET / (authenticated)
│   ├── PUT /:id/read (authenticated)
│   └── PUT /read-all (authenticated)
├── /wishlist
│   ├── GET / (authenticated)
│   ├── POST / (authenticated)
│   └── DELETE /:listingId (authenticated)
├── /recently-viewed
│   ├── GET / (authenticated)
│   └── POST / (authenticated)
├── /questions
│   ├── POST / (authenticated)
│   └── PUT /:id/answer (owner only)
├── /users
│   ├── GET /profile (authenticated)
│   ├── PUT /profile (authenticated)
│   └── DELETE /account (authenticated)
├── /admin
│   ├── GET /users (admin only)
│   ├── PUT /users/:id/role (admin only)
│   ├── DELETE /users/:id (admin only)
│   ├── GET /listings (admin only)
│   ├── DELETE /listings/:id (admin only)
│   ├── GET /rentals (admin only)
│   ├── PUT /rentals/:id/status (admin only)
│   └── GET /audit-logs (admin only)
├── /upload
│   └── POST /image (authenticated)
└── /health
    └── GET /
```

### Middleware Stack

**Request Processing Pipeline:**
```typescript
// 1. CORS Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));

// 2. Security Headers (Helmet)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
    }
  }
}));

// 3. Rate Limiting
app.use('/api/auth', rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5 // 5 requests per minute
}));

app.use('/api', rateLimit({
  windowMs: 60 * 1000,
  max: 100 // 100 requests per minute
}));

// 4. Body Parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// 5. Session Management
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// 6. Authentication Middleware (for protected routes)
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// 7. Authorization Middleware
const requireAdmin = (req, res, next) => {
  if (req.session.userRole !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
};

// 8. Request Validation Middleware
const validateRequest = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: result.error.errors 
    });
  }
  req.validatedData = result.data;
  next();
};

// 9. Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined
    }
  });
});
```

## Data Models

### Complete Database Schema

```mermaid
erDiagram
    Users ||--o{ Listings : owns
    Users ||--o{ Rentals : rents
    Users ||--o{ Reviews : writes
    Users ||--o{ Questions : asks
    Users ||--o{ Notifications : receives
    Users ||--o{ Wishlist : has
    Users ||--o{ RecentlyViewed : views
    Users ||--o{ AuditLogs : performs
    Users ||--o{ Payments : makes
    
    Listings ||--o{ ListingImages : has
    Listings ||--o{ Rentals : booked_for
    Listings ||--o{ Reviews : receives
    Listings ||--o{ Questions : about
    Listings ||--o{ Wishlist : saved_in
    Listings ||--o{ RecentlyViewed : viewed_as
    
    Rentals ||--|| Payments : has
    Rentals ||--o{ DepositTransactions : has
    Rentals ||--o{ Notifications : triggers
    
    Users {
        uuid id PK
        string email UK
        string password_hash
        string full_name
        enum role
        string profile_picture_url
        timestamp created_at
        timestamp updated_at
        boolean is_deleted
    }
    
    Listings {
        uuid id PK
        uuid owner_id FK
        string name
        text description
        string category
        decimal daily_price
        decimal deposit_amount
        enum status
        decimal average_rating
        int review_count
        timestamp created_at
        timestamp updated_at
    }
    
    ListingImages {
        uuid id PK
        uuid listing_id FK
        string image_url
        int display_order
        string original_filename
        int file_size
        string mime_type
        int width
        int height
    }
    
    Rentals {
        uuid id PK
        uuid listing_id FK
        uuid renter_id FK
        date start_date
        date end_date
        decimal total_cost
        decimal deposit_amount
        enum status
        timestamp created_at
        timestamp updated_at
    }
    
    Payments {
        uuid id PK
        uuid rental_id FK
        uuid payer_id FK
        decimal rental_cost
        decimal deposit_amount
        decimal total_amount
        enum payment_status
        string payment_method
        timestamp transaction_date
        timestamp created_at
        timestamp updated_at
    }
    
    DepositTransactions {
        uuid id PK
        uuid rental_id FK
        decimal deposit_amount
        enum status
        timestamp held_at
        timestamp released_at
        text notes
    }
    
    Reviews {
        uuid id PK
        uuid listing_id FK
        uuid user_id FK
        int rating
        text comment
        int helpful_count
        timestamp created_at
    }
    
    Questions {
        uuid id PK
        uuid listing_id FK
        uuid asker_id FK
        text question
        text answer
        uuid answerer_id FK
        timestamp created_at
        timestamp answered_at
    }
    
    Notifications {
        uuid id PK
        uuid user_id FK
        string type
        string title
        text message
        string related_entity_type
        uuid related_entity_id
        boolean is_read
        timestamp created_at
    }
    
    Wishlist {
        uuid id PK
        uuid user_id FK
        uuid listing_id FK
        text notes
        timestamp created_at
    }
    
    RecentlyViewed {
        uuid id PK
        uuid user_id FK
        uuid listing_id FK
        timestamp viewed_at
    }
    
    AuditLogs {
        uuid id PK
        uuid user_id FK
        string action_type
        string entity_type
        uuid entity_id
        jsonb old_values
        jsonb new_values
        string ip_address
        string user_agent
        timestamp created_at
    }
```

### Database Schema SQL

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('guest', 'user', 'admin')),
    profile_picture_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Listings Table
CREATE TABLE listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    daily_price DECIMAL(10, 2) NOT NULL CHECK (daily_price > 0),
    deposit_amount DECIMAL(10, 2) NOT NULL CHECK (deposit_amount >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'unavailable', 'deleted')),
    average_rating DECIMAL(2, 1) DEFAULT 0.0 CHECK (average_rating >= 0 AND average_rating <= 5),
    review_count INTEGER DEFAULT 0 CHECK (review_count >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Listing Images Table
CREATE TABLE listing_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    original_filename VARCHAR(255),
    file_size INTEGER,
    mime_type VARCHAR(50),
    width INTEGER,
    height INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Rentals Table
CREATE TABLE rentals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE RESTRICT,
    renter_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_cost DECIMAL(10, 2) NOT NULL CHECK (total_cost > 0),
    deposit_amount DECIMAL(10, 2) NOT NULL CHECK (deposit_amount >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_dates CHECK (end_date > start_date),
    CONSTRAINT future_start CHECK (start_date >= CURRENT_DATE)
);

-- Payments Table
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rental_id UUID NOT NULL REFERENCES rentals(id) ON DELETE RESTRICT,
    payer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    rental_cost DECIMAL(10, 2) NOT NULL CHECK (rental_cost > 0),
    deposit_amount DECIMAL(10, 2) NOT NULL CHECK (deposit_amount >= 0),
    total_amount DECIMAL(10, 2) NOT NULL CHECK (total_amount > 0),
    payment_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'refunded', 'failed')),
    payment_method VARCHAR(50) DEFAULT 'simulated',
    transaction_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Deposit Transactions Table
CREATE TABLE deposit_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rental_id UUID NOT NULL REFERENCES rentals(id) ON DELETE RESTRICT,
    deposit_amount DECIMAL(10, 2) NOT NULL CHECK (deposit_amount >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'held' CHECK (status IN ('held', 'refunded', 'forfeited')),
    held_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    released_at TIMESTAMP WITH TIME ZONE,
    notes TEXT
);

-- Reviews Table
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    helpful_count INTEGER DEFAULT 0 CHECK (helpful_count >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(listing_id, user_id)
);

-- Questions Table
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    asker_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    answer TEXT,
    answerer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    answered_at TIMESTAMP WITH TIME ZONE
);

-- Notifications Table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    related_entity_type VARCHAR(50),
    related_entity_id UUID,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Wishlist Table
CREATE TABLE wishlist (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, listing_id)
);

-- Recently Viewed Table
CREATE TABLE recently_viewed (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    viewed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Audit Logs Table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action_type VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for Performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

CREATE INDEX idx_listings_owner_id ON listings(owner_id);
CREATE INDEX idx_listings_category ON listings(category);
CREATE INDEX idx_listings_status ON listings(status);
CREATE INDEX idx_listings_created_at ON listings(created_at DESC);
CREATE INDEX idx_listings_daily_price ON listings(daily_price);
CREATE INDEX idx_listings_average_rating ON listings(average_rating DESC);

CREATE INDEX idx_listing_images_listing_id ON listing_images(listing_id);

CREATE INDEX idx_rentals_listing_id ON rentals(listing_id);
CREATE INDEX idx_rentals_renter_id ON rentals(renter_id);
CREATE INDEX idx_rentals_status ON rentals(status);
CREATE INDEX idx_rentals_dates ON rentals(start_date, end_date);

CREATE INDEX idx_payments_rental_id ON payments(rental_id);
CREATE INDEX idx_payments_payer_id ON payments(payer_id);

CREATE INDEX idx_deposit_transactions_rental_id ON deposit_transactions(rental_id);

CREATE INDEX idx_reviews_listing_id ON reviews(listing_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);

CREATE INDEX idx_questions_listing_id ON questions(listing_id);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

CREATE INDEX idx_wishlist_user_id ON wishlist(user_id);
CREATE INDEX idx_wishlist_listing_id ON wishlist(listing_id);

CREATE INDEX idx_recently_viewed_user_id ON recently_viewed(user_id);
CREATE INDEX idx_recently_viewed_viewed_at ON recently_viewed(viewed_at DESC);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action_type ON audit_logs(action_type);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- Triggers for Updated At
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_listings_updated_at BEFORE UPDATE ON listings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rentals_updated_at BEFORE UPDATE ON rentals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger for Rating Aggregation
CREATE OR REPLACE FUNCTION update_listing_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE listings
    SET 
        average_rating = (
            SELECT COALESCE(ROUND(AVG(rating)::numeric, 1), 0.0)
            FROM reviews
            WHERE listing_id = NEW.listing_id
        ),
        review_count = (
            SELECT COUNT(*)
            FROM reviews
            WHERE listing_id = NEW.listing_id
        )
    WHERE id = NEW.listing_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_listing_rating_on_review AFTER INSERT OR UPDATE OR DELETE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_listing_rating();
```

### Data Validation Rules

**User Data:**
- Email: Valid email format, unique, max 255 characters
- Password: Min 8 characters, must contain uppercase, lowercase, number, special character
- Full Name: Min 2 characters, max 255 characters
- Role: One of ['guest', 'user', 'admin']

**Listing Data:**
- Name: Min 3 characters, max 255 characters
- Description: Min 20 characters, max 5000 characters
- Category: One of predefined categories
- Daily Price: Positive decimal, max 2 decimal places
- Deposit Amount: Non-negative decimal, max 2 decimal places
- Images: Max 5 images, each max 5MB, formats: JPEG, PNG, WebP

**Rental Data:**
- Start Date: At least 24 hours in future
- End Date: After start date
- Duration: Min 1 day, max 90 days
- Dates: No overlap with existing rentals for same listing

**Review Data:**
- Rating: Integer between 1 and 5
- Comment: Optional, max 2000 characters
- User must have completed rental for the listing
- One review per user per listing

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Before defining the correctness properties, I need to assess whether property-based testing (PBT) is appropriate for this platform.

**PBT Applicability Assessment:**

This platform includes a mix of features:
- **Suitable for PBT**: Business logic (rental date validation, price calculations, search/filter logic, availability checking, rating aggregation)
- **NOT suitable for PBT**: UI rendering, database CRUD operations, external service integrations (email, file storage), session management

**Decision**: PBT IS APPLICABLE for core business logic components. I will define properties for:
1. Rental date conflict detection
2. Price and cost calculations
3. Search and filtering logic
4. Rating aggregation
5. Availability calendar logic
6. Input validation functions

For infrastructure components (database operations, file uploads, authentication), I will rely on integration tests and unit tests with specific examples.

Now I'll perform the prework analysis for testable acceptance criteria:


### Property 1: Password Validation Requirements

*For any* string input, the password validation function SHALL correctly identify whether it meets all requirements (minimum 8 characters, at least one uppercase letter, one lowercase letter, one number, and one special character).

**Validates: Requirements 1.9**

### Property 2: Daily Price Validation

*For any* numeric input, the daily price validation function SHALL accept only positive numbers with maximum two decimal places and reject all other inputs.

**Validates: Requirements 3.3**

### Property 3: Deposit Amount Validation

*For any* numeric input, the deposit amount validation function SHALL accept only non-negative numbers with maximum two decimal places and reject all other inputs.

**Validates: Requirements 3.4**

### Property 4: Search Query Matching

*For any* search query string and any set of listings, the search filter function SHALL return only listings where the query appears (case-insensitive) in the name, description, or category fields.

**Validates: Requirements 4.4**

### Property 5: Case-Insensitive Search Equivalence

*For any* search query string, the search results SHALL be identical regardless of the case of the query string (e.g., "camera" and "CAMERA" and "CaMeRa" return the same results).

**Validates: Requirements 4.5**

### Property 6: Rental Cost Calculation

*For any* valid daily price, start date, and end date, the total cost calculation SHALL equal (daily_price × number_of_days) + deposit_amount, where number_of_days = (end_date - start_date).

**Validates: Requirements 5.4, 19.4**

### Property 7: Email Format Validation

*For any* string input, the email validation function SHALL correctly identify valid email formats according to standard email regex patterns and reject invalid formats.

**Validates: Requirements 9.8**

### Property 8: Date Range Validation

*For any* pair of dates (start_date, end_date), the date range validation SHALL reject the pair if end_date is not strictly after start_date.

**Validates: Requirements 9.9**

### Property 9: Future Date Validation

*For any* date input, the start date validation SHALL reject dates that are in the past relative to the current date.

**Validates: Requirements 9.10**

### Property 10: Date Overlap Detection

*For any* two date ranges (new_start, new_end) and (existing_start, existing_end), the overlap detection function SHALL return true if and only if (new_start <= existing_end) AND (new_end >= existing_start).

**Validates: Requirements 20.4**

### Property 11: Price Range Filtering

*For any* set of listings and any price range (minPrice, maxPrice), the price filter function SHALL return only listings where daily_price >= minPrice AND daily_price <= maxPrice.

**Validates: Requirements 24.5**

### Property 12: Availability Date Filtering

*For any* set of listings with associated rentals and any requested date range, the availability filter SHALL exclude listings that have rental date ranges overlapping with the requested range.

**Validates: Requirements 24.7**

### Property 13: Average Rating Calculation

*For any* set of reviews with ratings, the average rating calculation SHALL equal ROUND(SUM(ratings) / COUNT(reviews), 1) and be within the range [0.0, 5.0].

**Validates: Requirements 29.4**

## Error Handling

### Error Classification

**Client Errors (4xx):**
- 400 Bad Request: Invalid input data, validation failures
- 401 Unauthorized: Missing or invalid authentication
- 403 Forbidden: Insufficient permissions for action
- 404 Not Found: Requested resource does not exist
- 409 Conflict: Resource conflict (e.g., date overlap, duplicate email)
- 429 Too Many Requests: Rate limit exceeded

**Server Errors (5xx):**
- 500 Internal Server Error: Unexpected server error
- 503 Service Unavailable: Database connection failure, external service down

### Error Response Format

```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;           // Machine-readable error code
    message: string;        // Human-readable error message
    details?: object;       // Additional error details (validation errors, etc.)
    timestamp: string;      // ISO 8601 timestamp
    requestId?: string;     // Request correlation ID for debugging
  };
}
```

### Error Handling Strategies

**Frontend Error Handling:**
1. **Global Error Boundary**: Catches React component errors and displays fallback UI
2. **API Error Interceptor**: Centralized handling of API errors with retry logic
3. **Toast Notifications**: User-friendly error messages for failed operations
4. **Form Validation**: Real-time validation with field-specific error messages
5. **Offline Detection**: Display offline indicator and queue non-critical requests
6. **Session Expiry**: Save form data to localStorage and redirect to login

**Backend Error Handling:**
1. **Centralized Error Middleware**: Catches all errors and formats responses consistently
2. **Validation Errors**: Detailed field-level validation errors using Zod/Joi
3. **Database Errors**: Catch and translate database errors to user-friendly messages
4. **File Upload Errors**: Handle file size, type, and malicious content errors
5. **Rate Limit Errors**: Return 429 with Retry-After header
6. **Logging**: Log all errors with severity levels and correlation IDs

### Edge Cases

**Date and Time Handling:**
- Midnight transitions: Use date-only comparisons for rental dates
- Timezone differences: Store all dates in UTC, convert for display
- Partial day overlaps: Treat any overlap as conflict
- Leap years: Use standard date libraries (date-fns, dayjs)

**Concurrent Operations:**
- Double booking prevention: Use database row-level locking
- Race conditions: Implement optimistic locking with version numbers
- Session conflicts: Last-write-wins for profile updates

**Data Integrity:**
- Orphaned records: Implement cascading deletes and cleanup jobs
- Soft deletes: Mark records as deleted instead of hard delete
- Referential integrity: Use foreign key constraints

**File Uploads:**
- Large files: Implement chunked uploads for files >5MB
- Failed uploads: Allow retry without losing form data
- Malicious files: Validate MIME type and file signatures
- Storage failures: Implement fallback to local storage

## Testing Strategy

### Testing Pyramid

```
                    /\
                   /  \
                  / E2E \
                 /  Tests \
                /----------\
               /            \
              /  Integration \
             /     Tests      \
            /------------------\
           /                    \
          /    Unit Tests +      \
         /   Property-Based Tests \
        /--------------------------\
```

### Unit Testing

**Scope**: Pure functions, utility functions, business logic

**Tools**: Jest or Vitest

**Coverage Target**: 80% for utility functions and business logic

**Examples:**
- Password validation function
- Email validation function
- Price calculation functions
- Date overlap detection
- Search filtering logic
- Rating aggregation

**Test Structure:**
```typescript
describe('passwordValidation', () => {
  it('should accept valid passwords', () => {
    expect(validatePassword('Test123!')).toBe(true);
  });
  
  it('should reject passwords without uppercase', () => {
    expect(validatePassword('test123!')).toBe(false);
  });
  
  // ... more specific examples
});
```

### Property-Based Testing

**Scope**: Business logic with universal properties

**Tools**: fast-check (JavaScript/TypeScript)

**Configuration**: Minimum 100 iterations per property test

**Test Tagging Format:**
```typescript
/**
 * Feature: rent-anything-platform, Property 1: Password Validation Requirements
 * For any string input, the password validation function SHALL correctly identify
 * whether it meets all requirements.
 */
test('password validation property', () => {
  fc.assert(
    fc.property(fc.string(), (password) => {
      const result = validatePassword(password);
      const hasUpper = /[A-Z]/.test(password);
      const hasLower = /[a-z]/.test(password);
      const hasNumber = /[0-9]/.test(password);
      const hasSpecial = /[!@#$%^&*]/.test(password);
      const hasLength = password.length >= 8;
      
      const expected = hasUpper && hasLower && hasNumber && hasSpecial && hasLength;
      return result === expected;
    }),
    { numRuns: 100 }
  );
});
```

**Property Tests to Implement:**
1. Password validation (Property 1)
2. Price validation (Property 2)
3. Deposit validation (Property 3)
4. Search filtering (Property 4)
5. Case-insensitive search (Property 5)
6. Cost calculation (Property 6)
7. Email validation (Property 7)
8. Date range validation (Property 8)
9. Future date validation (Property 9)
10. Date overlap detection (Property 10)
11. Price range filtering (Property 11)
12. Availability filtering (Property 12)
13. Rating aggregation (Property 13)

### Integration Testing

**Scope**: API endpoints, database operations, external services

**Tools**: Supertest for API testing, test database for isolation

**Examples:**
- User signup and login flow
- Listing CRUD operations
- Rental request and approval flow
- Payment processing
- Notification creation
- File upload and storage

**Test Structure:**
```typescript
describe('POST /api/listings', () => {
  it('should create a listing with valid data', async () => {
    const response = await request(app)
      .post('/api/listings')
      .set('Cookie', authCookie)
      .send(validListingData)
      .expect(201);
      
    expect(response.body.data).toHaveProperty('id');
    expect(response.body.data.name).toBe(validListingData.name);
  });
  
  it('should reject listing without authentication', async () => {
    await request(app)
      .post('/api/listings')
      .send(validListingData)
      .expect(401);
  });
});
```

### End-to-End Testing

**Scope**: Critical user flows from UI to database

**Tools**: Playwright or Cypress

**Critical Flows:**
1. User signup → login → create listing → logout
2. Browse listings → view detail → request rental → receive notification
3. Owner receives rental request → approves → payment processed
4. Completed rental → submit review → rating updated
5. Admin login → manage users → delete listing

**Test Structure:**
```typescript
test('complete rental flow', async ({ page }) => {
  // Login as renter
  await page.goto('/login');
  await page.fill('[name="email"]', 'renter@test.com');
  await page.fill('[name="password"]', 'Test123!');
  await page.click('button[type="submit"]');
  
  // Browse and select listing
  await page.goto('/browse');
  await page.click('.listing-card:first-child');
  
  // Select dates and request rental
  await page.click('[data-testid="start-date"]');
  await page.click('[data-date="2024-06-01"]');
  await page.click('[data-testid="end-date"]');
  await page.click('[data-date="2024-06-05"]');
  await page.click('button:has-text("Rent Now")');
  
  // Verify success
  await expect(page.locator('.toast-success')).toBeVisible();
});
```

### Test Data Management

**Development Database Seeding:**
```typescript
// seed.ts
async function seed() {
  // Create test users
  const users = await createTestUsers([
    { email: 'user@test.com', role: 'user' },
    { email: 'admin@test.com', role: 'admin' }
  ]);
  
  // Create test listings
  const listings = await createTestListings(users[0].id, 10);
  
  // Create test rentals
  await createTestRentals(listings, users);
  
  // Create test reviews
  await createTestReviews(listings, users);
}
```

**Test Database Isolation:**
- Use separate test database
- Reset database before each test suite
- Use transactions for test isolation
- Clean up test data after tests

### Continuous Integration

**GitHub Actions Workflow:**
```yaml
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run linter
        run: npm run lint
        
      - name: Run unit tests
        run: npm run test:unit
        
      - name: Run integration tests
        run: npm run test:integration
        env:
          DATABASE_URL: postgresql://postgres:test@localhost:5432/test
          
      - name: Run E2E tests
        run: npm run test:e2e
        
      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

## Deployment Architecture

### Environment Configuration

**Development Environment:**
- Frontend: Local Vite dev server (http://localhost:5173)
- Backend: Local Next.js dev server (http://localhost:3000)
- Database: Local PostgreSQL or Docker container
- File Storage: Local file system (/uploads)
- Cache: In-memory cache (no Redis)

**Staging Environment:**
- Frontend: Vercel preview deployment
- Backend: Railway staging instance
- Database: Railway PostgreSQL (staging)
- File Storage: Cloudinary (test account)
- Cache: Redis (Railway)

**Production Environment:**
- Frontend: Vercel production deployment
- Backend: Railway production instance
- Database: Railway PostgreSQL (production)
- File Storage: Cloudinary (production account)
- Cache: Redis (Railway)
- CDN: Cloudflare
- Monitoring: Sentry
- Logging: Logtail

### Deployment Diagram

```mermaid
graph TB
    subgraph "Production Infrastructure"
        subgraph "Vercel"
            Frontend[Frontend App<br/>React + Vite]
            CDN1[Vercel Edge Network]
        end
        
        subgraph "Railway"
            API[Backend API<br/>Next.js]
            DB[(PostgreSQL<br/>Database)]
            Redis[(Redis Cache)]
        end
        
        subgraph "Cloudinary"
            Storage[Image Storage<br/>& CDN]
        end
        
        subgraph "External Services"
            Sentry[Error Tracking<br/>Sentry]
            Email[Email Service<br/>SendGrid]
            Logs[Log Aggregation<br/>Logtail]
        end
    end
    
    Users[Users] --> CDN1
    CDN1 --> Frontend
    Frontend --> API
    API --> DB
    API --> Redis
    API --> Storage
    API --> Sentry
    API --> Email
    API --> Logs
    Storage --> Users
```

### Environment Variables

**.env.development:**
```bash
# Database
DATABASE_URL=postgresql://localhost:5432/rentanything_dev

# API
NEXT_PUBLIC_API_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173

# Session
SESSION_SECRET=dev-secret-change-in-production

# File Storage
STORAGE_TYPE=local
UPLOAD_DIR=./uploads

# Email (optional in dev)
EMAIL_ENABLED=false
```

**.env.production:**
```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/rentanything_prod

# API
NEXT_PUBLIC_API_URL=https://api.rentanything.com
FRONTEND_URL=https://rentanything.com

# Session
SESSION_SECRET=<strong-random-secret>

# File Storage
STORAGE_TYPE=cloudinary
CLOUDINARY_CLOUD_NAME=<cloud-name>
CLOUDINARY_API_KEY=<api-key>
CLOUDINARY_API_SECRET=<api-secret>

# Email
EMAIL_ENABLED=true
SENDGRID_API_KEY=<api-key>
FROM_EMAIL=noreply@rentanything.com

# Monitoring
SENTRY_DSN=<sentry-dsn>
LOGTAIL_TOKEN=<logtail-token>

# Redis
REDIS_URL=redis://user:pass@host:6379
```

### CI/CD Pipeline

**Deployment Flow:**
1. Developer pushes code to feature branch
2. GitHub Actions runs linting and tests
3. Developer creates pull request
4. Vercel creates preview deployment
5. Code review and approval
6. Merge to main branch
7. Automatic deployment to production (Vercel + Railway)
8. Health checks verify deployment
9. Rollback if health checks fail

**Deployment Commands:**
```bash
# Frontend (Vercel)
vercel --prod

# Backend (Railway)
railway up

# Database Migrations
npm run migrate:prod

# Health Check
curl https://api.rentanything.com/api/health
```

### Monitoring and Alerting

**Health Checks:**
- API health endpoint: GET /api/health
- Database connectivity check
- Redis connectivity check
- File storage connectivity check

**Metrics to Monitor:**
- API response times (p50, p95, p99)
- Error rates (4xx, 5xx)
- Database query performance
- Cache hit rates
- Active user sessions
- File upload success rates

**Alerts:**
- Error rate > 5% for 5 minutes
- API response time p95 > 2 seconds
- Database connection failures
- Disk space > 80% usage
- Memory usage > 85%

### Backup and Recovery

**Database Backups:**
- Automated daily backups (Railway)
- Retention: 30 days
- Point-in-time recovery available
- Manual backup before major deployments

**File Storage Backups:**
- Cloudinary automatic backups
- Versioning enabled for critical files

**Disaster Recovery Plan:**
1. Identify issue and assess impact
2. Roll back to last known good deployment
3. Restore database from backup if needed
4. Verify system functionality
5. Post-mortem and prevention measures

## Security Architecture

### Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant Database
    participant Session Store
    
    User->>Frontend: Enter credentials
    Frontend->>API: POST /api/auth/login
    API->>Database: Query user by email
    Database-->>API: User record
    API->>API: Verify password hash
    API->>Session Store: Create session
    Session Store-->>API: Session ID
    API-->>Frontend: Set HTTP-only cookie
    Frontend-->>User: Redirect to dashboard
    
    User->>Frontend: Access protected page
    Frontend->>API: GET /api/listings (with cookie)
    API->>Session Store: Validate session
    Session Store-->>API: Session data
    API->>API: Check authorization
    API->>Database: Query listings
    Database-->>API: Listings data
    API-->>Frontend: Return listings
    Frontend-->>User: Display listings
```

### Authorization Matrix

| Resource | Guest | User (Owner) | User (Non-Owner) | Admin |
|----------|-------|--------------|------------------|-------|
| View Listings | ✓ | ✓ | ✓ | ✓ |
| Create Listing | ✗ | ✓ | ✓ | ✓ |
| Edit Own Listing | ✗ | ✓ | ✗ | ✓ |
| Delete Own Listing | ✗ | ✓ | ✗ | ✓ |
| Delete Any Listing | ✗ | ✗ | ✗ | ✓ |
| Request Rental | ✗ | ✓ | ✓ | ✓ |
| Approve Rental | ✗ | ✓ (owner) | ✗ | ✓ |
| View Own Rentals | ✗ | ✓ | ✓ | ✓ |
| View All Rentals | ✗ | ✗ | ✗ | ✓ |
| Submit Review | ✗ | ✓ (completed rental) | ✓ (completed rental) | ✓ |
| Delete Review | ✗ | ✗ | ✗ | ✓ |
| Manage Users | ✗ | ✗ | ✗ | ✓ |
| View Audit Logs | ✗ | ✗ | ✗ | ✓ |

### Security Measures

**Input Validation:**
- Client-side validation for immediate feedback
- Server-side validation for security (never trust client)
- Schema validation using Zod or Joi
- Sanitization using DOMPurify for user-generated content
- SQL injection prevention via parameterized queries (Prisma/TypeORM)

**Authentication Security:**
- Password hashing with bcrypt (cost factor 12) or argon2
- Session tokens in HTTP-only, Secure, SameSite cookies
- Session expiration after 24 hours of inactivity
- Secure password reset with time-limited tokens (1 hour)
- Account lockout after 5 failed login attempts

**Authorization Security:**
- Role-based access control (RBAC)
- Resource ownership verification
- Middleware-based authorization checks
- Principle of least privilege

**Data Protection:**
- HTTPS for all communications in production
- Encrypted database connections
- Sensitive data never logged (passwords, tokens)
- PII handling compliance (GDPR considerations)

**API Security:**
- CORS with whitelist of allowed origins
- Rate limiting (5 req/min for auth, 100 req/min general)
- Request size limits (10MB uploads, 1MB JSON)
- Security headers via Helmet.js
- Content Security Policy (CSP)
- CSRF protection for state-changing requests

**File Upload Security:**
- MIME type validation
- File signature verification
- File size limits (5MB listings, 2MB profiles)
- Malicious content scanning
- Isolated storage (no execution permissions)
- Signed URLs for cloud storage access

### Security Checklist

- [ ] All passwords hashed with bcrypt/argon2
- [ ] Session tokens in HTTP-only cookies
- [ ] HTTPS enforced in production
- [ ] CORS configured with whitelist
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (content sanitization)
- [ ] CSRF protection enabled
- [ ] Security headers configured (Helmet.js)
- [ ] File upload validation
- [ ] Error messages don't expose sensitive info
- [ ] Audit logging for security events
- [ ] Regular security dependency updates
- [ ] Environment variables for secrets

## Performance Optimization

### Caching Strategy

**Frontend Caching:**
- React Query cache with stale-while-revalidate
- Cache duration: 5 minutes for listings, 1 minute for user data
- Optimistic updates for immediate UI feedback
- Service worker for offline support

**Backend Caching:**
- Redis cache for frequently accessed data
- Cache keys: `listings:featured`, `categories:all`, `user:{id}:profile`
- Cache invalidation on data updates
- Cache warming for popular listings

**CDN Caching:**
- Static assets cached at edge (images, CSS, JS)
- Cache-Control headers: `public, max-age=31536000, immutable`
- Image optimization with Cloudinary transformations

### Database Optimization

**Query Optimization:**
- Indexes on frequently queried columns (see schema)
- Avoid N+1 queries with eager loading
- Use EXPLAIN ANALYZE for slow queries
- Pagination with cursor-based approach for large datasets

**Connection Pooling:**
- Pool size: 10-20 connections
- Connection timeout: 30 seconds
- Idle timeout: 10 minutes

**Query Examples:**
```sql
-- Optimized listing search with filters
SELECT l.*, u.full_name as owner_name, u.profile_picture_url
FROM listings l
JOIN users u ON l.owner_id = u.id
WHERE l.status = 'available'
  AND l.category = ANY($1)
  AND l.daily_price BETWEEN $2 AND $3
  AND l.name ILIKE $4
ORDER BY l.created_at DESC
LIMIT 20 OFFSET $5;

-- Optimized availability check
SELECT EXISTS (
  SELECT 1 FROM rentals
  WHERE listing_id = $1
    AND status IN ('pending', 'active', 'approved')
    AND (
      (start_date <= $3 AND end_date >= $2)
    )
) as has_conflict;
```

### Frontend Optimization

**Code Splitting:**
```typescript
// Route-based code splitting
const Dashboard = lazy(() => import('./pages/Dashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

// Component-based code splitting
const ImageGallery = lazy(() => import('./components/ImageGallery'));
```

**Image Optimization:**
- Lazy loading with Intersection Observer
- Responsive images with srcset
- WebP format with JPEG fallback
- Blur placeholder during load
- Image dimensions specified to prevent layout shift

**Bundle Optimization:**
- Tree shaking for unused code
- Minification and compression (gzip/brotli)
- Vendor bundle splitting
- Dynamic imports for large libraries

### Performance Targets

- **First Contentful Paint (FCP)**: < 1.5s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Time to Interactive (TTI)**: < 3.5s
- **Cumulative Layout Shift (CLS)**: < 0.1
- **First Input Delay (FID)**: < 100ms
- **API Response Time (p95)**: < 500ms
- **Database Query Time (p95)**: < 100ms
- **Lighthouse Score**: > 90

## Implementation Roadmap

### Phase 1: Foundation (Week 1)
- [ ] Project setup (React + Vite, Next.js API)
- [ ] Database schema creation and migrations
- [ ] Authentication system (signup, login, logout)
- [ ] Session management
- [ ] Basic layout components (Navbar, Footer)
- [ ] State management setup (Context API + React Query)
- [ ] Error handling infrastructure

### Phase 2: Core Listings (Week 2)
- [ ] Listing CRUD operations
- [ ] Listing form with validation
- [ ] Image upload functionality
- [ ] Listing browse page with grid
- [ ] Search and filter implementation
- [ ] Product detail page
- [ ] Availability calendar component

### Phase 3: Rental System (Week 3)
- [ ] Rental request flow
- [ ] Date conflict prevention
- [ ] Rental approval/rejection
- [ ] Simulated payment system
- [ ] Deposit management
- [ ] Rental status tracking
- [ ] User dashboard (My Rentals, My Listings)

### Phase 4: Communication (Week 4)
- [ ] Notification system (in-app)
- [ ] Notification UI in Navbar
- [ ] Email notification integration
- [ ] Q&A functionality for listings
- [ ] Notification preferences

### Phase 5: Reviews & Social (Week 5)
- [ ] Review submission
- [ ] Rating aggregation
- [ ] Review display and sorting
- [ ] Wishlist functionality
- [ ] Recently viewed tracking
- [ ] Review helpfulness voting

### Phase 6: Admin & Audit (Week 6)
- [ ] Admin dashboard
- [ ] User management
- [ ] Listing moderation
- [ ] Rental oversight
- [ ] Audit logging
- [ ] System health monitoring

### Phase 7: Testing & Polish (Week 7)
- [ ] Unit tests for business logic
- [ ] Property-based tests
- [ ] Integration tests for API
- [ ] E2E tests for critical flows
- [ ] Performance optimization
- [ ] Bug fixes and refinements
- [ ] Accessibility improvements

### Phase 8: Deployment (Week 8)
- [ ] Production environment setup
- [ ] Database migration to production
- [ ] File storage configuration (Cloudinary)
- [ ] CI/CD pipeline setup
- [ ] Monitoring and logging setup
- [ ] Security audit
- [ ] Performance testing
- [ ] Documentation finalization
- [ ] Production deployment

## Conclusion

This design document provides a comprehensive, implementation-ready blueprint for the RentAnything platform. The architecture is designed for scalability, security, and maintainability, with clear separation of concerns and well-defined interfaces.

Key design decisions:
- **Next.js for unified backend**: Simplifies deployment and enables SSR
- **Session-based authentication**: More secure for web applications
- **PostgreSQL with proper indexing**: Ensures data integrity and performance
- **Property-based testing**: Validates universal properties of business logic
- **Comprehensive error handling**: Graceful degradation and user-friendly messages
- **Multi-layered security**: Defense in depth with authentication, authorization, validation, and monitoring

The implementation roadmap provides a clear path from foundation to production deployment, with each phase building on the previous one. The testing strategy ensures code quality through unit tests, property-based tests, integration tests, and E2E tests.

Developers can use this document as a reference throughout the implementation process, with confidence that the design addresses all requirements and follows industry best practices.
