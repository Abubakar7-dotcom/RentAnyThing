# Implementation Tasks: RentAnything Platform

## Overview

This document provides a comprehensive, phase-by-phase breakdown of implementation tasks for the RentAnything peer-to-peer rental platform. Tasks are organized into 8 weekly phases, with each task designed to be clear, actionable, and testable.

**Total Duration:** 8 weeks
**Total Requirements:** 31 requirements with 390+ acceptance criteria
**Total Tasks:** ~150+ tasks across 8 phases

---

## Task Status Legend

- `[ ]` Not started
- `[-]` In progress
- `[x]` Completed
- `[ ]*` Optional task

---

## Phase 1: Project Setup and Authentication (Week 1)

**Goal:** Set up the development environment, initialize the project structure, and implement core authentication functionality.

**Deliverables:**
- Working development environment
- Database schema created
- User authentication (signup, login, logout)
- Basic layout components
- State management configured

### 1.1 Project Initialization

- [x] 1.1.1 Initialize React + Vite frontend project
  - Create project with TypeScript template
  - Configure Vite for development and production
  - Set up folder structure: `/src/components`, `/src/pages`, `/src/hooks`, `/src/utils`, `/src/types`
  - Install core dependencies: React Router, Lucide icons
  - Configure path aliases in tsconfig.json

- [x] 1.1.2 Initialize Next.js backend project
  - Create Next.js project with TypeScript
  - Set up API routes folder structure: `/pages/api`
  - Configure Next.js for API-only mode or hybrid
  - Install core dependencies: bcrypt/argon2, express-session
  - Set up environment variables structure

- [x] 1.1.3 Set up Tailwind CSS with custom theme
  - Install and configure Tailwind CSS
  - Create theme.css with design tokens from ui-reference.md
  - Configure custom colors, spacing, and typography
  - Set up CSS custom properties for theming
  - Test responsive breakpoints

- [x] 1.1.4 Configure development tools
  - Set up ESLint with TypeScript rules
  - Configure Prettier for code formatting
  - Set up Git hooks with Husky (pre-commit, pre-push)
  - Create .env.example files for frontend and backend
  - Configure VS Code workspace settings

### 1.2 Database Setup

- [x] 1.2.1 Install and configure PostgreSQL
  - Install PostgreSQL locally or set up Docker container
  - Create development database: `rentanything_dev`
  - Create test database: `rentanything_test`
  - Configure database connection pooling

- [x] 1.2.2 Set up Prisma ORM
  - Install Prisma and Prisma Client
  - Initialize Prisma with PostgreSQL provider
  - Configure schema.prisma file
  - Set up migration scripts in package.json

- [x] 1.2.3 Create database schema - Users table
  - Define Users table with columns: id, email, password_hash, full_name, role, profile_picture_url, created_at, updated_at, is_deleted
  - Add unique constraint on email
  - Add check constraint for role enum
  - Create indexes on email and role
  - Generate and run migration

- [x] 1.2.4 Create database schema - Core tables
  - Define Listings table with all columns from design.md
  - Define Listing_Images table
  - Define Rentals table with date constraints
  - Define Payments table
  - Define Deposit_Transactions table
  - Add foreign key constraints and indexes
  - Generate and run migration

- [x] 1.2.5 Create database schema - Social tables
  - Define Reviews table with rating constraint
  - Define Questions table
  - Define Notifications table
  - Define Wishlist table with unique constraint
  - Define Recently_Viewed table
  - Define Audit_Logs table with JSONB columns
  - Generate and run migration

- [x] 1.2.6 Create database triggers and functions
  - Create update_updated_at_column() function
  - Add triggers for Users, Listings, Rentals, Payments tables
  - Create update_listing_rating() function
  - Add trigger for Reviews table to update listing ratings
  - Test triggers with sample data

- [x] 1.2.7 Create seed data script
  - Create seed script for development data
  - Add sample users (regular user, admin user)
  - Add sample listings with images
  - Add sample rentals, reviews, and Q&As
  - Document seed script usage in README

### 1.3 Authentication System

- [x] 1.3.1 Implement password hashing utility
  - Create password hashing function using bcrypt (cost factor 12)
  - Create password verification function
  - Create password validation function (8+ chars, uppercase, lowercase, number, special char)
  - Write unit tests for password utilities
  - **Property Test:** Password validation requirements (Property 1)

- [x] 1.3.2 Implement session management
  - Configure express-session with PostgreSQL store
  - Set up session configuration (24-hour expiration, HTTP-only cookies)
  - Create session middleware for protected routes
  - Implement session cleanup for expired sessions
  - Test session creation and expiration

- [x] 1.3.3 Create POST /api/auth/signup endpoint
  - Validate request body (email, password, full_name)
  - Check email uniqueness
  - Hash password before storage
  - Create user record in database
  - Return success response (exclude password)
  - Handle errors (duplicate email, validation failures)
  - Write integration tests

- [x] 1.3.4 Create POST /api/auth/login endpoint
  - Validate request body (email, password)
  - Query user by email
  - Verify password hash
  - Create session on successful login
  - Return user data (exclude password)
  - Handle errors (invalid credentials, user not found)
  - Write integration tests

- [x] 1.3.5 Create POST /api/auth/logout endpoint
  - Validate session exists
  - Destroy session
  - Clear session cookie
  - Return success response
  - Write integration tests

- [x] 1.3.6 Create GET /api/auth/session endpoint
  - Check if session exists
  - Return current user data if authenticated
  - Return 401 if not authenticated
  - Write integration tests

- [x] 1.3.7 Implement authentication middleware
  - Create requireAuth middleware
  - Create requireAdmin middleware
  - Create optional auth middleware
  - Add middleware to protected routes
  - Test middleware with various scenarios

### 1.4 State Management Setup

- [x] 1.4.1 Set up React Context API
  - Create AuthContext with user state and auth functions
  - Create AuthProvider component
  - Implement login, logout, updateProfile functions
  - Add session persistence to localStorage
  - Wrap App with AuthProvider

- [x] 1.4.2 Set up React Query
  - Install and configure React Query
  - Create QueryClient with default options
  - Set up QueryClientProvider
  - Configure stale-while-revalidate strategy (5-minute cache)
  - Set up React Query DevTools for development

- [x] 1.4.3 Create authentication hooks
  - Create useAuth hook for accessing AuthContext
  - Create useLogin mutation hook
  - Create useSignup mutation hook
  - Create useLogout mutation hook
  - Test hooks with sample components

- [x] 1.4.4 Create NotificationContext
  - Create NotificationContext with notifications state
  - Create NotificationProvider component
  - Implement addNotification, markAsRead, clearNotifications functions
  - Add unread count calculation
  - Wrap App with NotificationProvider

### 1.5 Basic Layout Components

- [ ] 1.5.1 Create Navbar component (Landing Page)
  - Implement fixed navbar with backdrop blur
  - Add logo and brand name
  - Add Login and Sign Up buttons
  - Implement responsive behavior (mobile menu)
  - Style according to ui-reference.md
  - Test on different screen sizes

- [ ] 1.5.2 Create Footer component
  - Implement 4-column footer layout
  - Add company links, support links, legal links
  - Add newsletter signup form
  - Implement responsive behavior
  - Style according to ui-reference.md

- [ ] 1.5.3 Create Sidebar component (Dashboard)
  - Implement collapsible sidebar (72px → 240px)
  - Add hover-to-expand behavior
  - Create navigation items with icons
  - Implement active state highlighting
  - Add smooth transitions
  - Style according to ui-reference.md

- [ ] 1.5.4 Create DashboardLayout component
  - Combine Sidebar with page content area
  - Implement responsive margin adjustment
  - Add floating action button (cart)
  - Create cart drawer component
  - Test layout on different screen sizes

- [ ] 1.5.5 Create shared UI components
  - Create Button component (primary, secondary, accent variants)
  - Create Input component (text, email, password variants)
  - Create Card component
  - Create Badge component
  - Create Avatar component
  - Document component props and usage

### 1.6 File Storage Configuration

- [ ] 1.6.1 Set up local file storage for development
  - Create /uploads directory structure
  - Implement file upload utility for local storage
  - Create file naming convention (UUID-based)
  - Implement file type validation (JPEG, PNG, WebP)
  - Implement file size validation (5MB for listings, 2MB for profiles)

- [ ] 1.6.2 Configure Cloudinary for production
  - Create Cloudinary account and get API keys
  - Install Cloudinary SDK
  - Create Cloudinary upload utility
  - Configure image transformations (resize, compress, WebP conversion)
  - Create environment variable configuration

