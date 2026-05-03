import { PrismaClient, UserRole, ListingStatus, RentalStatus } from '@prisma/client';
import bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  await prisma.auditLog.deleteMany();
  await prisma.recentlyViewed.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.question.deleteMany();
  await prisma.review.deleteMany();
  await prisma.depositTransaction.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.rental.deleteMany();
  await prisma.listingImage.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.user.deleteMany();

  // Create test users
  console.log('👥 Creating test users...');

  const hashedPassword = await bcryptjs.hash('Test123!', 12);

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@rentanything.com',
      passwordHash: hashedPassword,
      fullName: 'Admin User',
      role: UserRole.ADMIN,
      profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    },
  });

  const ownerUser = await prisma.user.create({
    data: {
      email: 'owner@rentanything.com',
      passwordHash: hashedPassword,
      fullName: 'John Owner',
      role: UserRole.USER,
      profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=owner',
    },
  });

  const renterUser = await prisma.user.create({
    data: {
      email: 'renter@rentanything.com',
      passwordHash: hashedPassword,
      fullName: 'Jane Renter',
      role: UserRole.USER,
      profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=renter',
    },
  });

  const anotherOwner = await prisma.user.create({
    data: {
      email: 'owner2@rentanything.com',
      passwordHash: hashedPassword,
      fullName: 'Mike Owner',
      role: UserRole.USER,
      profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=owner2',
    },
  });

  console.log('✅ Created 4 test users');

  // Create sample listings
  console.log('📦 Creating sample listings...');

  const listings = await Promise.all([
    prisma.listing.create({
      data: {
        ownerId: ownerUser.id,
        name: 'Professional Camera - Canon EOS R5',
        description:
          'High-end professional mirrorless camera perfect for photography and videography. Includes 24-105mm lens.',
        category: 'Electronics',
        dailyPrice: 150.0,
        depositAmount: 500.0,
        status: ListingStatus.AVAILABLE,
        images: {
          create: [
            {
              imageUrl: 'https://images.unsplash.com/photo-1606986628025-35d57e735ae0?w=500',
              displayOrder: 0,
              originalFilename: 'camera-1.jpg',
              mimeType: 'image/jpeg',
              width: 500,
              height: 500,
            },
            {
              imageUrl: 'https://images.unsplash.com/photo-1606986628025-35d57e735ae0?w=500',
              displayOrder: 1,
              originalFilename: 'camera-2.jpg',
              mimeType: 'image/jpeg',
              width: 500,
              height: 500,
            },
          ],
        },
      },
    }),

    prisma.listing.create({
      data: {
        ownerId: ownerUser.id,
        name: 'Mountain Bike - Trek X-Caliber',
        description:
          'Lightweight aluminum mountain bike with full suspension. Perfect for trail riding and off-road adventures.',
        category: 'Sports & Outdoors',
        dailyPrice: 50.0,
        depositAmount: 300.0,
        status: ListingStatus.AVAILABLE,
        images: {
          create: [
            {
              imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500',
              displayOrder: 0,
              originalFilename: 'bike-1.jpg',
              mimeType: 'image/jpeg',
              width: 500,
              height: 500,
            },
          ],
        },
      },
    }),

    prisma.listing.create({
      data: {
        ownerId: anotherOwner.id,
        name: 'Camping Tent - Coleman 4-Person',
        description:
          'Spacious 4-person camping tent with weatherproof design. Great for family camping trips.',
        category: 'Sports & Outdoors',
        dailyPrice: 25.0,
        depositAmount: 150.0,
        status: ListingStatus.AVAILABLE,
        images: {
          create: [
            {
              imageUrl: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=500',
              displayOrder: 0,
              originalFilename: 'tent-1.jpg',
              mimeType: 'image/jpeg',
              width: 500,
              height: 500,
            },
          ],
        },
      },
    }),

    prisma.listing.create({
      data: {
        ownerId: anotherOwner.id,
        name: 'Laptop - MacBook Pro 16"',
        description:
          'Powerful MacBook Pro with M2 Pro chip, 16GB RAM, and 512GB SSD. Perfect for creative work.',
        category: 'Electronics',
        dailyPrice: 100.0,
        depositAmount: 800.0,
        status: ListingStatus.AVAILABLE,
        images: {
          create: [
            {
              imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500',
              displayOrder: 0,
              originalFilename: 'laptop-1.jpg',
              mimeType: 'image/jpeg',
              width: 500,
              height: 500,
            },
          ],
        },
      },
    }),

    prisma.listing.create({
      data: {
        ownerId: ownerUser.id,
        name: 'Drone - DJI Air 3',
        description:
          'Advanced drone with 4K camera, 46-minute flight time, and intelligent obstacle avoidance.',
        category: 'Electronics',
        dailyPrice: 80.0,
        depositAmount: 600.0,
        status: ListingStatus.AVAILABLE,
        images: {
          create: [
            {
              imageUrl: 'https://images.unsplash.com/photo-1579829366248-204fe8413f31?w=500',
              displayOrder: 0,
              originalFilename: 'drone-1.jpg',
              mimeType: 'image/jpeg',
              width: 500,
              height: 500,
            },
          ],
        },
      },
    }),
  ]);

  console.log('✅ Created 5 sample listings');

  // Create sample reviews
  console.log('⭐ Creating sample reviews...');

  await Promise.all([
    prisma.review.create({
      data: {
        listingId: listings[0].id,
        userId: renterUser.id,
        rating: 5,
        comment: 'Excellent camera! Very well maintained and easy to use. Highly recommended!',
      },
    }),

    prisma.review.create({
      data: {
        listingId: listings[1].id,
        userId: renterUser.id,
        rating: 4,
        comment: 'Great bike for mountain trails. Smooth ride and good condition.',
      },
    }),

    prisma.review.create({
      data: {
        listingId: listings[2].id,
        userId: renterUser.id,
        rating: 5,
        comment: 'Perfect tent for camping! Waterproof and spacious. Will rent again!',
      },
    }),
  ]);

  console.log('✅ Created sample reviews');

  // Create sample questions
  console.log('❓ Creating sample questions...');

  await prisma.question.create({
    data: {
      listingId: listings[0].id,
      askerId: renterUser.id,
      question: 'Does the camera come with a memory card?',
      answer: 'Yes, it comes with a 128GB memory card included.',
      answererId: ownerUser.id,
    },
  });

  console.log('✅ Created sample questions');

  // Create sample rental
  console.log('🏠 Creating sample rental...');

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);

  const rental = await prisma.rental.create({
    data: {
      listingId: listings[0].id,
      renterId: renterUser.id,
      startDate: tomorrow,
      endDate: nextWeek,
      totalCost: 900.0, // 150 * 6 days
      depositAmount: 500.0,
      status: RentalStatus.PENDING,
    },
  });

  console.log('✅ Created sample rental');

  // Create sample wishlist
  console.log('❤️  Creating sample wishlist...');

  await prisma.wishlist.create({
    data: {
      userId: renterUser.id,
      listingId: listings[3].id,
      notes: 'Want to rent this for my next project',
    },
  });

  console.log('✅ Created sample wishlist');

  // Create sample recently viewed
  console.log('👀 Creating sample recently viewed...');

  await Promise.all([
    prisma.recentlyViewed.create({
      data: {
        userId: renterUser.id,
        listingId: listings[0].id,
      },
    }),

    prisma.recentlyViewed.create({
      data: {
        userId: renterUser.id,
        listingId: listings[1].id,
      },
    }),

    prisma.recentlyViewed.create({
      data: {
        userId: renterUser.id,
        listingId: listings[2].id,
      },
    }),
  ]);

  console.log('✅ Created sample recently viewed');

  // Create sample notifications
  console.log('🔔 Creating sample notifications...');

  await prisma.notification.create({
    data: {
      userId: ownerUser.id,
      type: 'rental_request',
      title: 'New Rental Request',
      message: `Jane Renter has requested to rent your Professional Camera - Canon EOS R5`,
      relatedEntityType: 'rental',
      relatedEntityId: rental.id,
    },
  });

  console.log('✅ Created sample notifications');

  // Create sample audit log
  console.log('📝 Creating sample audit log...');

  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      actionType: 'user_login',
      entityType: 'user',
      entityId: adminUser.id,
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    },
  });

  console.log('✅ Created sample audit log');

  console.log('');
  console.log('🎉 Database seed completed successfully!');
  console.log('');
  console.log('📊 Summary:');
  console.log(`   - Users: 4 (1 admin, 3 regular)`);
  console.log(`   - Listings: 5`);
  console.log(`   - Reviews: 3`);
  console.log(`   - Questions: 1`);
  console.log(`   - Rentals: 1`);
  console.log(`   - Wishlist items: 1`);
  console.log(`   - Recently viewed: 3`);
  console.log(`   - Notifications: 1`);
  console.log(`   - Audit logs: 1`);
  console.log('');
  console.log('🔐 Test Credentials:');
  console.log('   Admin:  admin@rentanything.com / Test123!');
  console.log('   Owner:  owner@rentanything.com / Test123!');
  console.log('   Renter: renter@rentanything.com / Test123!');
  console.log('');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
