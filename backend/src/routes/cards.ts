import { Router } from 'express';
import { prisma } from '../db';

const router = Router();
const VALID_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;

function parseDueDate(raw?: string | null): Date | null | undefined {
  if (raw === undefined) return undefined;
  if (raw === null || raw === '') return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) {
    throw new Error('Invalid dueDate format.');
  }
  return d;
}

router.patch('/:id', async (req, res, next) => {
  try {
    const { title, anoCtName, notes, columnId, position, dueDate, priority } = req.body as {
      title?: string;
      anoCtName?: string | null;
      notes?: string | null;
      columnId?: string;
      position?: number;
      dueDate?: string | null;
      priority?: string;
    };

    const data: Record<string, unknown> = {};
    if (title !== undefined) {
      const trimmed = title.trim();
      if (!trimmed) {
        res.status(400).json({ error: 'Card title cannot be empty.' });
        return;
      }
      data.title = trimmed;
    }
    if (anoCtName !== undefined) {
      data.anoCtName = anoCtName?.trim() || null;
    }
    if (notes !== undefined) {
      data.notes = notes?.trim() || null;
    }
    if (columnId !== undefined) {
      data.columnId = columnId;
    }
    if (position !== undefined) {
      data.position = position;
    }
    if (dueDate !== undefined) {
      data.dueDate = parseDueDate(dueDate);
    }
    if (priority !== undefined) {
      if (priority === null || priority === '') {
        data.priority = null;
      } else {
        const upper = priority.toUpperCase();
        if (!VALID_PRIORITIES.includes(upper as (typeof VALID_PRIORITIES)[number])) {
          res.status(400).json({ error: 'Priority must be LOW, MEDIUM, HIGH, or URGENT.' });
          return;
        }
        data.priority = upper;
      }
    }

    const updated = await prisma.card.update({
      where: { id: req.params.id },
      data,
    });

    res.json({
      ...updated,
      dueDate: updated.dueDate ? updated.dueDate.toISOString() : null,
      updatedAt: updated.updatedAt.toISOString(),
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'Invalid dueDate format.') {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});

router.patch('/:id/move', async (req, res, next) => {
  try {
    const { targetColumnId, newPosition } = req.body as {
      targetColumnId?: string;
      newPosition?: number;
    };

    if (!targetColumnId || typeof newPosition !== 'number' || Number.isNaN(newPosition)) {
      res.status(400).json({ error: 'targetColumnId and numeric newPosition are required.' });
      return;
    }

    const updated = await prisma.card.update({
      where: { id: req.params.id },
      data: {
        columnId: targetColumnId,
        position: newPosition,
      },
    });

    res.json({
      ...updated,
      dueDate: updated.dueDate ? updated.dueDate.toISOString() : null,
      updatedAt: updated.updatedAt.toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.card.delete({ where: { id: req.params.id } });
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

export default router;