- [ ] 1.6.3 Create file upload API endpoint
  - Create POST /api/upload/image endpoint
  - Implement multipart/form-data handling
  - Validate file type and size
  - Upload to local storage (dev) or Cloudinary (prod)
  - Return file URL and metadata
  - Handle upload errors
  - Write integration tests

### 1.7 Error Handling Infrastructure

- [ ] 1.7.1 Create error handling utilities
  - Create custom error classes (ValidationError, AuthError, NotFoundError)
  - Create error response formatter
  - Create error logger utility
  - Implement correlation ID generation for request tracing

- [ ] 1.7.2 Implement global error middleware (Backend)
  - Create centralized error handling middleware
  - Format error responses consistently
  - Log errors with appropriate severity levels
  - Handle different error types (validation, auth, database, etc.)
  - Test error middleware with various error scenarios

- [ ] 1.7.3 Implement error boundary (Frontend)
  - Create ErrorBoundary component
  - Implement fallback UI for component errors
  - Add error logging to external service (optional)
  - Add "Reload" and "Go Home" buttons
  - Test error boundary with intentional errors

- [ ] 1.7.4 Create toast notification system
  - Create Toast component for user feedback
  - Implement toast context and provider
  - Create useToast hook
  - Add success, error, warning, info variants
  - Implement auto-dismiss with configurable duration
  - Style according to ui-reference.md

### 1.8 Authentication Pages

- [ ] 1.8.1 Create AuthPage component
  - Implement split-screen layout (hero + form)
  - Create login/signup toggle
  - Add form fields (email, password, name, confirm password)
  - Implement form validation
  - Connect to authentication hooks
  - Add "Forgot password?" link
  - Style according to ui-reference.md

- [ ] 1.8.2 Implement login functionality
  - Connect login form to useLogin hook
  - Handle form submission
  - Display loading state during login
  - Show error messages for failed login
  - Redirect to dashboard on success
  - Test login flow end-to-end

- [ ] 1.8.3 Implement signup functionality
  - Connect signup form to useSignup hook
  - Validate password confirmation matches
  - Handle form submission
  - Display loading state during signup
  - Show error messages for failed signup
  - Redirect to dashboard on success
  - Test signup flow end-to-end

### 1.9 Protected Routes

- [ ] 1.9.1 Create ProtectedRoute component
  - Check authentication status
  - Redirect to /auth if not authenticated
  - Allow access if authenticated
  - Show loading state while checking auth

- [ ] 1.9.2 Create AdminRoute component
  - Check authentication and admin role
  - Redirect to /auth if not authenticated
  - Show 403 error if not admin
  - Allow access if admin

- [ ] 1.9.3 Set up React Router
  - Configure routes for all pages
  - Wrap protected routes with ProtectedRoute
  - Wrap admin routes with AdminRoute
  - Set up 404 page
  - Test navigation between routes

### 1.10 Phase 1 Testing and Documentation

- [ ] 1.10.1 Write unit tests for Phase 1
  - Test password utilities
  - Test authentication middleware
  - Test custom hooks
  - Test utility functions
  - Achieve 80%+ coverage for business logic

- [ ] 1.10.2 Write integration tests for Phase 1
  - Test auth endpoints (signup, login, logout)
  - Test session management
  - Test file upload endpoint
  - Test database operations
  - Verify error handling

- [ ] 1.10.3 Update documentation
  - Document setup instructions in README
  - Document environment variables
  - Document database schema
  - Document API endpoints created
  - Document component usage

---

## Phase 2: Core Listing Features (Week 2)

**Goal:** Implement complete listing management functionality including CRUD operations, search, filtering, and product detail pages.

**Deliverables:**
- Listing CRUD operations
- Image upload for listings
- Browse and search UI
- Product detail page
- Wishlist and recently viewed features

### 2.1 Listing Data Models and Validation

- [ ] 2.1.1 Create Listing TypeScript interfaces
  - Define Listing interface matching database schema
  - Define ListingImage interface
  - Define CreateListingDTO and UpdateListingDTO
  - Define ListingFilters interface for search/filter
  - Export types from central types file

- [ ] 2.1.2 Create listing validation schemas
  - Create Zod schema for listing creation
  - Create Zod schema for listing update
  - Validate name (3-255 chars)
  - Validate description (20-5000 chars)
  - Validate daily_price (positive, 2 decimals)
  - Validate deposit_amount (non-negative, 2 decimals)
  - Validate category (enum)
  - **Property Test:** Daily price validation (Property 2)
  - **Property Test:** Deposit amount validation (Property 3)

### 2.2 Listing API Endpoints

- [ ] 2.2.1 Create GET /api/listings endpoint
  - Implement query parameter parsing (search, category, minPrice, maxPrice, sortBy, page, limit)
  - Query listings with filters
  - Implement pagination (default 20 items per page)
  - Include listing images and owner info
  - Calculate average rating for each listing
  - Return paginated response with metadata
  - Write integration tests
  - **Property Test:** Price range filtering (Property 11)

- [ ] 2.2.2 Create GET /api/listings/:id endpoint
  - Query listing by ID
  - Include all listing images
  - Include owner information (name, profile picture)
  - Include reviews and Q&As
  - Calculate average rating
  - Return 404 if not found
  - Write integration tests

- [ ] 2.2.3 Create POST /api/listings endpoint
  - Require authentication
  - Validate request body with Zod schema
  - Create listing record
  - Associate with authenticated user as owner
  - Handle image uploads (up to 5 images)
  - Return created listing with ID
  - Write integration tests

- [ ] 2.2.4 Create PUT /api/listings/:id endpoint
  - Require authentication
  - Verify user is listing owner or admin
  - Validate request body with Zod schema
  - Update listing record
  - Handle image updates (add/remove)
  - Return updated listing
  - Write integration tests

- [ ] 2.2.5 Create DELETE /api/listings/:id endpoint
  - Require authentication
  - Verify user is listing owner or admin
  - Check for active rentals
  - Prevent deletion if active rentals exist
  - Delete listing and associated images
  - Clean up image files from storage
  - Return success response
  - Write integration tests

### 2.3 Listing Forms and UI

- [ ] 2.3.1 Create RentOutPage component (Create Listing)
  - Implement form layout from ui-reference.md
  - Add image upload section with drag & drop
  - Add product name input
  - Add category dropdown
  - Add daily price input with $ prefix
  - Add deposit amount input
  - Add description textarea
  - Implement form validation
  - Style according to ui-reference.md

- [ ] 2.3.2 Implement image upload functionality
  - Create ImageUploader component
  - Implement drag & drop file upload
  - Show image previews
  - Allow removing uploaded images
  - Validate file type and size
  - Upload images to server
  - Handle upload errors
  - Show upload progress

- [ ] 2.3.3 Create listing form submission
  - Connect form to API endpoint
  - Handle form submission
  - Show loading state during submission
  - Display success message on completion
  - Redirect to listing detail page
  - Handle and display errors
  - Test form submission end-to-end

- [ ] 2.3.4 Create listing edit functionality
  - Pre-populate form with existing listing data
  - Load existing images
  - Allow updating all fields
  - Handle image additions and removals
  - Submit updates to API
  - Test edit flow end-to-end

### 2.4 Browse and Search UI

- [ ] 2.4.1 Create Dashboard page (Browse)
  - Implement sticky search bar
  - Add search input with icon
  - Add filters button
  - Create featured items carousel section
  - Create all products grid section
  - Implement responsive layout
  - Style according to ui-reference.md

- [ ] 2.4.2 Implement search functionality
  - Connect search input to API
  - Implement debounced search (300ms delay)
  - Update listings on search query change
  - Show loading state during search
  - Display "No results" message when empty
  - Test search with various queries
  - **Property Test:** Search query matching (Property 4)
  - **Property Test:** Case-insensitive search (Property 5)

- [ ] 2.4.3 Create FilterPanel component
  - Create modal/drawer for filters
  - Add category multi-select filter
  - Add price range filter (min/max inputs)
  - Add availability date filter
  - Add sort dropdown (Newest, Price Low-High, Price High-Low, Most Popular)
  - Implement "Clear All Filters" button
  - Apply filters to listings query

- [ ] 2.4.4 Implement filter chips
  - Display active filters as removable chips
  - Allow removing individual filters
  - Update listings when filter removed
  - Show filter result count
  - Persist filters in URL query parameters

- [ ] 2.4.5 Create ListingCard component
  - Implement card layout from ui-reference.md
  - Display listing image with hover zoom
  - Show listing name, price, rating, category
  - Add wishlist heart icon
  - Implement hover effects (border, shadow, lift)
  - Make card clickable to detail page
  - Test card on different screen sizes

