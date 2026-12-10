import { PrismaClient, TicketStatus, TicketPriority, Role } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function pick<T>(arr: readonly T[], i: number): T {
  return arr[i % arr.length] as T;
}

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: { email: 'admin@demo.com', name: 'Demo Admin', passwordHash, role: Role.ADMIN },
  });
  const agent = await prisma.user.upsert({
    where: { email: 'agent@demo.com' },
    update: {},
    create: { email: 'agent@demo.com', name: 'Demo Agent', passwordHash, role: Role.AGENT },
  });
  const customer = await prisma.user.upsert({
    where: { email: 'customer@demo.com' },
    update: {},
    create: {
      email: 'customer@demo.com',
      name: 'Demo Customer',
      passwordHash,
      role: Role.CUSTOMER,
    },
  });

  // Seed dobara chalane par 50 se zyada tickets na bane
  await prisma.auditLog.deleteMany();
  await prisma.ticket.deleteMany();

  const titles = [
    'Cannot reset password',
    'Invoice shows wrong amount',
    'App crashes on upload',
    'Unable to login after update',
    'Email notifications not received',
    'Dashboard loads very slowly',
    'Export to CSV fails',
    'Two-factor code not arriving',
    'Wrong plan charged this month',
    'Profile picture will not save',
  ];
  const statuses = [
    TicketStatus.OPEN,
    TicketStatus.IN_PROGRESS,
    TicketStatus.RESOLVED,
    TicketStatus.CLOSED,
  ];
  const priorities = [
    TicketPriority.LOW,
    TicketPriority.MEDIUM,
    TicketPriority.HIGH,
    TicketPriority.URGENT,
  ];

  const tickets = Array.from({ length: 50 }, (_, i) => ({
    title: `${pick(titles, i)} (#${i + 1})`,
    description: 'Customer ne ye problem report ki hai. Kripya jaanch karein.',
    category: pick(['Billing', 'Account', 'Bug', 'General'], i),
    status: pick(statuses, i),
    priority: pick(priorities, i * 3),
    createdById: customer.id,
    assignedToId: i % 2 === 0 ? agent.id : null,
  }));

  await prisma.ticket.createMany({ data: tickets });

  console.log('Seed complete: 3 demo users + 50 tickets created!');
  console.log(`   (admin: ${admin.email})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });