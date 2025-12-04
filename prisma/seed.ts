import { PrismaClient, Role, LeadStatus, ClaimStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@erp.com' },
    update: {},
    create: {
      email: 'admin@erp.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: Role.ADMIN,
    },
  });
  console.log('✅ Created admin user:', admin.email);

  // Create Supervisor
  const supervisorPassword = await bcrypt.hash('supervisor123', 10);
  const supervisor = await prisma.user.upsert({
    where: { email: 'supervisor@erp.com' },
    update: {},
    create: {
      email: 'supervisor@erp.com',
      password: supervisorPassword,
      firstName: 'Supervisor',
      lastName: 'User',
      role: Role.SUPERVISOR,
    },
  });
  console.log('✅ Created supervisor user:', supervisor.email);

  // Create Operators
  const operator1Password = await bcrypt.hash('operator123', 10);
  const operator1 = await prisma.user.upsert({
    where: { email: 'operator1@erp.com' },
    update: {},
    create: {
      email: 'operator1@erp.com',
      password: operator1Password,
      firstName: 'Operator',
      lastName: 'One',
      role: Role.OPERATOR,
    },
  });

  const operator2Password = await bcrypt.hash('operator123', 10);
  const operator2 = await prisma.user.upsert({
    where: { email: 'operator2@erp.com' },
    update: {},
    create: {
      email: 'operator2@erp.com',
      password: operator2Password,
      firstName: 'Operator',
      lastName: 'Two',
      role: Role.OPERATOR,
    },
  });
  console.log('✅ Created operator users');

  // Assign operators to supervisor
  await prisma.supervisorOperator.upsert({
    where: {
      supervisorId_operatorId: {
        supervisorId: supervisor.id,
        operatorId: operator1.id,
      },
    },
    update: {},
    create: {
      supervisorId: supervisor.id,
      operatorId: operator1.id,
    },
  });

  await prisma.supervisorOperator.upsert({
    where: {
      supervisorId_operatorId: {
        supervisorId: supervisor.id,
        operatorId: operator2.id,
      },
    },
    update: {},
    create: {
      supervisorId: supervisor.id,
      operatorId: operator2.id,
    },
  });
  console.log('✅ Assigned operators to supervisor');

  // Create Products
  const product1 = await prisma.product.create({
    data: {
      name: 'Basic Plan',
      description: 'Basic service plan',
      price: 99.99,
      category: 'Service',
    },
  });

  const product2 = await prisma.product.create({
    data: {
      name: 'Premium Plan',
      description: 'Premium service plan',
      price: 199.99,
      category: 'Service',
    },
  });

  const product3 = await prisma.product.create({
    data: {
      name: 'Enterprise Plan',
      description: 'Enterprise service plan',
      price: 499.99,
      category: 'Service',
    },
  });
  console.log('✅ Created products');

  // Create Clients
  const client1Password = await bcrypt.hash('client123', 10);
  const client1User = await prisma.user.create({
    data: {
      email: 'client1@example.com',
      password: client1Password,
      firstName: 'Client',
      lastName: 'One',
      role: Role.CLIENT,
    },
  });

  const client1 = await prisma.client.create({
    data: {
      firstName: 'Client',
      lastName: 'One',
      email: 'client1@example.com',
      phone: '+1234567890',
      company: 'Client Company 1',
      address: '123 Main St',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA',
      createdById: admin.id,
      assignedToId: operator1.id,
    },
  });

  const client2Password = await bcrypt.hash('client123', 10);
  const client2User = await prisma.user.create({
    data: {
      email: 'client2@example.com',
      password: client2Password,
      firstName: 'Client',
      lastName: 'Two',
      role: Role.CLIENT,
    },
  });

  const client2 = await prisma.client.create({
    data: {
      firstName: 'Client',
      lastName: 'Two',
      email: 'client2@example.com',
      phone: '+1234567891',
      company: 'Client Company 2',
      address: '456 Oak Ave',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90001',
      country: 'USA',
      createdById: admin.id,
      assignedToId: operator2.id,
    },
  });
  console.log('✅ Created clients');

  // Assign products to clients
  await prisma.clientProduct.create({
    data: {
      clientId: client1.id,
      productId: product1.id,
      notes: 'Active subscription',
    },
  });

  await prisma.clientProduct.create({
    data: {
      clientId: client1.id,
      productId: product2.id,
      notes: 'Active subscription',
    },
  });

  await prisma.clientProduct.create({
    data: {
      clientId: client2.id,
      productId: product2.id,
      notes: 'Active subscription',
    },
  });
  console.log('✅ Assigned products to clients');

  // Create Leads
  const lead1 = await prisma.lead.create({
    data: {
      firstName: 'Lead',
      lastName: 'One',
      email: 'lead1@example.com',
      phone: '+1234567892',
      company: 'Lead Company 1',
      status: LeadStatus.NEW,
      notes: 'Interested in premium plan',
      createdById: admin.id,
      assignedToId: operator1.id,
      products: {
        connect: [{ id: product2.id }],
      },
    },
  });

  const lead2 = await prisma.lead.create({
    data: {
      firstName: 'Lead',
      lastName: 'Two',
      email: 'lead2@example.com',
      phone: '+1234567893',
      company: 'Lead Company 2',
      status: LeadStatus.CONTACTED,
      notes: 'Follow up needed',
      createdById: admin.id,
      assignedToId: operator2.id,
    },
  });
  console.log('✅ Created leads');

  // Create Claims
  const claim1 = await prisma.claim.create({
    data: {
      title: 'Billing Issue',
      description: 'I was charged twice for my subscription this month.',
      status: ClaimStatus.SUBMITTED,
      clientId: client1.id,
      createdById: client1User.id,
    },
  });

  const claim2 = await prisma.claim.create({
    data: {
      title: 'Feature Request',
      description: 'Would like to request a new feature for the dashboard.',
      status: ClaimStatus.IN_REVIEW,
      clientId: client2.id,
      createdById: client2User.id,
      assignedToId: operator1.id,
    },
  });
  console.log('✅ Created claims');

  // Create Comments
  await prisma.leadComment.create({
    data: {
      leadId: lead1.id,
      userId: operator1.id,
      content: 'Initial contact made. Lead is interested.',
    },
  });

  await prisma.clientComment.create({
    data: {
      clientId: client1.id,
      userId: operator1.id,
      content: 'Client is satisfied with the service.',
    },
  });

  await prisma.claimComment.create({
    data: {
      claimId: claim1.id,
      userId: operator1.id,
      content: 'Looking into the billing issue. Will resolve soon.',
    },
  });
  console.log('✅ Created comments');

  console.log('🎉 Seeding completed!');
  console.log('\n📝 Test Credentials:');
  console.log('Admin: admin@erp.com / admin123');
  console.log('Supervisor: supervisor@erp.com / supervisor123');
  console.log('Operator: operator1@erp.com / operator123');
  console.log('Client: client1@example.com / client123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