- [ ] 2.4.6 Implement featured carousel
  - Create horizontal scrollable section
  - Display featured listings
  - Implement smooth scrolling
  - Add scroll indicators (optional)
  - Hide scrollbar
  - Test on mobile and desktop

### 2.5 Product Detail Page

- [ ] 2.5.1 Create ProductDetailPage component
  - Implement 2-column layout from ui-reference.md
  - Add back button
  - Create image gallery section
  - Create product info section
  - Create specifications grid
  - Add Q&A section
  - Add reviews section
  - Style according to ui-reference.md

- [ ] 2.5.2 Implement image gallery
  - Display main image (large)
  - Show thumbnail images below
  - Allow clicking thumbnails to change main image
  - Implement image zoom on hover (optional)
  - Handle multiple images gracefully

- [ ] 2.5.3 Create product info section
  - Display listing name and owner
  - Show daily price prominently
  - Display average rating with stars
  - Show description
  - Add "Rent Now" button
  - Add "Add to Wishlist" button
  - Display specifications (category, availability, min rental, location)

- [ ] 2.5.4 Implement Q&A section
  - Display existing questions and answers
  - Show asker and answerer names
  - Show timestamps
  - Add question input field
  - Implement question submission (authenticated users only)
  - Show success message after submission
  - Test Q&A functionality

- [ ] 2.5.5 Implement reviews section
  - Display existing reviews
  - Show user name, rating, comment, date
  - Implement star rating display
  - Sort reviews by date (most recent first)
  - Add sorting options (Highest Rating, Lowest Rating)
  - Show "No reviews yet" message when empty

### 2.6 Wishlist Feature

