import { PrismaClient, UserRole, UserStatus, ProductStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@orderingapp.com' },
    update: {},
    create: {
      email: 'admin@orderingapp.com',
      password: adminPassword,
      firstName: 'System',
      lastName: 'Admin',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      emailVerifiedAt: new Date(),
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create categories
  const categories = [
    { name: 'Electronics', slug: 'electronics', description: 'Electronic devices and accessories' },
    { name: 'Food & Beverages', slug: 'food-beverages', description: 'Food items and drinks' },
    { name: 'Clothing', slug: 'clothing', description: 'Apparel and fashion items' },
    { name: 'Home & Living', slug: 'home-living', description: 'Home decor and furniture' },
    { name: 'Health & Beauty', slug: 'health-beauty', description: 'Health and beauty products' },
    { name: 'Office Supplies', slug: 'office-supplies', description: 'Office and stationery items' },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }
  console.log('✅ Categories created');

  // Create sample supplier
  const supplierPassword = await bcrypt.hash('supplier123', 10);
  const supplierUser = await prisma.user.upsert({
    where: { email: 'supplier@example.com' },
    update: {},
    create: {
      email: 'supplier@example.com',
      password: supplierPassword,
      firstName: 'John',
      lastName: 'Supplier',
      phone: '+639123456789',
      role: UserRole.SUPPLIER,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      emailVerifiedAt: new Date(),
    },
  });

  const supplier = await prisma.supplier.upsert({
    where: { userId: supplierUser.id },
    update: {},
    create: {
      userId: supplierUser.id,
      businessName: 'ABC Wholesale Trading',
      description: 'Your trusted wholesale partner for quality products',
      isVerified: true,
      verifiedAt: new Date(),
    },
  });

  await prisma.supplierAddress.upsert({
    where: { id: 'supplier-address-1' },
    update: {},
    create: {
      id: 'supplier-address-1',
      supplierId: supplier.id,
      label: 'Warehouse',
      street: '123 Warehouse District',
      city: 'Manila',
      state: 'Metro Manila',
      postalCode: '1000',
      country: 'Philippines',
      isDefault: true,
    },
  });
  console.log('✅ Sample supplier created:', supplierUser.email);

  // Create sample shop
  const shopPassword = await bcrypt.hash('shop123', 10);
  const shopUser = await prisma.user.upsert({
    where: { email: 'shop@example.com' },
    update: {},
    create: {
      email: 'shop@example.com',
      password: shopPassword,
      firstName: 'Maria',
      lastName: 'Shop Owner',
      phone: '+639987654321',
      role: UserRole.SHOP_OWNER,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      emailVerifiedAt: new Date(),
    },
  });

  const shop = await prisma.shop.upsert({
    where: { userId: shopUser.id },
    update: {},
    create: {
      userId: shopUser.id,
      shopName: 'Maria\'s Sari-Sari Store',
      description: 'Neighborhood convenience store',
      isVerified: true,
      verifiedAt: new Date(),
    },
  });

  await prisma.shopAddress.upsert({
    where: { id: 'shop-address-1' },
    update: {},
    create: {
      id: 'shop-address-1',
      shopId: shop.id,
      label: 'Store Location',
      street: '456 Main Street',
      city: 'Quezon City',
      state: 'Metro Manila',
      postalCode: '1100',
      country: 'Philippines',
      isDefault: true,
    },
  });
  console.log('✅ Sample shop created:', shopUser.email);

  // Create sample products
  const electronicsCategory = await prisma.category.findUnique({
    where: { slug: 'electronics' },
  });

  if (electronicsCategory) {
    const products = [
      {
        name: 'USB Cable Type-C',
        slug: 'usb-cable-type-c',
        description: 'High-quality USB Type-C charging cable, 1 meter',
        price: 150,
        compareAtPrice: 200,
        quantity: 500,
        minOrderQty: 10,
        unit: 'piece',
      },
      {
        name: 'Phone Screen Protector',
        slug: 'phone-screen-protector',
        description: 'Tempered glass screen protector for smartphones',
        price: 50,
        compareAtPrice: 80,
        quantity: 1000,
        minOrderQty: 20,
        unit: 'piece',
      },
      {
        name: 'Wireless Earbuds',
        slug: 'wireless-earbuds',
        description: 'Bluetooth 5.0 wireless earbuds with charging case',
        price: 450,
        compareAtPrice: 600,
        quantity: 200,
        minOrderQty: 5,
        unit: 'piece',
      },
    ];

    for (const product of products) {
      await prisma.product.upsert({
        where: {
          supplierId_slug: {
            supplierId: supplier.id,
            slug: product.slug,
          },
        },
        update: {},
        create: {
          ...product,
          supplierId: supplier.id,
          categoryId: electronicsCategory.id,
          status: ProductStatus.ACTIVE,
        },
      });
    }
    console.log('✅ Sample products created');
  }

  console.log('🎉 Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

