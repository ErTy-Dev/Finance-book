import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create a test user
  const hashedPassword = await hashPassword('password123');
  
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      name: 'Test User',
      password: hashedPassword,
    },
  });

  console.log('👤 Created test user:', user.email);

  // Create sample categories
  const incomeCategory = await prisma.category.create({
    data: {
      name: 'Зарплата',
      type: 'income',
      userId: user.id,
      color: '#10B981',
      icon: 'briefcase'
    }
  });

  const foodCategory = await prisma.category.create({
    data: {
      name: 'Продукты',
      type: 'expense',
      userId: user.id,
      color: '#F59E0B',
      icon: 'shopping-cart'
    }
  });

  const transportCategory = await prisma.category.create({
    data: {
      name: 'Транспорт',
      type: 'expense',
      userId: user.id,
      color: '#3B82F6',
      icon: 'car'
    }
  });

  console.log('📁 Created sample categories');

  // Create sample accounts
  const cashAccount = await prisma.account.create({
    data: {
      name: 'Наличные',
      type: 'cash',
      balance: 5000,
      currency: 'RUB',
      userId: user.id,
      color: '#10B981',
      icon: 'banknote'
    }
  });

  const cardAccount = await prisma.account.create({
    data: {
      name: 'Банковская карта',
      type: 'card',
      balance: 25000,
      currency: 'RUB',
      userId: user.id,
      color: '#3B82F6',
      icon: 'credit-card'
    }
  });

  console.log('💳 Created sample accounts');

  // Create sample transactions
  await prisma.transaction.createMany({
    data: [
      {
        amount: 50000,
        description: 'Зарплата за январь',
        type: 'income',
        date: new Date('2024-01-15'),
        userId: user.id,
        categoryId: incomeCategory.id,
        accountId: cardAccount.id,
        tags: JSON.stringify(['работа', 'зарплата'])
      },
      {
        amount: -2500,
        description: 'Продукты в супермаркете',
        type: 'expense',
        date: new Date('2024-01-14'),
        userId: user.id,
        categoryId: foodCategory.id,
        accountId: cardAccount.id,
        tags: JSON.stringify(['продукты', 'еда'])
      },
      {
        amount: -1200,
        description: 'Проезд на метро',
        type: 'expense',
        date: new Date('2024-01-13'),
        userId: user.id,
        categoryId: transportCategory.id,
        accountId: cashAccount.id,
        tags: JSON.stringify(['транспорт'])
      }
    ]
  });

  console.log('💰 Created sample transactions');


  // Create sample history entries
  await prisma.history.createMany({
    data: [
      {
        type: 'auth:login',
        title: 'User logged in',
        userId: user.id
      },
      {
        type: 'transaction:create',
        title: 'Created transaction: Зарплата за январь',
        userId: user.id
      },
      {
        type: 'category:create',
        title: 'Created category: Продукты',
        userId: user.id
      }
    ]
  });

  console.log('📝 Created sample history entries');

  console.log('✅ Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
