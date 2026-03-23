import { Router, Request, Response, NextFunction } from 'express';
import { getPool } from '../config/db';

const router = Router();

// GET /api/categories
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT CategoryId, Name, Description
      FROM Categories
      ORDER BY Name
    `);
    res.json(result.recordset);
  } catch (err) {
    next(err);
  }
});

export default router;
