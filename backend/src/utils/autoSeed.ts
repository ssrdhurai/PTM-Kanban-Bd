import * as path from 'path';
import * as fs from 'fs';
import * as XLSX from 'xlsx';
import bcrypt from 'bcryptjs';
import { prisma } from '../db';
import { parseInstitutionsWorkbook } from './excelParser';

/**
 * Ensures default users and the 61 master institutions are seeded on first boot
 * (especially useful on hosting platforms without shell access).
 */
export async function ensureSeeded() {
  const userCount = await prisma.user.count();
  if (userCount === 0) {
    console.log('No users found — seeding default 10T NCC accounts...');
    const [adminHash, staffHash, trgHash] = await Promise.all([
      bcrypt.hash('Admin@10T', 10),
      bcrypt.hash('Staff@10T', 10),
      bcrypt.hash('Trg@10T', 10),
    ]);

    await prisma.user.createMany({
      data: [
        {
          username: 'co10tbnncc',
          displayName: 'Battalion Admin (CO / Adm Offr)',
          role: 'ADMIN',
          passwordHash: adminHash,
          isActive: true,
        },
        {
          username: 'staff10t',
          displayName: 'Battalion PI / Clerk Staff',
          role: 'USER',
          passwordHash: staffHash,
          isActive: true,
        },
        {
          username: 'trg10t',
          displayName: 'Training Clerk (10T)',
          role: 'USER',
          passwordHash: trgHash,
          isActive: true,
        },
      ],
      skipDuplicates: true,
    });
    console.log('Seeded default users: co10tbnncc, staff10t, trg10t');
  }

  const instCount = await prisma.institution.count();
  if (instCount === 0) {
    const excelPath = path.resolve(__dirname, '../../seed-data/Inst Data.xlsx');
    if (fs.existsSync(excelPath)) {
      console.log('No institutions found — seeding from Inst Data.xlsx...');
      const workbook = XLSX.readFile(excelPath);
      const parsed = parseInstitutionsWorkbook(workbook);

      await prisma.institution.createMany({
        data: parsed.institutions.map((inst) => ({
          instName: inst.instName,
          instType: inst.instType,
          anoCtName: inst.anoCtName,
          isActive: true,
        })),
        skipDuplicates: true,
      });
      console.log(
        `Auto-seeded ${parsed.institutions.length} institutions (${parsed.schoolsCount} Schools, ${parsed.collegesCount} Colleges).`
      );
    } else {
      console.warn(`Seed Excel not found at ${excelPath}`);
    }
  }
}
