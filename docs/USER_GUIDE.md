# User Guide — RentAnything Platform

## Getting Started

### Creating an Account

1. Click **Sign Up** on the homepage
2. Enter your full name, email address, and a password
3. Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character (e.g. `!@#$%^&*`)
4. Click **Create Account** — you'll be taken to your dashboard

### Logging In

1. Click **Login** on the homepage
2. Enter your email and password
3. Your session lasts 24 hours — you'll be logged out automatically after that

---

## For Renters — Renting Items

### Browsing Listings

- Use the **search bar** to find items by name, description, or category
- Use **filters** to narrow by category, price range, or availability dates
- Sort by Newest, Price (low to high), Price (high to low), or Most Popular
- Click any listing card to view full details

### Booking an Item

1. Open a listing's detail page
2. Check the **availability calendar** — grey dates are already booked
3. Click your desired **start date**, then **end date**
4. Review the cost breakdown (daily price × days + deposit)
5. Click **Rent Now** and confirm your booking
6. Your request is sent to the owner — status shows as **Pending**

### Rental Statuses

| Status | Meaning |
|--------|---------|
| Pending | Waiting for owner approval |
| Active | Approved and in progress |
| Completed | Rental period ended |
| Cancelled | Cancelled by you or rejected by owner |

### Paying for a Rental

Once the owner approves your request:
1. Go to **My Rentals**
2. Click **Pay Now** on the approved rental
3. Confirm the simulated payment (no real money is charged)
4. Your deposit is held until the rental completes

### Cancelling a Rental

You can cancel a **Pending** rental from **My Rentals** → **Cancel**. Once approved, contact the owner.

### Leaving a Review

After a rental is completed:
1. Go to **My Rentals**
2. Find the completed rental and click **Write Review**
3. Select a star rating (1–5) and optionally add a comment
4. Click **Submit Review**

You can only review each listing once.

---

## For Owners — Listing Items

### Creating a Listing

1. Click **Rent Out** in the sidebar
2. Fill in:
   - **Item name** (3–255 characters)
   - **Description** (20–5000 characters)
   - **Category** (select from the dropdown)
   - **Daily price** (positive number, e.g. `25.00`)
   - **Deposit amount** (non-negative, e.g. `100.00`)
3. Upload up to **5 photos** (JPEG/PNG/WebP, max 5MB each)
4. Click **Create Listing**

### Managing Your Listings

Go to **My Listings** in the sidebar to see all your listings. From there you can:
- **Edit** — update any field or swap images
- **Delete** — only possible if no active rentals exist
- **Mark as Unavailable** — temporarily hide from search

### Handling Rental Requests

Go to **Rental Requests** to see incoming bookings:
- **Approve** — confirms the rental and notifies the renter
- **Reject** — declines and releases the dates

### Responding to Reviews

On your listing's detail page, you can respond to any review:
1. Click **Respond** below the review
2. Write your response (max 2000 characters)
3. Click **Submit Response**

Your response appears below the review with an "Owner Response" label.

### Answering Questions

When a user asks a question on your listing:
1. You'll receive a notification
2. Go to the listing's detail page → Q&A section
3. Click **Answer** next to the question
4. Submit your answer

---

## Notifications

The bell icon in the navbar shows unread notifications. You receive notifications for:
- New rental requests on your listings
- Rental approved/rejected by an owner
- Rental completed
- New questions on your listings
- Answers to your questions
- New reviews on your listings

Click a notification to navigate to the related item. Click **Mark all as read** to clear the badge.

---

## Wishlist

Click the **heart icon** on any listing card to save it to your wishlist. Access your saved listings from **Wishlist** in the sidebar.

---

## Account Settings

Go to **Settings** in the sidebar to:
- Update your name and email
- Change your password
- Upload a profile picture (max 2MB)
- Delete your account (only if no active rentals)

---

## Admin Guide

Admins access the admin dashboard via the **Admin** link in the sidebar (visible to admin accounts only).

### User Management

- **Search** users by name or email
- **Change role** — promote/demote between Guest, User, Admin
- **Suspend** — temporarily block access (toggle)
- **Delete** — soft-delete (blocked if user has active rentals)

### Listing Moderation

- **Search** listings by name or owner
- **Filter** by category or status
- **Change status** — Available, Unavailable, Deleted
- **Delete** — removes listing (blocked if active rentals)

### Rental Oversight

- View all rentals across the platform
- **Filter** by status
- **Manually update status** — use with caution, creates audit log entry

### Review Moderation

- View all reviews with listing name, user, rating, comment
- **Delete** any review (updates listing rating automatically)

### Audit Logs

Full activity trail for all user and admin actions. Filter by:
- Action type (login, role change, listing deleted, etc.)
- Date range
- User

### System Health

Real-time platform metrics:
- Database status and response time
- Server uptime
- Entity counts (users, listings, rentals, reviews)
- Active and pending rentals
- New users this week

Auto-refreshes every 30 seconds.

---

## FAQ

**Q: Can I rent my own listing?**  
A: No — you cannot rent items you own.

**Q: What happens to my deposit?**  
A: Your deposit is held during the rental. It's automatically refunded when the rental completes successfully.

**Q: Can I edit a review after submitting?**  
A: No — reviews are final once submitted. You can only submit one review per listing.

**Q: Why can't I delete my listing?**  
A: Listings with active (pending, approved, or in-progress) rentals cannot be deleted. Wait for all rentals to complete or be cancelled first.

**Q: How do I report a problem with a rental?**  
A: Contact the platform admin via the support email listed in the footer.

**Q: Is my payment information stored?**  
A: No — this platform uses a simulated payment system. No real payment data is collected or stored.

---

## Troubleshooting

**I can't log in**  
- Check your email and password are correct
- Passwords are case-sensitive
- Try resetting your password via the "Forgot password?" link

**My listing isn't showing in search**  
- Ensure the listing status is set to "Available"
- Check that all required fields are filled in

**I submitted a rental request but nothing happened**  
- Check **My Rentals** — your request should show as "Pending"
- The owner needs to approve it — this may take some time

**The availability calendar shows wrong dates**  
- The calendar refreshes automatically. Try reloading the page.
