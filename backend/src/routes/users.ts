import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../db';
import { requireAdmin } from '../middleware/auth';

const router = Router();

router.use(requireAdmin);

router.get('/', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    res.json(
      users.map((u) => ({
        id: u.id,
        username: u.username,
        displayName: u.displayName,
        fullName: u.displayName,
        role: u.role === 'ADMIN' ? 'ADMIN' : 'USER',
        isActive: u.isActive,
        createdAt: u.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { username, fullName, displayName, password, role = 'USER' } = req.body as {
      username?: string;
      fullName?: string;
      displayName?: string;
      password?: string;
      role?: 'ADMIN' | 'USER';
    };

    const trimmedUsername = username?.trim();
    const resolvedName = (fullName || displayName || '').trim();

    if (!trimmedUsername || !resolvedName || !password) {
      res.status(400).json({ error: 'Username, full name, and password are required.' });
      return;
    }

    if (!['ADMIN', 'USER'].includes(role)) {
      res.status(400).json({ error: 'Role must be ADMIN or USER.' });
      return;
    }

    const existing = await prisma.user.findUnique({ where: { username: trimmedUsername } });
    if (existing) {
      res.status(409).json({ error: `Username "${trimmedUsername}" already exists.` });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        username: trimmedUsername,
        displayName: resolvedName,
        role,
        passwordHash,
        isActive: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'CREATE_USER',
        entity: 'User',
        entityId: created.id,
        details: `Created user "${created.username}" (${created.role})`,
      },
    });

    res.status(201).json({
      id: created.id,
      username: created.username,
      displayName: created.displayName,
      fullName: created.displayName,
      role: created.role,
      isActive: created.isActive,
      createdAt: created.createdAt.toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const userId = String(req.params.id);
    const { fullName, displayName, role, isActive, password } = req.body as {
      fullName?: string;
      displayName?: string;
      role?: 'ADMIN' | 'USER';
      isActive?: boolean;
      password?: string;
    };

    const data: Record<string, unknown> = {};
    const resolvedName = (fullName ?? displayName)?.trim();
    if (resolvedName) data.displayName = resolvedName;
    if (role !== undefined) {
      if (!['ADMIN', 'USER'].includes(role)) {
        res.status(400).json({ error: 'Role must be ADMIN or USER.' });
        return;
      }
      data.role = role;
    }
    if (isActive !== undefined) {
      if (userId === req.user?.id && !isActive) {
        res.status(400).json({ error: 'You cannot deactivate your own active Admin account.' });
        return;
      }
      data.isActive = isActive;
    }
    if (password && password.trim()) {
      data.passwordHash = await bcrypt.hash(password.trim(), 10);
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data,
    });

    res.json({
      id: updated.id,
      username: updated.username,
      displayName: updated.displayName,
      fullName: updated.displayName,
      role: updated.role,
      isActive: updated.isActive,
      createdAt: updated.createdAt.toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const userId = String(req.params.id);
    if (userId === req.user?.id) {
      res.status(400).json({ error: 'You cannot delete your own logged-in Admin account.' });
      return;
    }

    const target = await prisma.user.findUnique({
      where: { id: userId },
      include: { _count: { select: { boards: true } } },
    });
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    if (target._count.boards > 0) {
      // Soft-deactivate if user owns boards so foreign keys remain intact
      await prisma.user.update({
        where: { id: userId },
        data: { isActive: false },
      });
      res.json({ deleted: false, deactivated: true, id: userId });
      return;
    }

    await prisma.user.delete({ where: { id: userId } });
    res.json({ deleted: true, id: userId });
  } catch (err) {
    next(err);
  }
});

export default router;
