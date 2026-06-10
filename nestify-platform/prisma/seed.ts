import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Prisma 7 workaround: pass empty log array as valid option
const prisma = new PrismaClient({ log: [] });

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data (optional, comment out in production)
  console.log('🗑️  Clearing existing data...');
  await prisma.review.deleteMany();
  await prisma.order.deleteMany();
  await prisma.foodSubscription.deleteMany();
  await prisma.dailyMenu.deleteMany();
  await prisma.mealPlan.deleteMany();
  await prisma.foodVendor.deleteMany();
  await prisma.visitBooking.deleteMany();
  await prisma.maintenanceRequest.deleteMany();
  await prisma.propertyAvailability.deleteMany();
  await prisma.nearbyPlace.deleteMany();
  await prisma.propertyAmenity.deleteMany();
  await prisma.propertyImage.deleteMany();
  await prisma.property.deleteMany();
  await prisma.user.deleteMany();

  // Hash password for test users
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create Super Admin
  console.log('👤 Creating Super Admin...');
  const superAdmin = await prisma.user.create({
    data: {
      email: 'superadmin@apnaaghar.com',
      phone: '+919999999999',
      passwordHash: hashedPassword,
      role: 'SUPER_ADMIN',
      firstName: 'Super',
      lastName: 'Admin',
      emailVerified: true,
      phoneVerified: true,
    },
  });

  // Create Admin
  console.log('👤 Creating Admin...');
  const admin = await prisma.user.create({
    data: {
      email: 'admin@apnaaghar.com',
      phone: '+919999999998',
      passwordHash: hashedPassword,
      role: 'ADMIN',
      firstName: 'Platform',
      lastName: 'Admin',
      emailVerified: true,
      phoneVerified: true,
    },
  });

  // Create Landlords
  console.log('🏠 Creating Landlords...');
  const landlord1 = await prisma.user.create({
    data: {
      email: 'landlord1@example.com',
      phone: '+919876543210',
      passwordHash: hashedPassword,
      role: 'LANDLORD',
      firstName: 'Rajesh',
      lastName: 'Kumar',
      emailVerified: true,
      phoneVerified: true,
    },
  });

  const landlord2 = await prisma.user.create({
    data: {
      email: 'landlord2@example.com',
      phone: '+919876543211',
      passwordHash: hashedPassword,
      role: 'LANDLORD',
      firstName: 'Priya',
      lastName: 'Sharma',
      emailVerified: true,
      phoneVerified: true,
    },
  });

  // Create Tenants
  console.log('🎓 Creating Tenants...');
  const tenant1 = await prisma.user.create({
    data: {
      email: 'tenant1@example.com',
      phone: '+919876543212',
      passwordHash: hashedPassword,
      role: 'TENANT',
      firstName: 'Amit',
      lastName: 'Singh',
      emailVerified: true,
      phoneVerified: true,
    },
  });

  const tenant2 = await prisma.user.create({
    data: {
      email: 'tenant2@example.com',
      phone: '+919876543213',
      passwordHash: hashedPassword,
      role: 'TENANT',
      firstName: 'Sneha',
      lastName: 'Patel',
      emailVerified: true,
      phoneVerified: true,
    },
  });

  // Create Food Vendor User and Profile
  console.log('🍽️  Creating Food Vendors...');
  const vendorUser = await prisma.user.create({
    data: {
      email: 'vendor@example.com',
      phone: '+919876543214',
      passwordHash: hashedPassword,
      role: 'FOOD_VENDOR',
      firstName: 'Ravi',
      lastName: 'Mehta',
      emailVerified: true,
      phoneVerified: true,
    },
  });

  const foodVendor = await prisma.foodVendor.create({
    data: {
      userId: vendorUser.id,
      businessName: 'Healthy Meals by Ravi',
      description:
        'Providing fresh, homemade meals to students and professionals in Meerut. Specializing in North Indian cuisine with customizable meal plans.',
      licenseNumber: 'FSSAI-12345678901234',
      hygieneCertificate: 'HYG-2024-001',
      address: 'Shop 5, Gandhi Market, Near LLRM College',
      city: 'Meerut',
      state: 'Uttar Pradesh',
      pincode: '250001',
      verified: true,
      verifiedAt: new Date(),
      verifiedBy: admin.id,
      rating: 4.5,
      totalReviews: 15,
    },
  });

  // Create Properties
  console.log('🏢 Creating Properties...');
  const property1 = await prisma.property.create({
    data: {
      landlordId: landlord1.id,
      title: 'Modern PG near LLRM College',
      description:
        'Well-furnished PG accommodation with all modern amenities. Perfect for medical students. Walking distance to LLRM Medical College. Includes WiFi, laundry, and housekeeping services.',
      type: 'PG',
      rent: 8000,
      deposit: 16000,
      address: 'Lane 4, Shastri Nagar',
      city: 'Meerut',
      state: 'Uttar Pradesh',
      pincode: '250001',
      latitude: 29.0156,
      longitude: 77.7055,
      genderPreference: 'MALE',
      furnished: true,
      foodAvailable: true,
      status: 'ACTIVE',
      verified: true,
      verifiedAt: new Date(),
      verifiedBy: admin.id,
      featured: true,
      views: 120,
    },
  });

  const property2 = await prisma.property.create({
    data: {
      landlordId: landlord1.id,
      title: 'Spacious 2BHK Apartment for Families',
      description:
        '2BHK fully furnished apartment in a secure gated community. Ideal for small families or working professionals. Close to CCS University and major shopping areas.',
      type: 'APARTMENT',
      rent: 15000,
      deposit: 30000,
      address: 'Tower B, Green Valley Society, Shastri Nagar',
      city: 'Meerut',
      state: 'Uttar Pradesh',
      pincode: '250004',
      latitude: 29.0211,
      longitude: 77.7033,
      genderPreference: 'ANY',
      furnished: true,
      foodAvailable: false,
      status: 'ACTIVE',
      verified: true,
      verifiedAt: new Date(),
      verifiedBy: admin.id,
      featured: true,
      views: 85,
    },
  });

  const property3 = await prisma.property.create({
    data: {
      landlordId: landlord2.id,
      title: "Girls PG with Home-cooked Food",
      description:
        'Safe and secure PG exclusively for girls. Home-cooked vegetarian meals included. Experienced caretaker available 24/7. Study room and common areas available.',
      type: 'PG',
      rent: 9500,
      deposit: 19000,
      address: 'H-45, Brahmpuri',
      city: 'Meerut',
      state: 'Uttar Pradesh',
      pincode: '250002',
      latitude: 29.0188,
      longitude: 77.7122,
      genderPreference: 'FEMALE',
      furnished: true,
      foodAvailable: true,
      status: 'ACTIVE',
      verified: true,
      verifiedAt: new Date(),
      verifiedBy: admin.id,
      featured: false,
      views: 67,
    },
  });

  // Add Property Images
  console.log('📷 Adding Property Images...');
  await prisma.propertyImage.createMany({
    data: [
      {
        propertyId: property1.id,
        url: '/images/properties/property1-main.jpg',
        thumbnail: '/images/properties/property1-main-thumb.jpg',
        caption: 'Front View',
        order: 1,
        isPrimary: true,
      },
      {
        propertyId: property1.id,
        url: '/images/properties/property1-room.jpg',
        thumbnail: '/images/properties/property1-room-thumb.jpg',
        caption: 'Bedroom',
        order: 2,
        isPrimary: false,
      },
      {
        propertyId: property2.id,
        url: '/images/properties/property2-main.jpg',
        thumbnail: '/images/properties/property2-main-thumb.jpg',
        caption: 'Living Room',
        order: 1,
        isPrimary: true,
      },
      {
        propertyId: property3.id,
        url: '/images/properties/property3-main.jpg',
        thumbnail: '/images/properties/property3-main-thumb.jpg',
        caption: 'Common Area',
        order: 1,
        isPrimary: true,
      },
    ],
  });

  // Add Property Amenities
  console.log('✨ Adding Property Amenities...');
  await prisma.propertyAmenity.createMany({
    data: [
      // Property 1 Amenities
      {
        propertyId: property1.id,
        name: 'WiFi',
        category: 'BASIC',
        icon: 'wifi',
      },
      {
        propertyId: property1.id,
        name: 'Air Conditioning',
        category: 'COMFORT',
        icon: 'air-conditioner',
      },
      {
        propertyId: property1.id,
        name: 'CCTV Surveillance',
        category: 'SAFETY',
        icon: 'camera',
      },
      {
        propertyId: property1.id,
        name: 'Laundry',
        category: 'BASIC',
        icon: 'washing-machine',
      },
      // Property 2 Amenities
      {
        propertyId: property2.id,
        name: 'Parking',
        category: 'BASIC',
        icon: 'car',
      },
      {
        propertyId: property2.id,
        name: 'Gym',
        category: 'RECREATION',
        icon: 'dumbbell',
      },
      {
        propertyId: property2.id,
        name: 'Power Backup',
        category: 'BASIC',
        icon: 'battery',
      },
      // Property 3 Amenities
      {
        propertyId: property3.id,
        name: 'Study Room',
        category: 'RECREATION',
        icon: 'book',
      },
      {
        propertyId: property3.id,
        name: '24/7 Security',
        category: 'SAFETY',
        icon: 'shield',
      },
    ],
  });

  // Add Nearby Places
  console.log('📍 Adding Nearby Places...');
  await prisma.nearbyPlace.createMany({
    data: [
      {
        propertyId: property1.id,
        name: 'LLRM Medical College',
        category: 'COLLEGE',
        distance: 500,
        walkingTime: 6,
      },
      {
        propertyId: property1.id,
        name: 'City Hospital',
        category: 'HOSPITAL',
        distance: 1200,
        walkingTime: 15,
      },
      {
        propertyId: property2.id,
        name: 'CCS University',
        category: 'COLLEGE',
        distance: 2000,
        walkingTime: 25,
      },
      {
        propertyId: property2.id,
        name: 'Meerut Central Mall',
        category: 'MARKET',
        distance: 800,
        walkingTime: 10,
      },
    ],
  });

  // Create Meal Plans
  console.log('🍱 Creating Meal Plans...');
  const mealPlan1 = await prisma.mealPlan.create({
    data: {
      vendorId: foodVendor.id,
      name: 'Student Special - Daily Meals',
      description:
        'Perfect for students on a budget. Includes fresh, homemade lunch and dinner daily. Menu changes weekly with a focus on nutritious, balanced meals.',
      price: 4500,
      duration: 'MONTHLY',
      mealTypes: ['LUNCH', 'DINNER'],
      vegetarian: true,
      vegan: false,
      glutenFree: false,
      images: ['/images/meals/student-special.jpg'],
      active: true,
    },
  });

  const mealPlan2 = await prisma.mealPlan.create({
    data: {
      vendorId: foodVendor.id,
      name: 'Premium 3-Meal Plan',
      description:
        'Complete meal solution with breakfast, lunch, and dinner. Customizable menu options. Perfect for busy professionals.',
      price: 6500,
      duration: 'MONTHLY',
      mealTypes: ['BREAKFAST', 'LUNCH', 'DINNER'],
      vegetarian: true,
      vegan: false,
      glutenFree: false,
      images: ['/images/meals/premium-plan.jpg'],
      active: true,
    },
  });

  // Create sample reviews
  console.log('⭐ Creating Reviews...');
  await prisma.review.create({
    data: {
      reviewerId: tenant1.id,
      entityType: 'PROPERTY',
      propertyId: property1.id,
      rating: 5,
      title: 'Excellent PG near college',
      content:
        'Great location, clean rooms, and helpful landlord. The food is also very good. Highly recommended for medical students.',
      images: [],
      verified: true,
    },
  });

  await prisma.review.create({
    data: {
      reviewerId: tenant2.id,
      entityType: 'FOOD_VENDOR',
      foodVendorId: foodVendor.id,
      rating: 4,
      title: 'Good food quality',
      content:
        'The meals are fresh and tasty. Delivery is always on time. Only wish there were more menu variety.',
      images: [],
      verified: true,
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log('\n📊 Created:');
  console.log(`   - 1 Super Admin (email: superadmin@apnaaghar.com)`);
  console.log(`   - 1 Admin (email: admin@apnaaghar.com)`);
  console.log(`   - 2 Landlords`);
  console.log(`   - 2 Tenants`);
  console.log(`   - 1 Food Vendor`);
  console.log(`   - 3 Properties`);
  console.log(`   - 2 Meal Plans`);
  console.log(`   - 2 Reviews`);
  console.log(`\n🔑 Test credentials:`);
  console.log(`   Email: Any of the above emails`);
  console.log(`   Password: password123`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