- [ ] 2.6.1 Create wishlist API endpoints
  - Create POST /api/wishlist endpoint (add to wishlist)
  - Create DELETE /api/wishlist/:listingId endpoint (remove from wishlist)
  - Create GET /api/wishlist endpoint (get user's wishlist)
  - Require authentication for all endpoints
  - Handle duplicate entries gracefully
  - Write integration tests

- [ ] 2.6.2 Implement wishlist UI
  - Add heart icon to ListingCard
  - Implement toggle wishlist on click
  - Show filled heart for wishlisted items
  - Show outline heart for non-wishlisted items
  - Implement optimistic UI updates
  - Handle errors gracefully

- [ ] 2.6.3 Create Wishlist page
  - Display user's wishlisted listings
  - Use ListingCard component
  - Show empty state when no items
  - Allow removing items from wishlist
  - Test wishlist page

### 2.7 Recently Viewed Feature

- [ ] 2.7.1 Create recently viewed API endpoints
  - Create POST /api/recently-viewed endpoint (record view)
  - Create GET /api/recently-viewed endpoint (get user's history)
  - Require authentication
  - Limit to 20 most recent items
  - Remove duplicates (keep latest view)
  - Write integration tests

- [ ] 2.7.2 Implement recently viewed tracking
  - Track listing views on ProductDetailPage
  - Send view event to API
  - Store in localStorage for guests
  - Sync with database for authenticated users

- [ ] 2.7.3 Create Recently Viewed section
  - Add section to Dashboard
  - Display last 10 viewed listings
  - Use ListingCard component
  - Show empty state when no history
  - Test recently viewed functionality

### 2.8 Categories Feature

- [ ] 2.8.1 Create CategoriesPage component
  - Implement 4-column grid layout
  - Display category cards with emoji icons
  - Show item count for each category
  - Implement hover effects
  - Link to filtered browse page
  - Style according to ui-reference.md

- [ ] 2.8.2 Create PopularPage component
  - Query listings sorted by review count
  - Display ranking badges (#1, #2, #3)
  - Use ListingCard component
  - Implement 4-column grid
  - Style according to ui-reference.md

### 2.9 Phase 2 Testing and Documentation

- [ ] 2.9.1 Write unit tests for Phase 2
  - Test listing validation functions
  - Test search and filter logic
  - Test custom hooks
  - Achieve 80%+ coverage

- [ ] 2.9.2 Write integration tests for Phase 2
  - Test all listing endpoints
  - Test wishlist endpoints
  - Test recently viewed endpoints
  - Test image upload
  - Verify error handling

- [ ] 2.9.3 Write E2E tests for Phase 2
  - Test create listing flow
  - Test browse and search flow
  - Test product detail view
  - Test wishlist functionality
  - Test recently viewed tracking

- [ ] 2.9.4 Update documentation
  - Document listing API endpoints
  - Document component usage
  - Update README with new features

---

## Phase 3: Rental Management and Payments (Week 3)

**Goal:** Implement the complete rental lifecycle including booking, date conflict prevention, payment simulation, and deposit management.

**Deliverables:**
- Rental request flow
- Date conflict prevention
- Availability calendar
- Simulated payment system
- Deposit management
- Rental status tracking

### 3.1 Rental Data Models and Validation

- [ ] 3.1.1 Create Rental TypeScript interfaces
  - Define Rental interface matching database schema
  - Define CreateRentalDTO
  - Define RentalFilters interface
  - Define Payment interface
  - Define DepositTransaction interface
  - Export types from central types file

- [ ] 3.1.2 Create rental validation schemas
  - Create Zod schema for rental creation
  - Validate start_date and end_date
  - Validate date range (end > start)
  - Validate future start date
  - Validate duration (1-90 days)
  - **Property Test:** Date range validation (Property 8)
  - **Property Test:** Future date validation (Property 9)

- [ ] 3.1.3 Create date overlap detection utility
  - Implement date overlap checking function
  - Handle edge cases (midnight, timezones, partial days)
  - Write unit tests for various scenarios
  - **Property Test:** Date overlap detection (Property 10)

### 3.2 Rental API Endpoints

- [ ] 3.2.1 Create POST /api/rentals endpoint
  - Require authentication
  - Validate request body (listing_id, start_date, end_date)
  - Check listing exists and is available
  - Check date availability (no overlaps)
  - Use database transaction with row-level locking
  - Calculate total_cost and deposit_amount
  - Create rental record with status "pending"
  - Create notification for listing owner
  - Return created rental
  - Handle race conditions
  - Write integration tests

- [ ] 3.2.2 Create GET /api/rentals/my-rentals endpoint
  - Require authentication
  - Query rentals where user is renter
  - Include listing details and images
  - Include payment information
  - Sort by created_at descending
  - Implement pagination
  - Write integration tests

- [ ] 3.2.3 Create GET /api/rentals/my-requests endpoint
  - Require authentication
  - Query rentals for listings owned by user
  - Include renter information
  - Include listing details
  - Sort by created_at descending
  - Implement pagination
  - Write integration tests

- [ ] 3.2.4 Create PUT /api/rentals/:id/approve endpoint
  - Require authentication
  - Verify user is listing owner
  - Verify rental status is "pending"
  - Update rental status to "active"
  - Create payment transaction with status "pending"
  - Create notification for renter
  - Return updated rental
  - Write integration tests

- [ ] 3.2.5 Create PUT /api/rentals/:id/reject endpoint
  - Require authentication
  - Verify user is listing owner
  - Verify rental status is "pending"
  - Update rental status to "cancelled"
  - Release reserved dates
  - Create notification for renter
  - Return updated rental
  - Write integration tests

- [ ] 3.2.6 Create PUT /api/rentals/:id/cancel endpoint
  - Require authentication
  - Verify user is renter
  - Verify rental status is "pending"
  - Update rental status to "cancelled"
  - Release reserved dates
  - Create notification for listing owner
  - Return updated rental
  - Write integration tests

- [ ] 3.2.7 Create GET /api/rentals/:id endpoint
  - Require authentication
  - Verify user is renter or listing owner
  - Query rental by ID
  - Include all related data (listing, payment, deposit)
  - Return rental details
  - Write integration tests

### 3.3 Availability Calendar

- [ ] 3.3.1 Create availability checking endpoint
  - Create GET /api/listings/:id/availability endpoint
  - Query rentals for listing with status "pending", "active", "approved"
  - Return array of unavailable date ranges
  - Handle timezone conversions
  - Write integration tests

- [ ] 3.3.2 Create AvailabilityCalendar component
  - Display calendar with month view
  - Mark unavailable dates visually (grayed out)
  - Allow selecting date range
  - Validate selected dates against availability
  - Show error if dates unavailable
  - Calculate and display total cost
  - Style according to ui-reference.md

- [ ] 3.3.3 Implement date range selector
  - Allow clicking start date
  - Allow clicking end date
  - Highlight selected range
  - Prevent selecting unavailable dates
  - Show validation errors
  - Update cost calculation on selection

- [ ] 3.3.4 Create cost calculation utility
  - Calculate number of days between dates
  - Calculate rental cost (daily_price × days)
  - Add deposit amount
  - Calculate total amount
  - Format currency display
  - Write unit tests
  - **Property Test:** Rental cost calculation (Property 6)

### 3.4 Booking Flow UI

- [ ] 3.4.1 Add booking section to ProductDetailPage
  - Display availability calendar
  - Add date range selector
  - Show cost breakdown (daily price, days, subtotal, deposit, total)
  - Add "Rent Now" button
  - Disable button if dates invalid
  - Style according to ui-reference.md

- [ ] 3.4.2 Implement rental request submission
  - Connect "Rent Now" button to API
  - Validate user is authenticated
  - Validate dates are selected
  - Submit rental request
  - Show loading state during submission
  - Display success message
  - Redirect to "My Rentals" page
  - Handle errors (date conflict, validation)

- [ ] 3.4.3 Create booking confirmation modal
  - Show booking summary (listing, dates, cost)
  - Display terms and conditions
  - Add "Confirm" and "Cancel" buttons
  - Submit rental on confirmation
  - Close modal on cancel

### 3.5 Payment System (Simulated)

- [ ] 3.5.1 Create payment API endpoints
  - Create POST /api/payments endpoint (simulate payment)
  - Create GET /api/payments/:rentalId endpoint (get payment details)
  - Require authentication
  - Validate rental exists and is approved
  - Create payment transaction record
  - Update payment status to "completed"
  - Create deposit transaction with status "held"
  - Write integration tests

- [ ] 3.5.2 Create payment simulation UI
  - Create PaymentModal component
  - Display payment summary (rental cost, deposit, total)
  - Add simulated payment method selector (card, bank)
  - Add "Confirm Payment" button
  - Show loading state during payment
  - Display success message
  - Handle payment errors

- [ ] 3.5.3 Implement deposit management
  - Create deposit refund logic
  - Update deposit status to "refunded" when rental completed
  - Create deposit transaction record
  - Handle cancellation scenarios (before/after start date)
  - Write unit tests for deposit lifecycle

### 3.6 Rental Dashboard

- [ ] 3.6.1 Create "My Rentals" section
  - Display rentals where user is renter
  - Show listing image, name, dates, status
  - Display payment status
  - Add "Cancel" button for pending rentals
  - Add "View Details" button
  - Implement status badges (pending, active, completed, cancelled)
  - Style according to ui-reference.md

- [ ] 3.6.2 Create "Rental Requests" section
  - Display rentals for user's listings
  - Show renter name, listing, dates, status
  - Add "Approve" and "Reject" buttons for pending requests
  - Add "View Details" button
  - Implement status badges
  - Style according to ui-reference.md

- [ ] 3.6.3 Create rental detail modal/page
  - Display complete rental information
  - Show listing details
  - Show renter/owner information
  - Display dates and cost breakdown
  - Show payment status
  - Show deposit status
  - Add action buttons based on status and role

- [ ] 3.6.4 Implement rental actions
  - Connect approve button to API
  - Connect reject button to API
  - Connect cancel button to API
  - Show confirmation modals for actions
  - Update UI after action
  - Display success/error messages

### 3.7 Rental Status Automation

- [ ] 3.7.1 Create rental status update job
  - Create scheduled job to check rental end dates
  - Query rentals with status "active" and end_date < today
  - Update status to "completed"
  - Update deposit status to "refunded"
  - Create notifications for renter and owner
  - Log status updates

- [ ] 3.7.2 Set up job scheduler
  - Install and configure node-cron or similar
  - Schedule rental status job to run daily
  - Add job monitoring and error handling
  - Test job execution

### 3.8 Phase 3 Testing and Documentation

- [ ] 3.8.1 Write unit tests for Phase 3
  - Test date overlap detection
  - Test cost calculation
  - Test deposit lifecycle logic
  - Test validation functions
  - Achieve 80%+ coverage

- [ ] 3.8.2 Write integration tests for Phase 3
  - Test all rental endpoints
  - Test payment endpoints
  - Test date conflict prevention
  - Test race conditions with concurrent requests
  - Verify error handling

- [ ] 3.8.3 Write E2E tests for Phase 3
  - Test complete booking flow
  - Test rental approval flow
  - Test rental cancellation flow
  - Test payment simulation
  - Test rental status updates

- [ ] 3.8.4 Update documentation
  - Document rental API endpoints
  - Document payment flow
  - Document deposit lifecycle
  - Update README with rental features

---

## Phase 4: Notifications and Communication (Week 4)

**Goal:** Implement comprehensive notification system for in-app and email notifications, plus Q&A functionality.

**Deliverables:**
- In-app notification system
- Email notifications (optional)
- Q&A functionality
- Notification preferences

### 4.1 Notification System Backend

- [ ] 4.1.1 Create notification service
  - Create notification creation function
  - Define notification types (rental_request, rental_approved, rental_rejected, etc.)
  - Implement notification formatting
  - Create notification query functions
  - Write unit tests

- [ ] 4.1.2 Create notification API endpoints
  - Create GET /api/notifications endpoint (get user notifications)
  - Create PUT /api/notifications/:id/read endpoint (mark as read)
  - Create PUT /api/notifications/read-all endpoint (mark all as read)
  - Create DELETE /api/notifications/:id endpoint (delete notification)
  - Require authentication
  - Implement pagination
  - Write integration tests

- [ ] 4.1.3 Integrate notifications with rental events
  - Create notification on rental request submission
  - Create notification on rental approval
  - Create notification on rental rejection
  - Create notification on rental cancellation
  - Create notification on rental completion
  - Test notification creation for all events

- [ ] 4.1.4 Implement notification cleanup
  - Create scheduled job to delete old notifications (90+ days)
  - Schedule job to run weekly
  - Log cleanup operations
  - Test cleanup job

### 4.2 Notification System Frontend

- [ ] 4.2.1 Create notification hooks
  - Create useNotifications hook (fetch notifications)
  - Create useMarkAsRead mutation hook
  - Create useMarkAllAsRead mutation hook
  - Implement real-time polling (optional)
  - Test hooks

- [ ] 4.2.2 Create NotificationDropdown component
  - Add notification icon to Navbar
  - Display unread count badge
  - Create dropdown with notification list
  - Show notification title, message, timestamp
  - Mark as read on click
  - Navigate to related entity on click
  - Add "Mark all as read" button
  - Style according to ui-reference.md

- [ ] 4.2.3 Implement notification item component
  - Display notification icon based on type
  - Show title and message
  - Display relative timestamp (e.g., "2 hours ago")
  - Highlight unread notifications
  - Add click handler to navigate
  - Style according to ui-reference.md

- [ ] 4.2.4 Add notification preferences to Settings
  - Add toggle for email notifications
  - Add toggle for in-app notifications
  - Add notification type preferences (optional)
  - Save preferences to database
  - Test preferences functionality

### 4.3 Email Notification System

- [ ] 4.3.1 Set up email service
  - Choose email service (Nodemailer, SendGrid, Resend)
  - Configure email service with API keys
  - Create email templates folder
  - Set up email sending utility
  - Test email sending in development

- [ ] 4.3.2 Create email templates
  - Create rental request email template
  - Create rental approved email template
  - Create rental rejected email template
  - Create rental starting soon email template (24 hours before)
  - Create rental completed email template
  - Style templates with inline CSS

- [ ] 4.3.3 Implement email sending
  - Send email on rental request (if owner has email notifications enabled)
  - Send email on rental approval (if renter has email notifications enabled)
  - Send email on rental rejection (if renter has email notifications enabled)
  - Send email 24 hours before rental start
  - Handle email sending errors gracefully
  - Log email sending operations

- [ ] 4.3.4 Create email notification job
  - Create scheduled job to send "rental starting soon" emails
  - Query rentals starting in 24 hours
  - Send emails to renters
  - Schedule job to run hourly
  - Test job execution

### 4.4 Q&A Functionality

- [ ] 4.4.1 Create Q&A API endpoints
  - Create POST /api/questions endpoint (ask question)
  - Create PUT /api/questions/:id/answer endpoint (answer question)
  - Create GET /api/questions/listing/:listingId endpoint (get listing Q&As)
  - Require authentication for POST and PUT
  - Verify listing owner for answer endpoint
  - Write integration tests

- [ ] 4.4.2 Integrate Q&A with notifications
  - Create notification when question is asked
  - Create notification when question is answered
  - Send to listing owner when question asked
  - Send to asker when question answered

- [ ] 4.4.3 Implement Q&A UI on ProductDetailPage
  - Display existing Q&As
  - Show question and answer with user names
  - Display timestamps
  - Add question input field
  - Implement question submission
  - Show success message after submission
  - Test Q&A functionality

- [ ] 4.4.4 Create answer Q&A functionality
  - Add "Answer" button for listing owners
  - Create answer input modal/inline
  - Submit answer to API
  - Update UI after answer submitted
  - Show success message
  - Test answer functionality

### 4.5 Phase 4 Testing and Documentation

- [ ] 4.5.1 Write unit tests for Phase 4
  - Test notification service functions
  - Test email template rendering
  - Test Q&A logic
  - Achieve 80%+ coverage

- [ ] 4.5.2 Write integration tests for Phase 4
  - Test notification endpoints
  - Test Q&A endpoints
  - Test notification creation on events
  - Verify error handling

- [ ] 4.5.3 Write E2E tests for Phase 4
  - Test notification display and interaction
  - Test Q&A submission and answering
  - Test email notification sending (mock)
  - Test notification preferences

- [ ] 4.5.4 Update documentation
  - Document notification API endpoints
  - Document Q&A API endpoints
  - Document email notification setup
  - Update README with communication features

---

## Phase 5: Reviews and Ratings (Week 5)

**Goal:** Implement complete review and rating system with aggregation, sorting, moderation, and owner responses.

**Deliverables:**
- Review submission
- Rating aggregation
- Review display and sorting
- Review moderation
- Review responses

### 5.1 Review System Backend

- [ ] 5.1.1 Create review validation schemas
  - Create Zod schema for review creation
  - Validate rating (1-5)
  - Validate comment (max 2000 chars)
  - Verify user has completed rental for listing
  - Prevent duplicate reviews (one per user per listing)

- [ ] 5.1.2 Create review API endpoints
  - Create POST /api/reviews endpoint (submit review)
  - Create GET /api/reviews/listing/:listingId endpoint (get listing reviews)
  - Create DELETE /api/reviews/:id endpoint (delete review - admin only)
  - Create POST /api/reviews/:id/helpful endpoint (mark review as helpful)
  - Require authentication for POST and DELETE
  - Write integration tests

- [ ] 5.1.3 Implement rating aggregation
  - Update listing average_rating on review creation
  - Update listing review_count on review creation
  - Use database trigger or application logic
  - Calculate average: SUM(rating) / COUNT(reviews)
  - Round to one decimal place
  - Test rating calculation
  - **Property Test:** Average rating calculation (Property 13)

- [ ] 5.1.4 Integrate reviews with notifications
  - Create notification when review is submitted
  - Send to listing owner
  - Include rating and comment preview

### 5.2 Review Submission UI

- [ ] 5.2.1 Create ReviewModal component
  - Display listing name and image
  - Add star rating input (1-5 stars)
  - Add comment textarea
  - Add "Submit Review" button
  - Show loading state during submission
  - Display success message
  - Handle errors
  - Style according to ui-reference.md

- [ ] 5.2.2 Add review button to completed rentals
  - Show "Write Review" button on completed rentals
  - Open ReviewModal on click
  - Disable button if review already submitted
  - Test review submission flow

- [ ] 5.2.3 Implement star rating input
  - Create StarRating component
  - Allow clicking stars to select rating
  - Show hover effect on stars
  - Display selected rating
  - Make accessible with keyboard navigation

### 5.3 Review Display and Sorting

- [ ] 5.3.1 Enhance reviews section on ProductDetailPage
  - Display reviews with user name, rating, comment, date
  - Show star rating visually
  - Add sorting dropdown (Most Recent, Highest Rating, Lowest Rating)
  - Implement sorting logic
  - Show "No reviews yet" message when empty
  - Style according to ui-reference.md

- [ ] 5.3.2 Implement review sorting
  - Sort by date (most recent first) - default
  - Sort by rating (highest first)
  - Sort by rating (lowest first)
  - Sort by helpfulness (most helpful first)
  - Update reviews on sort change

- [ ] 5.3.3 Add review pagination
  - Implement "Load More" button
  - Load 10 reviews at a time
  - Show loading state while loading
  - Disable button when all reviews loaded

### 5.4 Review Helpfulness Voting

- [ ] 5.4.1 Create helpfulness voting backend
  - Add helpful_count column to Reviews table (if not exists)
  - Create ReviewHelpful table to track user votes
  - Implement vote toggle logic (upvote/remove vote)
  - Update helpful_count on vote
  - Prevent duplicate votes from same user

- [ ] 5.4.2 Implement helpfulness voting UI
  - Add "Helpful" button to each review
  - Show helpful count
  - Highlight button if user voted
  - Update count on vote
  - Implement optimistic UI update

### 5.5 Review Responses

- [ ] 5.5.1 Add review response to database
  - Add response column to Reviews table (TEXT, nullable)
  - Add response_date column (TIMESTAMP, nullable)
  - Create migration

- [ ] 5.5.2 Create review response API endpoint
  - Create PUT /api/reviews/:id/response endpoint
  - Require authentication
  - Verify user is listing owner
  - Update review with response
  - Create notification for reviewer
  - Write integration tests

- [ ] 5.5.3 Implement review response UI
  - Add "Respond" button for listing owners
  - Create response input (inline or modal)
  - Submit response to API
  - Display response below review
  - Show "Owner Response" label
  - Test response functionality

### 5.6 Owner Rating Display

- [ ] 5.6.1 Calculate owner average rating
  - Query all reviews for owner's listings
  - Calculate average rating across all listings
  - Display on owner profile
  - Update when new reviews added

- [ ] 5.6.2 Display owner rating on listings
  - Show owner name with rating on ProductDetailPage
  - Display star rating next to owner name
  - Show total review count
  - Make owner name clickable to profile (optional)

### 5.7 Review Moderation (Admin)

- [ ] 5.7.1 Add review management to admin dashboard
  - Display all reviews with listing name, user, rating, comment
  - Add search and filter options
  - Show flagged/reported reviews (optional)
  - Add "Delete" button for each review
  - Implement delete confirmation modal

- [ ] 5.7.2 Implement review deletion
  - Connect delete button to API
  - Update listing rating after deletion
  - Show success message
  - Refresh review list
  - Test deletion flow

### 5.8 Phase 5 Testing and Documentation

- [ ] 5.8.1 Write unit tests for Phase 5
  - Test rating aggregation logic
  - Test review validation
  - Test helpfulness voting logic
  - Achieve 80%+ coverage

- [ ] 5.8.2 Write integration tests for Phase 5
  - Test review endpoints
  - Test rating calculation
  - Test review response
  - Test review deletion
  - Verify error handling

- [ ] 5.8.3 Write E2E tests for Phase 5
  - Test review submission flow
  - Test review display and sorting
  - Test helpfulness voting
  - Test review response
  - Test admin review moderation

- [ ] 5.8.4 Update documentation
  - Document review API endpoints
  - Document rating aggregation logic
  - Update README with review features

---

## Phase 6: Admin Features and Audit (Week 6)

**Goal:** Implement comprehensive admin dashboard with user management, listing moderation, rental oversight, activity logging, and system monitoring.

**Deliverables:**
- Admin dashboard
- User management
- Listing moderation
- Rental oversight
- Activity logging and audit trail
- System health monitoring

### 6.1 Admin Dashboard Layout

- [ ] 6.1.1 Create AdminDashboard page
  - Implement admin-only route
  - Create dashboard layout with sidebar navigation
  - Add sections: Overview, Users, Listings, Rentals, Audit Logs, System Health
  - Style according to ui-reference.md

- [ ] 6.1.2 Create admin overview section
  - Display total counts (users, listings, rentals)
  - Show recent activity summary
  - Display key metrics (active rentals, pending requests, new users)
  - Add charts for trends (optional)
  - Style with cards and statistics

### 6.2 User Management

- [ ] 6.2.1 Create user management API endpoints
  - Create GET /api/admin/users endpoint (get all users)
  - Create PUT /api/admin/users/:id/role endpoint (change user role)
  - Create PUT /api/admin/users/:id/suspend endpoint (suspend user)
  - Create DELETE /api/admin/users/:id endpoint (delete user)
  - Require admin authentication
  - Implement pagination and search
  - Write integration tests

- [ ] 6.2.2 Create user management UI
  - Display users table with email, name, role, registration date
  - Add search by email or name
  - Add filter by role
  - Add sort options
  - Implement pagination
  - Style as data table

- [ ] 6.2.3 Implement user role management
  - Add role dropdown for each user
  - Show confirmation modal on role change
  - Submit role change to API
  - Update UI after change
  - Show success message
  - Test role change flow

- [ ] 6.2.4 Implement user suspension
  - Add "Suspend" button for each user
  - Show confirmation modal
  - Submit suspension to API
  - Mark user as suspended in UI
  - Prevent suspended users from logging in
  - Test suspension flow

- [ ] 6.2.5 Implement user deletion
  - Add "Delete" button for each user
  - Show confirmation modal with warning
  - Check for active rentals
  - Prevent deletion if active rentals exist
  - Submit deletion to API
  - Remove user from UI
  - Test deletion flow

### 6.3 Listing Moderation

- [ ] 6.3.1 Create listing management API endpoints
  - Create GET /api/admin/listings endpoint (get all listings)
  - Create DELETE /api/admin/listings/:id endpoint (delete listing)
  - Create PUT /api/admin/listings/:id/status endpoint (change listing status)
  - Require admin authentication
  - Implement pagination, search, and filters
  - Write integration tests

- [ ] 6.3.2 Create listing management UI
  - Display listings table with name, owner, category, status, created date
  - Add search by name or owner
  - Add filter by category and status
  - Add sort options
  - Implement pagination
  - Style as data table

- [ ] 6.3.3 Implement listing deletion
  - Add "Delete" button for each listing
  - Show confirmation modal
  - Check for active rentals
  - Submit deletion to API
  - Remove listing from UI
  - Test deletion flow

- [ ] 6.3.4 Implement listing status management
  - Add status dropdown for each listing
  - Allow changing status (available, unavailable)
  - Submit status change to API
  - Update UI after change
  - Test status change flow

### 6.4 Rental Oversight

- [ ] 6.4.1 Create rental management API endpoints
  - Create GET /api/admin/rentals endpoint (get all rentals)
  - Create PUT /api/admin/rentals/:id/status endpoint (manually update status)
  - Require admin authentication
  - Implement pagination, search, and filters
  - Write integration tests

- [ ] 6.4.2 Create rental management UI
  - Display rentals table with listing, renter, owner, dates, status
  - Add search by listing or user
  - Add filter by status
  - Add sort options
  - Implement pagination
  - Style as data table

- [ ] 6.4.3 Implement manual rental status updates
  - Add status dropdown for each rental
  - Show confirmation modal on status change
  - Submit status change to API
  - Update UI after change
  - Create audit log entry
  - Test status change flow

### 6.5 Activity Logging and Audit Trail

- [ ] 6.5.1 Create audit logging service
  - Create function to log user actions
  - Create function to log admin actions
  - Capture: user_id, action_type, entity_type, entity_id, old_values, new_values, ip_address, user_agent
  - Store in Audit_Logs table
  - Write unit tests

- [ ] 6.5.2 Integrate audit logging with user actions
  - Log login events
  - Log signup events
  - Log password changes
  - Log email changes
  - Log listing created/updated/deleted
  - Log rental request submitted
  - Log rental approved/rejected
  - Log account deletion requested

- [ ] 6.5.3 Integrate audit logging with admin actions
  - Log user role changes
  - Log user suspensions
  - Log user deletions
  - Log listing deletions (by admin)
  - Log rental status manual updates
  - Log review deletions

- [ ] 6.5.4 Create audit log API endpoints
  - Create GET /api/admin/audit-logs endpoint
  - Implement pagination
  - Add filters (user, action type, date range)
  - Add search functionality
  - Require admin authentication
  - Write integration tests

- [ ] 6.5.5 Create audit log UI
  - Display audit logs table with timestamp, user, action, entity, details
  - Add filters (user, action type, date range)
  - Add search by user or entity
  - Implement pagination
  - Show old and new values for changes
  - Style as data table

- [ ] 6.5.6 Implement log retention policy
  - Create scheduled job to archive old logs (1+ year)
  - Move old logs to archive table or file
  - Schedule job to run monthly
  - Test archival process

### 6.6 System Health Monitoring

- [ ] 6.6.1 Create system metrics collection
  - Track total API requests
  - Track error rate (4xx, 5xx)
  - Track average response time
  - Track active user sessions
  - Track database query performance
  - Store metrics in database or memory

- [ ] 6.6.2 Create system health API endpoint
  - Create GET /api/admin/system-health endpoint
  - Return current metrics
  - Return database connection status
  - Return cache status (if using Redis)
  - Require admin authentication
  - Write integration tests

- [ ] 6.6.3 Create system health UI
  - Display key metrics (requests, errors, response time, active users)
  - Show database connection status
  - Show cache status
  - Add charts for trends (optional)
  - Auto-refresh metrics every 30 seconds
  - Style with cards and indicators

- [ ] 6.6.4 Implement error alerting
  - Create alert rules (error rate > 5%, response time > 2s)
  - Send alerts to admin email or notification
  - Log alert events
  - Test alerting system

### 6.7 Structured Logging

- [ ] 6.7.1 Set up logging library
  - Install Winston or Pino
  - Configure log levels (error, warn, info, debug)
  - Set up file transports for production
  - Configure console transport for development
  - Add correlation IDs for request tracing

- [ ] 6.7.2 Implement API request logging
  - Log all API requests with method, path, status, duration
  - Log request correlation ID
  - Log user ID if authenticated
  - Log errors with stack traces
  - Test logging in development

- [ ] 6.7.3 Integrate with log aggregation service
  - Choose service (Logtail, Papertrail, CloudWatch)
  - Configure service integration
  - Send logs to service in production
  - Set up log search and filtering
  - Test log aggregation

### 6.8 Phase 6 Testing and Documentation

- [ ] 6.8.1 Write unit tests for Phase 6
  - Test audit logging functions
  - Test metrics collection
  - Test alert rules
  - Achieve 80%+ coverage

- [ ] 6.8.2 Write integration tests for Phase 6
  - Test admin endpoints
  - Test audit log creation
  - Test system health endpoint
  - Verify error handling

- [ ] 6.8.3 Write E2E tests for Phase 6
  - Test admin user management
  - Test admin listing moderation
  - Test admin rental oversight
  - Test audit log viewing
  - Test system health monitoring

- [ ] 6.8.4 Update documentation
  - Document admin API endpoints
  - Document audit logging
  - Document system monitoring
  - Update README with admin features

---

## Phase 7: Testing and Optimization (Week 7)

**Goal:** Implement comprehensive testing suite, optimize performance, fix bugs, and ensure production readiness.

**Deliverables:**
- Unit tests for all business logic
- Property-based tests for correctness properties
- Integration tests for all API endpoints
- E2E tests for critical user flows
- Performance optimizations
- Bug fixes and refinements

### 7.1 Unit Testing

- [ ] 7.1.1 Write unit tests for utility functions
  - Test password validation
  - Test email validation
  - Test date utilities
  - Test cost calculation
  - Test currency formatting
  - Achieve 90%+ coverage for utilities

- [ ] 7.1.2 Write unit tests for validation schemas
  - Test all Zod schemas
  - Test edge cases and boundary conditions
  - Test error messages
  - Achieve 100% coverage for schemas

- [ ] 7.1.3 Write unit tests for business logic
  - Test date overlap detection
  - Test rating aggregation
  - Test deposit lifecycle
  - Test notification formatting
  - Test search/filter logic
  - Achieve 80%+ coverage

### 7.2 Property-Based Testing

- [ ] 7.2.1 Set up fast-check library
  - Install fast-check
  - Configure test runner for property tests
  - Create property test utilities
  - Document property testing approach

- [ ] 7.2.2 Implement Property 1: Password Validation
  - Test password validation with generated strings
  - Verify all requirements checked correctly
  - Run 100+ iterations
  - Document test in code comments

- [ ] 7.2.3 Implement Property 2: Daily Price Validation
  - Test price validation with generated numbers
  - Verify positive numbers with 2 decimals accepted
  - Run 100+ iterations

- [ ] 7.2.4 Implement Property 3: Deposit Amount Validation
  - Test deposit validation with generated numbers
  - Verify non-negative numbers with 2 decimals accepted
  - Run 100+ iterations

- [ ] 7.2.5 Implement Property 4: Search Query Matching
  - Test search with generated queries and listings
  - Verify case-insensitive matching
  - Run 100+ iterations

- [ ] 7.2.6 Implement Property 5: Case-Insensitive Search
  - Test search results identical for different cases
  - Run 100+ iterations

- [ ] 7.2.7 Implement Property 6: Rental Cost Calculation
  - Test cost calculation with generated prices and dates
  - Verify formula: (daily_price × days) + deposit
  - Run 100+ iterations

- [ ] 7.2.8 Implement Property 7: Email Format Validation
  - Test email validation with generated strings
  - Verify standard email regex
  - Run 100+ iterations

- [ ] 7.2.9 Implement Property 8: Date Range Validation
  - Test date range validation with generated dates
  - Verify end_date > start_date
  - Run 100+ iterations

- [ ] 7.2.10 Implement Property 9: Future Date Validation
  - Test future date validation with generated dates
  - Verify dates in past rejected
  - Run 100+ iterations

- [ ] 7.2.11 Implement Property 10: Date Overlap Detection
  - Test overlap detection with generated date ranges
  - Verify formula: (new_start <= existing_end) AND (new_end >= existing_start)
  - Run 100+ iterations

- [ ] 7.2.12 Implement Property 11: Price Range Filtering
  - Test price filtering with generated ranges and listings
  - Verify only listings within range returned
  - Run 100+ iterations

- [ ] 7.2.13 Implement Property 12: Availability Date Filtering
  - Test availability filtering with generated dates and rentals
  - Verify listings with conflicts excluded
  - Run 100+ iterations

- [ ] 7.2.14 Implement Property 13: Average Rating Calculation
  - Test rating calculation with generated reviews
  - Verify formula: ROUND(SUM(ratings) / COUNT(reviews), 1)
  - Verify range [0.0, 5.0]
  - Run 100+ iterations

### 7.3 Integration Testing

- [ ] 7.3.1 Write integration tests for auth endpoints
  - Test signup flow
  - Test login flow
  - Test logout flow
  - Test session management
  - Test error scenarios

- [ ] 7.3.2 Write integration tests for listing endpoints
  - Test listing creation
  - Test listing retrieval
  - Test listing update
  - Test listing deletion
  - Test search and filters
  - Test error scenarios

- [ ] 7.3.3 Write integration tests for rental endpoints
  - Test rental creation
  - Test rental approval
  - Test rental rejection
  - Test rental cancellation
  - Test date conflict prevention
  - Test error scenarios

- [ ] 7.3.4 Write integration tests for payment endpoints
  - Test payment simulation
  - Test deposit management
  - Test payment history
  - Test error scenarios

- [ ] 7.3.5 Write integration tests for notification endpoints
  - Test notification creation
  - Test notification retrieval
  - Test mark as read
  - Test error scenarios

- [ ] 7.3.6 Write integration tests for review endpoints
  - Test review submission
  - Test review retrieval
  - Test review response
  - Test rating aggregation
  - Test error scenarios

- [ ] 7.3.7 Write integration tests for admin endpoints
  - Test user management
  - Test listing moderation
  - Test rental oversight
  - Test audit logs
  - Test error scenarios

- [ ] 7.3.8 Achieve 70%+ overall test coverage
  - Run coverage report
  - Identify untested code
  - Add tests for critical paths
  - Document coverage results

### 7.4 End-to-End Testing

- [ ] 7.4.1 Set up Playwright or Cypress
  - Install E2E testing framework
  - Configure test environment
  - Set up test database
  - Create test utilities and helpers

- [ ] 7.4.2 Write E2E test: User signup and login
  - Navigate to auth page
  - Fill signup form
  - Submit and verify redirect
  - Logout
  - Login with credentials
  - Verify dashboard access

- [ ] 7.4.3 Write E2E test: Create and browse listings
  - Login as user
  - Navigate to "Rent Out" page
  - Fill listing form
  - Upload images
  - Submit listing
  - Verify listing appears in browse page
  - Search for listing
  - Verify search results

- [ ] 7.4.4 Write E2E test: Complete rental flow
  - Login as renter
  - Browse listings
  - Click listing detail
  - Select dates
  - Submit rental request
  - Logout
  - Login as owner
  - Approve rental request
  - Logout
  - Login as renter
  - Simulate payment
  - Verify rental active

- [ ] 7.4.5 Write E2E test: Review submission
  - Complete rental (set end date to past)
  - Login as renter
  - Navigate to completed rentals
  - Click "Write Review"
  - Submit review
  - Verify review appears on listing
  - Verify rating updated

- [ ] 7.4.6 Write E2E test: Admin management
  - Login as admin
  - Navigate to admin dashboard
  - View users list
  - Change user role
  - View listings list
  - Delete listing
  - View audit logs
  - Verify actions logged

### 7.5 Performance Optimization

- [ ] 7.5.1 Optimize database queries
  - Run EXPLAIN ANALYZE on slow queries
  - Add missing indexes
  - Optimize N+1 queries with eager loading
  - Implement query result caching
  - Test query performance improvements

- [ ] 7.5.2 Implement Redis caching
  - Install and configure Redis
  - Cache frequently accessed data (featured listings, categories)
  - Implement cache invalidation on updates
  - Set appropriate TTLs
  - Test cache hit rates

- [ ] 7.5.3 Optimize frontend bundle size
  - Analyze bundle with webpack-bundle-analyzer
  - Implement code splitting for routes
  - Lazy load heavy components
  - Remove unused dependencies
  - Minify and compress assets
  - Measure bundle size reduction

- [ ] 7.5.4 Implement image optimization
  - Compress images to WebP format
  - Generate multiple image sizes (thumbnail, medium, large)
  - Implement lazy loading for images
  - Add blur placeholder during load
  - Use CDN for image delivery
  - Test image load performance

- [ ] 7.5.5 Optimize API response times
  - Implement response compression (gzip/brotli)
  - Optimize JSON serialization
  - Reduce payload sizes
  - Implement pagination for large datasets
  - Test API response times (target < 500ms p95)

- [ ] 7.5.6 Implement React performance optimizations
  - Use React.memo for expensive components
  - Use useMemo for expensive calculations
  - Use useCallback for event handlers
  - Implement virtualization for long lists (optional)
  - Profile components with React DevTools
  - Measure render performance improvements

- [ ] 7.5.7 Run Lighthouse audits
  - Run Lighthouse on Landing Page
  - Run Lighthouse on Dashboard
  - Run Lighthouse on Product Detail
  - Identify and fix performance issues
  - Achieve 90+ performance score
  - Document Lighthouse results

### 7.6 Accessibility Improvements

- [ ] 7.6.1 Add ARIA labels to interactive elements
  - Add labels to buttons without text
  - Add labels to form inputs
  - Add labels to navigation items
  - Test with screen reader

- [ ] 7.6.2 Ensure keyboard navigation
  - Test all interactive elements with keyboard
  - Implement focus management for modals
  - Add skip links for navigation
  - Test tab order
  - Fix keyboard accessibility issues

- [ ] 7.6.3 Verify color contrast
  - Check text on background contrast (4.5:1 minimum)
  - Check interactive element contrast
  - Fix contrast issues
  - Test with color blindness simulator

- [ ] 7.6.4 Add alt text to images
  - Add descriptive alt text to all images
  - Use empty alt for decorative images
  - Test with screen reader

### 7.7 Bug Fixes and Refinements

- [ ] 7.7.1 Fix identified bugs
  - Review bug reports and issues
  - Prioritize critical bugs
  - Fix bugs systematically
  - Add regression tests
  - Verify fixes

- [ ] 7.7.2 Refine UI/UX
  - Review user flows for friction points
  - Improve error messages
  - Add loading states where missing
  - Improve form validation feedback
  - Polish animations and transitions

- [ ] 7.7.3 Code cleanup and refactoring
  - Remove unused code
  - Refactor duplicated logic
  - Improve code organization
  - Add missing comments
  - Run linter and fix issues

### 7.8 Phase 7 Documentation

- [ ] 7.8.1 Update test documentation
  - Document testing strategy
  - Document how to run tests
  - Document property-based tests
  - Document E2E test setup
  - Document coverage requirements

- [ ] 7.8.2 Update performance documentation
  - Document performance optimizations
  - Document caching strategy
  - Document performance targets
  - Document monitoring approach

---

## Phase 8: Deployment and Production (Week 8)

**Goal:** Deploy the application to production, set up monitoring and logging, conduct security audit, and finalize documentation.

**Deliverables:**
- Production environment setup
- CI/CD pipeline
- Monitoring and logging
- Security audit
- Documentation finalization
- Production deployment

### 8.1 Production Environment Setup

- [ ] 8.1.1 Set up production database
  - Create PostgreSQL database on Railway/Supabase
  - Configure connection pooling
  - Set up database backups (automated daily)
  - Test database connection
  - Document database setup

- [ ] 8.1.2 Set up Redis cache (production)
  - Create Redis instance on Railway or similar
  - Configure connection
  - Test cache operations
  - Document Redis setup

- [ ] 8.1.3 Set up Cloudinary (production)
  - Create Cloudinary account
  - Configure API keys
  - Set up image transformations
  - Test image uploads
  - Document Cloudinary setup

- [ ] 8.1.4 Configure environment variables
  - Create .env.production file
  - Set DATABASE_URL
  - Set SESSION_SECRET (strong random value)
  - Set CLOUDINARY credentials
  - Set FRONTEND_URL and BACKEND_URL
  - Set email service credentials
  - Document all environment variables

### 8.2 Frontend Deployment

- [ ] 8.2.1 Prepare frontend for production
  - Update API URLs for production
  - Configure environment variables
  - Build production bundle
  - Test production build locally
  - Optimize bundle size

- [ ] 8.2.2 Deploy frontend to Vercel
  - Create Vercel account and project
  - Connect GitHub repository
  - Configure build settings
  - Set environment variables
  - Deploy to production
  - Test deployed frontend

- [ ] 8.2.3 Configure custom domain (optional)
  - Purchase domain
  - Configure DNS settings
  - Add domain to Vercel
  - Set up SSL certificate
  - Test custom domain

### 8.3 Backend Deployment

- [ ] 8.3.1 Prepare backend for production
  - Configure production environment
  - Set up database migrations
  - Configure CORS for production frontend
  - Test production configuration locally

- [ ] 8.3.2 Deploy backend to Vercel or Railway
  - Create account and project
  - Connect GitHub repository
  - Configure build settings
  - Set environment variables
  - Deploy to production
  - Test deployed backend

- [ ] 8.3.3 Run database migrations in production
  - Connect to production database
  - Run migration scripts
  - Verify schema created correctly
  - Run seed script (if needed)
  - Test database operations

### 8.4 CI/CD Pipeline

- [ ] 8.4.1 Set up GitHub Actions
  - Create .github/workflows directory
  - Create CI workflow file
  - Configure workflow triggers (push, pull_request)
  - Add linting step
  - Add testing step
  - Add build step

- [ ] 8.4.2 Configure automated testing
  - Run unit tests on every push
  - Run integration tests on every push
  - Run E2E tests on pull requests
  - Fail build if tests fail
  - Generate coverage report

- [ ] 8.4.3 Configure automated deployment
  - Deploy to staging on push to dev branch
  - Deploy to production on push to main branch
  - Add deployment approval for production (optional)
  - Test automated deployment

- [ ] 8.4.4 Set up deployment previews
  - Configure Vercel preview deployments
  - Generate preview URL for each pull request
  - Test preview deployments

### 8.5 Monitoring and Logging

- [ ] 8.5.1 Set up Sentry for error tracking
  - Create Sentry account and project
  - Install Sentry SDK
  - Configure Sentry for frontend
  - Configure Sentry for backend
  - Test error reporting
  - Set up error alerts

- [ ] 8.5.2 Set up log aggregation
  - Choose service (Logtail, Papertrail, CloudWatch)
  - Configure log shipping
  - Set up log search and filtering
  - Create log dashboards
  - Test log aggregation

- [ ] 8.5.3 Set up uptime monitoring
  - Choose service (UptimeRobot, Pingdom)
  - Configure health check monitoring
  - Set up uptime alerts
  - Test alerting
  - Document monitoring setup

- [ ] 8.5.4 Create monitoring dashboards
  - Set up dashboard for key metrics
  - Display API response times
  - Display error rates
  - Display active users
  - Display database performance
  - Set up alerts for anomalies

### 8.6 Security Audit

- [ ] 8.6.1 Run security scanning tools
  - Run npm audit on dependencies
  - Run Snyk scan for vulnerabilities
  - Fix critical and high vulnerabilities
  - Document security scan results

- [ ] 8.6.2 Review authentication and authorization
  - Verify password hashing implementation
  - Verify session management
  - Verify RBAC implementation
  - Test protected routes
  - Test admin-only routes

- [ ] 8.6.3 Review input validation and sanitization
  - Verify all inputs validated
  - Verify SQL injection prevention
  - Verify XSS prevention
  - Test with malicious inputs
  - Fix validation issues

- [ ] 8.6.4 Review API security
  - Verify HTTPS enforced
  - Verify CORS configured correctly
  - Verify rate limiting working
  - Verify CSRF protection
  - Verify security headers (Helmet.js)
  - Test API security

- [ ] 8.6.5 Review file upload security
  - Verify file type validation
  - Verify file size limits
  - Verify malicious file detection
  - Test with various file types
  - Fix security issues

- [ ] 8.6.6 Conduct penetration testing (optional)
  - Test for common vulnerabilities (OWASP Top 10)
  - Test authentication bypass
  - Test authorization bypass
  - Test injection attacks
  - Document findings and fixes

### 8.7 Performance Testing

- [ ] 8.7.1 Run load testing
  - Choose tool (k6, Artillery, JMeter)
  - Create load test scenarios
  - Test API endpoints under load
  - Identify bottlenecks
  - Optimize performance
  - Document load test results

- [ ] 8.7.2 Test database performance
  - Run queries under load
  - Monitor query execution times
  - Identify slow queries
  - Optimize queries and indexes
  - Test connection pooling

- [ ] 8.7.3 Verify performance targets
  - Verify Landing Page loads < 3s on 3G
  - Verify API response time p95 < 500ms
  - Verify Lighthouse score > 90
  - Document performance results

### 8.8 Documentation Finalization

- [ ] 8.8.1 Complete README.md
  - Add project description
  - Add features list
  - Add technology stack
  - Add prerequisites
  - Add setup instructions
  - Add deployment instructions
  - Add testing instructions
  - Add contributing guidelines

- [ ] 8.8.2 Create API documentation
  - Document all API endpoints
  - Add request/response examples
  - Document authentication requirements
  - Document error responses
  - Use tool like Swagger/OpenAPI (optional)

- [ ] 8.8.3 Create developer documentation
  - Document project structure
  - Document coding conventions
  - Document state management
  - Document testing approach
  - Document deployment process

- [ ] 8.8.4 Create user documentation
  - Create user guide for renters
  - Create user guide for listing owners
  - Create admin guide
  - Add FAQ section
  - Add troubleshooting guide

### 8.9 Production Launch

- [ ] 8.9.1 Pre-launch checklist
  - [ ] All tests passing
  - [ ] Security audit completed
  - [ ] Performance targets met
  - [ ] Monitoring configured
  - [ ] Backups configured
  - [ ] Documentation complete
  - [ ] Environment variables set
  - [ ] SSL certificates configured
  - [ ] Error tracking configured
  - [ ] Health checks working

- [ ] 8.9.2 Deploy to production
  - Merge to main branch
  - Verify automated deployment
  - Run smoke tests on production
  - Verify all features working
  - Monitor for errors

- [ ] 8.9.3 Post-launch monitoring
  - Monitor error rates
  - Monitor performance metrics
  - Monitor user activity
  - Address issues immediately
  - Document launch results

### 8.10 Phase 8 Documentation

- [ ] 8.10.1 Document deployment process
  - Document environment setup
  - Document deployment steps
  - Document rollback procedure
  - Document monitoring setup

- [ ] 8.10.2 Create operations runbook
  - Document common issues and solutions
  - Document emergency procedures
  - Document backup and restore procedures
  - Document scaling procedures

---

## Summary

**Total Tasks:** ~150+ tasks across 8 phases
**Total Duration:** 8 weeks
**Requirements Covered:** All 31 requirements with 390+ acceptance criteria
**Property-Based Tests:** 13 correctness properties
**Test Coverage Target:** 70%+ overall, 80%+ for business logic

**Key Milestones:**
- Week 1: Authentication and project setup complete
- Week 2: Core listing features complete
- Week 3: Rental and payment system complete
- Week 4: Notifications and communication complete
- Week 5: Reviews and ratings complete
- Week 6: Admin features and audit complete
- Week 7: Testing and optimization complete
- Week 8: Production deployment complete

**Success Criteria:**
- All requirements implemented and tested
- All property-based tests passing
- 70%+ test coverage achieved
- Performance targets met (Lighthouse 90+, API < 500ms)
- Security audit passed
- Successfully deployed to production
- Monitoring and logging operational
- Documentation complete

---

## Notes for Developers

### Task Execution Guidelines

1. **Follow the phase order** - Each phase builds on the previous one
2. **Complete sub-tasks before parent tasks** - Ensure dependencies are met
3. **Write tests as you go** - Don't leave testing for the end
4. **Update documentation continuously** - Keep docs in sync with code
5. **Review requirements** - Ensure each task satisfies specific requirements
6. **Test thoroughly** - Unit, integration, and E2E tests are all important
7. **Optimize early** - Don't wait until Phase 7 to think about performance
8. **Security first** - Consider security implications for every feature

### Optional Tasks

Tasks marked with `[ ]*` are optional enhancements that can be skipped if time is limited. Focus on required tasks first.

### Task Status Updates

Update task status as you progress:
- `[ ]` → `[-]` when starting a task
- `[-]` → `[x]` when completing a task

### Getting Help

- Refer to requirements.md for detailed acceptance criteria
- Refer to design.md for architecture and technical details
- Refer to ui-reference.md for UI patterns and components
- Consult team members for clarification
- Document decisions and trade-offs

---

**End of Tasks Document**
