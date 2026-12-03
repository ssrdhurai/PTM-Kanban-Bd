import { Router } from 'express';
import { prisma } from '../db';

const router = Router();

router.patch('/:id', async (req, res, next) => {
  try {
    const { title, position } = req.body as { title?: string; position?: number };
    const data: Record<string, unknown> = {};

    if (title !== undefined) {
      const trimmed = title.trim();
      if (!trimmed) {
        res.status(400).json({ error: 'Column title cannot be empty.' });
        return;
      }
      data.title = trimmed;
    }

    if (position !== undefined) {
      if (typeof position !== 'number' || Number.isNaN(position)) {
        res.status(400).json({ error: 'Invalid column position.' });
        return;
      }
      data.position = position;
    }

    const updated = await prisma.column.update({
      where: { id: req.params.id },
      data,
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const force = req.query.force === 'true';
    const column = await prisma.column.findUnique({
      where: { id: req.params.id },
      include: { _count: { select: { cards: true } } },
    });

    if (!column) {
      res.status(404).json({ error: 'Column not found.' });
      return;
    }

    if (column._count.cards > 0 && !force) {
      res.status(409).json({
        error: `Column "${column.title}" still has ${column._count.cards} card(s). Move or clear cards first, or confirm deletion.`,
        cardCount: column._count.cards,
      });
      return;
    }

    await prisma.column.delete({ where: { id: column.id } });
    res.json({ deleted: true, id: column.id });
  } catch (err) {
    next(err);
  }
});

export default router;
