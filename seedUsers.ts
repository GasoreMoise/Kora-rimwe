import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Define the users you want to add
const usersToSeed = [
  {
    phoneNumber: '0791590428',
    rawPin: '5678',
    role: 'USER',
  }
];

async function main() {
  console.log('Starting to seed users...');

  for (const u of usersToSeed) {
    // 1. Hash the PIN using bcrypt
    const saltRounds = 10;
    const hashedPin = await bcrypt.hash(u.rawPin, saltRounds);

    // 2. Create the user in the database
    // We use upsert so the script doesn't crash if the phone number already exists
    const user = await prisma.user.upsert({
      where: { phoneNumber: u.phoneNumber },
      update: {}, // Do nothing if the user already exists
      create: {
        phoneNumber: u.phoneNumber,
        pinHash: hashedPin,
        role: u.role,
        // 'id' and 'createdAt' are auto-generated
        // 'otpCode' and 'otpExpiresAt' are omitted (will be null)
      },
    });

    console.log(`Verified user: ${user.phoneNumber} (ID: ${user.id})`);
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error('Error seeding data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });