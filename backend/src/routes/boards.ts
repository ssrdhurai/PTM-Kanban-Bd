import { Router } from 'express';
import { prisma } from '../db';
import { requireAdmin } from '../middleware/auth';

const router = Router();

type PopulateMode = 'BLANK' | 'SCHOOLS' | 'COLLEGES' | 'ALL';

async function getInstitutionsForMode(mode: Exclude<PopulateMode, 'BLANK'>) {
  const whereClause =
    mode === 'ALL'
      ? { isActive: true }
      : { isActive: true, instType: mode === 'SCHOOLS' ? 'SCHOOL' : 'COLLEGE' };

  return prisma.institution.findMany({
    where: whereClause,
    orderBy: [{ instType: 'asc' }, { instName: 'asc' }],
  });
}

router.get('/', async (req, res, next) => {
  try {
    const showArchived = req.query.archived === 'true';
    const boards = await prisma.board.findMany({
      where: { isArchived: showArchived },
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: { id: true, username: true, displayName: true, role: true },
        },
        columns: {
          orderBy: { position: 'asc' },
          include: {
            _count: { select: { cards: true } },
          },
        },
      },
    });

    const formatted = boards.map((b) => {
      const totalCards = b.columns.reduce((sum, col) => sum + col._count.cards, 0);
      const doneColumn = b.columns.find((c) => c.title.toLowerCase() === 'done');
      const doneCards = doneColumn ? doneColumn._count.cards : 0;
      const inProgressColumn = b.columns.find((c) => c.title.toLowerCase() === 'in progress');
      const inProgressCards = inProgressColumn ? inProgressColumn._count.cards : 0;

      return {
        id: b.id,
        title: b.title,
        description: b.description,
        isArchived: b.isArchived,
        createdAt: b.createdAt.toISOString(),
        updatedAt: b.updatedAt.toISOString(),
        createdBy: b.createdBy,
        totalCards,
        doneCards,
        inProgressCards,
        columns: b.columns.map((c) => ({
          id: c.id,
          title: c.title,
          position: c.position,
          isDefaultTodo: c.isDefaultTodo,
          cardCount: c._count.cards,
        })),
      };
    });

    res.json(formatted);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, description, populateMode = 'BLANK' } = req.body as {
      title?: string;
      description?: string;
      populateMode?: PopulateMode;
    };

    const trimmedTitle = title?.trim();
    if (!trimmedTitle) {
      res.status(400).json({ error: 'Board title is required.' });
      return;
    }

    if (!['BLANK', 'SCHOOLS', 'COLLEGES', 'ALL'].includes(populateMode)) {
      res.status(400).json({ error: 'Invalid populateMode.' });
      return;
    }

    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const institutions =
      populateMode === 'BLANK' ? [] : await getInstitutionsForMode(populateMode);

    const createdBoard = await prisma.$transaction(async (tx) => {
      const board = await tx.board.create({
        data: {
          title: trimmedTitle,
          description: description?.trim() || null,
          createdById: req.user!.id,
        },
      });

      const todoCol = await tx.column.create({
        data: { boardId: board.id, title: 'To Be Done', position: 1000, isDefaultTodo: true },
      });
      await tx.column.create({
        data: { boardId: board.id, title: 'In Progress', position: 2000, isDefaultTodo: false },
      });
      await tx.column.create({
        data: { boardId: board.id, title: 'Done', position: 3000, isDefaultTodo: false },
      });

      if (institutions.length > 0) {
        await tx.card.createMany({
          data: institutions.map((inst, idx) => ({
            boardId: board.id,
            columnId: todoCol.id,
            institutionId: inst.id,
            title: inst.instName,
            instType: inst.instType,
            anoCtName: inst.anoCtName,
            position: (idx + 1) * 1000,
          })),
        });
      }

      await tx.auditLog.create({
        data: {
          userId: req.user!.id,
          action: 'CREATE_BOARD',
          entity: 'Board',
          entityId: board.id,
          details: `Created board "${trimmedTitle}" (${populateMode}, ${institutions.length} cards)`,
        },
      });

      return board;
    });

    res.status(201).json({
      id: createdBoard.id,
      title: createdBoard.title,
      addedCount: institutions.length,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const board = await prisma.board.findUnique({
      where: { id: req.params.id },
      include: {
        createdBy: {
          select: { id: true, username: true, displayName: true, role: true },
        },
        columns: { orderBy: { position: 'asc' } },
        cards: { orderBy: { position: 'asc' } },
      },
    });

    if (!board) {
      res.status(404).json({ error: 'Board not found.' });
      return;
    }

    res.json({
      id: board.id,
      title: board.title,
      description: board.description,
      isArchived: board.isArchived,
      createdAt: board.createdAt.toISOString(),
      updatedAt: board.updatedAt.toISOString(),
      createdBy: board.createdBy,
      columns: board.columns.map((c) => ({
        id: c.id,
        title: c.title,
        position: c.position,
        isDefaultTodo: c.isDefaultTodo,
      })),
      cards: board.cards.map((card) => ({
        id: card.id,
        columnId: card.columnId,
        institutionId: card.institutionId,
        title: card.title,
        instType: card.instType,
        anoCtName: card.anoCtName,
        notes: card.notes,
        dueDate: card.dueDate ? card.dueDate.toISOString() : null,
        priority: card.priority,
        position: card.position,
        updatedAt: card.updatedAt.toISOString(),
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const { title, description, isArchived } = req.body as {
      title?: string;
      description?: string | null;
      isArchived?: boolean;
    };

    if (isArchived !== undefined && req.user?.role !== 'ADMIN') {
      res.status(403).json({ error: 'Forbidden: Only Admins can archive or restore boards.' });
      return;
    }

    const data: Record<string, unknown> = {};
    if (title !== undefined) {
      const trimmed = title.trim();
      if (!trimmed) {
        res.status(400).json({ error: 'Board title cannot be empty.' });
        return;
      }
      data.title = trimmed;
    }
    if (description !== undefined) {
      data.description = description?.trim() || null;
    }
    if (isArchived !== undefined) {
      data.isArchived = isArchived;
    }

    const updated = await prisma.board.update({
      where: { id: req.params.id },
      data,
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const boardId = String(req.params.id);
    const board = await prisma.board.findUnique({ where: { id: boardId } });
    if (!board) {
      res.status(404).json({ error: 'Board not found.' });
      return;
    }

    await prisma.board.delete({ where: { id: boardId } });
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'DELETE_BOARD',
        entity: 'Board',
        entityId: board.id,
        details: `Deleted board "${board.title}"`,
      },
    });

    res.json({ deleted: true, id: board.id });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/populate', async (req, res, next) => {
  try {
    const { populateMode, targetColumnId } = req.body as {
      populateMode?: Exclude<PopulateMode, 'BLANK'>;
      targetColumnId?: string;
    };

    if (!populateMode || !['SCHOOLS', 'COLLEGES', 'ALL'].includes(populateMode)) {
      res.status(400).json({ error: 'populateMode must be SCHOOLS, COLLEGES, or ALL.' });
      return;
    }

    const board = await prisma.board.findUnique({
      where: { id: req.params.id },
      include: {
        columns: { orderBy: { position: 'asc' } },
        cards: { select: { institutionId: true, columnId: true, position: true } },
      },
    });

    if (!board) {
      res.status(404).json({ error: 'Board not found.' });
      return;
    }

    const targetCol =
      (targetColumnId ? board.columns.find((c) => c.id === targetColumnId) : undefined) ||
      board.columns.find((c) => c.isDefaultTodo) ||
      board.columns[0];

    if (!targetCol) {
      res.status(400).json({ error: 'Board has no columns to populate into.' });
      return;
    }

    const existingInstIds = new Set(
      board.cards.map((c) => c.institutionId).filter((id): id is string => Boolean(id))
    );

    const institutions = await getInstitutionsForMode(populateMode);
    const toInsert = institutions.filter((inst) => !existingInstIds.has(inst.id));
    const skippedDuplicatesCount = institutions.length - toInsert.length;

    const maxPosInCol = board.cards
      .filter((c) => c.columnId === targetCol.id)
      .reduce((max, c) => Math.max(max, c.position), 0);

    if (toInsert.length > 0) {
      await prisma.card.createMany({
        data: toInsert.map((inst, idx) => ({
          boardId: board.id,
          columnId: targetCol.id,
          institutionId: inst.id,
          title: inst.instName,
          instType: inst.instType,
          anoCtName: inst.anoCtName,
          position: maxPosInCol + (idx + 1) * 1000,
        })),
      });
    }

    res.json({
      addedCount: toInsert.length,
      skippedDuplicatesCount,
      targetColumnTitle: targetCol.title,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/columns', async (req, res, next) => {
  try {
    const { title } = req.body as { title?: string };
    const trimmed = title?.trim();
    if (!trimmed) {
      res.status(400).json({ error: 'Column title is required.' });
      return;
    }

    const board = await prisma.board.findUnique({
      where: { id: req.params.id },
      include: { columns: { orderBy: { position: 'desc' }, take: 1 } },
    });

    if (!board) {
      res.status(404).json({ error: 'Board not found.' });
      return;
    }

    const maxPos = board.columns[0]?.position ?? 0;
    const column = await prisma.column.create({
      data: {
        boardId: board.id,
        title: trimmed,
        position: maxPos + 1000,
        isDefaultTodo: false,
      },
    });

    res.status(201).json(column);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/cards', async (req, res, next) => {
  try {
    const { columnId, title, anoCtName, notes, dueDate, priority = null } = req.body as {
      columnId?: string;
      title?: string;
      anoCtName?: string;
      notes?: string;
      dueDate?: string | null;
      priority?: string | null;
    };

    const trimmedTitle = title?.trim();
    if (!trimmedTitle) {
      res.status(400).json({ error: 'Card title is required.' });
      return;
    }

    let resolvedPriority: string | null = null;
    if (priority) {
      const upperPriority = priority.toUpperCase();
      if (!['LOW', 'MEDIUM', 'HIGH', 'URGENT'].includes(upperPriority)) {
        res.status(400).json({ error: 'Priority must be LOW, MEDIUM, HIGH, or URGENT.' });
        return;
      }
      resolvedPriority = upperPriority;
    }

    let parsedDueDate: Date | null = null;
    if (dueDate) {
      parsedDueDate = new Date(dueDate);
      if (Number.isNaN(parsedDueDate.getTime())) {
        res.status(400).json({ error: 'Invalid dueDate format.' });
        return;
      }
    }

    const board = await prisma.board.findUnique({
      where: { id: req.params.id },
      include: { columns: { orderBy: { position: 'asc' } } },
    });

    if (!board) {
      res.status(404).json({ error: 'Board not found.' });
      return;
    }

    const targetCol =
      (columnId ? board.columns.find((c) => c.id === columnId) : undefined) || board.columns[0];
    if (!targetCol) {
      res.status(400).json({ error: 'Target column not found.' });
      return;
    }

    const lastCard = await prisma.card.findFirst({
      where: { columnId: targetCol.id },
      orderBy: { position: 'desc' },
    });

    const card = await prisma.card.create({
      data: {
        boardId: board.id,
        columnId: targetCol.id,
        title: trimmedTitle,
        instType: 'CUSTOM',
        anoCtName: anoCtName?.trim() || null,
        notes: notes?.trim() || null,
        dueDate: parsedDueDate,
        priority: resolvedPriority,
        position: (lastCard?.position ?? 0) + 1000,
      },
    });

    res.status(201).json({
      ...card,
      dueDate: card.dueDate ? card.dueDate.toISOString() : null,
      updatedAt: card.updatedAt.toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
