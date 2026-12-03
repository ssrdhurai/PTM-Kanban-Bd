import { PrismaClient } from '@prisma/client';
import * as XLSX from 'xlsx';
import * as path from 'path';
import bcrypt from 'bcryptjs';
import { parseInstitutionsWorkbook } from '../src/utils/excelParser';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding 10T NCC PadhiOrugallu Task Manager database...');

  const adminPasswordHash = await bcrypt.hash('Admin@10T', 10);
  const staffPasswordHash = await bcrypt.hash('Staff@10T', 10);
  const trgPasswordHash = await bcrypt.hash('Trg@10T', 10);

  // 1. Seed default Admin and Standard Staff Users with bcrypt password hashes
  const adminUser = await prisma.user.upsert({
    where: { username: 'co10tbnncc' },
    update: {
      displayName: 'Battalion Admin (CO / Adm Offr)',
      role: 'ADMIN',
      passwordHash: adminPasswordHash,
      isActive: true,
    },
    create: {
      username: 'co10tbnncc',
      displayName: 'Battalion Admin (CO / Adm Offr)',
      role: 'ADMIN',
      passwordHash: adminPasswordHash,
      isActive: true,
    },
  });

  const staffUser = await prisma.user.upsert({
    where: { username: 'staff10t' },
    update: {
      displayName: 'Battalion PI / Clerk Staff',
      role: 'USER',
      passwordHash: staffPasswordHash,
      isActive: true,
    },
    create: {
      username: 'staff10t',
      displayName: 'Battalion PI / Clerk Staff',
      role: 'USER',
      passwordHash: staffPasswordHash,
      isActive: true,
    },
  });

  const trgUser = await prisma.user.upsert({
    where: { username: 'trg10t' },
    update: {
      displayName: 'Training Clerk (10T)',
      role: 'USER',
      passwordHash: trgPasswordHash,
      isActive: true,
    },
    create: {
      username: 'trg10t',
      displayName: 'Training Clerk (10T)',
      role: 'USER',
      passwordHash: trgPasswordHash,
      isActive: true,
    },
  });

  console.log(
    `Users ready: ${adminUser.username} (ADMIN), ${staffUser.username} (USER), ${trgUser.username} (USER)`
  );

  // 2. Parse Inst Data.xlsx and upsert all institutions (preserving existing records)
  const excelPath = path.resolve(__dirname, '../seed-data/Inst Data.xlsx');
  const workbook = XLSX.readFile(excelPath);
  const parsed = parseInstitutionsWorkbook(workbook);

  for (const inst of parsed.institutions) {
    await prisma.institution.upsert({
      where: { instName: inst.instName },
      update: {
        instType: inst.instType,
        anoCtName: inst.anoCtName,
        isActive: true,
      },
      create: {
        instName: inst.instName,
        instType: inst.instType,
        anoCtName: inst.anoCtName,
        isActive: true,
      },
    });
  }

  console.log(
    `Institutions seeded: ${parsed.institutions.length} total (${parsed.schoolsCount} Schools, ${parsed.collegesCount} Colleges, ${parsed.skippedCount} skipped)`
  );

  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      action: 'SEED_DATABASE',
      entity: 'System',
      details: `Seeded 3 users and ${parsed.schoolsCount} Schools / ${parsed.collegesCount} Colleges`,
    },
  });
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
