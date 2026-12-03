import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import * as XLSX from 'xlsx';
import { prisma } from '../db';
import { requireAdmin } from '../middleware/auth';
import { parseInstitutionsWorkbook } from '../utils/excelParser';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

function normalizeTypeInput(raw?: string): 'SCHOOL' | 'COLLEGE' | null {
  if (!raw) return null;
  const val = raw.trim().toLowerCase();
  if (val.includes('college')) return 'COLLEGE';
  if (val.includes('school')) return 'SCHOOL';
  return null;
}

router.get('/', async (_req, res, next) => {
  try {
    const institutions = await prisma.institution.findMany({
      where: { isActive: true },
      orderBy: [{ instType: 'asc' }, { instName: 'asc' }],
    });
    res.json(institutions);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const { instName, anoCtName, anoctoName, instType, type } = req.body as {
      instName?: string;
      anoCtName?: string;
      anoctoName?: string;
      instType?: string;
      type?: string;
    };

    const trimmedName = instName?.trim();
    const resolvedAno = (anoCtName ?? anoctoName ?? '').trim() || 'TBA';
    const resolvedType = normalizeTypeInput(instType ?? type);

    if (!trimmedName || !resolvedType) {
      res.status(400).json({
        error: 'Institution Name and valid Type (School or College) are required.',
      });
      return;
    }

    const existing = await prisma.institution.findUnique({ where: { instName: trimmedName } });
    if (existing && existing.isActive) {
      res.status(409).json({ error: `Institution "${trimmedName}" already exists.` });
      return;
    }

    const inst = existing
      ? await prisma.institution.update({
          where: { id: existing.id },
          data: { instType: resolvedType, anoCtName: resolvedAno, isActive: true },
        })
      : await prisma.institution.create({
          data: {
            instName: trimmedName,
            instType: resolvedType,
            anoCtName: resolvedAno,
            isActive: true,
          },
        });

    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'CREATE_INSTITUTION',
        entity: 'Institution',
        entityId: inst.id,
        details: `Added institution "${inst.instName}" (${inst.instType})`,
      },
    });

    res.status(201).json(inst);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', requireAdmin, async (req, res, next) => {
  try {
    const instId = String(req.params.id);
    const { instName, anoCtName, anoctoName, instType, type } = req.body as {
      instName?: string;
      anoCtName?: string;
      anoctoName?: string;
      instType?: string;
      type?: string;
    };

    const data: Record<string, unknown> = {};
    if (instName !== undefined) {
      const trimmed = instName.trim();
      if (!trimmed) {
        res.status(400).json({ error: 'Institution Name cannot be empty.' });
        return;
      }
      const conflict = await prisma.institution.findFirst({
        where: { instName: trimmed, NOT: { id: instId } },
      });
      if (conflict) {
        res.status(409).json({ error: `Another institution named "${trimmed}" already exists.` });
        return;
      }
      data.instName = trimmed;
    }

    const rawAno = anoCtName ?? anoctoName;
    if (rawAno !== undefined) {
      data.anoCtName = rawAno.trim() || 'TBA';
    }

    const rawType = instType ?? type;
    if (rawType !== undefined) {
      const normalized = normalizeTypeInput(rawType);
      if (!normalized) {
        res.status(400).json({ error: 'Type must be School or College.' });
        return;
      }
      data.instType = normalized;
    }

    const updated = await prisma.institution.update({
      where: { id: instId },
      data,
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'UPDATE_INSTITUTION',
        entity: 'Institution',
        entityId: updated.id,
        details: `Updated institution "${updated.instName}"`,
      },
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const instId = String(req.params.id);
    const inst = await prisma.institution.findUnique({
      where: { id: instId },
      include: { _count: { select: { cards: true } } },
    });

    if (!inst) {
      res.status(404).json({ error: 'Institution not found.' });
      return;
    }

    // Delete institution (linked board cards safely retain their snapshot fields via ON DELETE SET NULL)
    await prisma.institution.delete({ where: { id: instId } });

    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'DELETE_INSTITUTION',
        entity: 'Institution',
        entityId: instId,
        details: `Deleted institution "${inst.instName}" (referenced on ${inst._count.cards} historical card(s))`,
      },
    });

    res.json({ deleted: true, id: instId, linkedCardsPreserved: inst._count.cards });
  } catch (err) {
    next(err);
  }
});

async function handleExcelSync(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Please upload an Excel (.xlsx) file.' });
      return;
    }

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const parsed = parseInstitutionsWorkbook(workbook);

    let createdCount = 0;
    let updatedCount = 0;

    await prisma.$transaction(async (tx) => {
      for (const inst of parsed.institutions) {
        const existing = await tx.institution.findUnique({
          where: { instName: inst.instName },
        });

        if (existing) {
          await tx.institution.update({
            where: { id: existing.id },
            data: {
              instType: inst.instType,
              anoCtName: inst.anoCtName,
              isActive: true,
            },
          });
          updatedCount++;
        } else {
          await tx.institution.create({
            data: {
              instName: inst.instName,
              instType: inst.instType,
              anoCtName: inst.anoCtName,
              isActive: true,
            },
          });
          createdCount++;
        }
      }

      await tx.auditLog.create({
        data: {
          userId: req.user?.id,
          action: 'SYNC_INSTITUTIONS',
          entity: 'Institution',
          details: `Synced ${parsed.institutions.length} records (${createdCount} new, ${updatedCount} updated, ${parsed.schoolsCount} Schools, ${parsed.collegesCount} Colleges)`,
        },
      });
    });

    res.json({
      total: parsed.institutions.length,
      schoolsCount: parsed.schoolsCount,
      collegesCount: parsed.collegesCount,
      createdCount,
      updatedCount,
      skippedCount: parsed.skippedCount,
    });
  } catch (err) {
    if (err instanceof Error && err.message.includes('Missing required columns')) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
}

router.post('/sync', requireAdmin, upload.single('file'), handleExcelSync);
router.post('/upload', requireAdmin, upload.single('file'), handleExcelSync);

export default router;
