import { Router, Request, Response, NextFunction } from 'express';
import { getPool } from '../config/db';

const router = Router();

// GET /api/products
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT p.ProductId, p.Name, p.Description, p.Price, p.ImageUrl,
             p.StockQuantity, p.CategoryId, c.Name AS CategoryName
      FROM Products p
      LEFT JOIN Categories c ON p.CategoryId = c.CategoryId
      ORDER BY p.Name
    `);
    res.json(result.recordset);
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', parseInt(req.params.id as string, 10))
      .query(`
        SELECT p.ProductId, p.Name, p.Description, p.Price, p.ImageUrl,
               p.StockQuantity, p.CategoryId, c.Name AS CategoryName
        FROM Products p
        LEFT JOIN Categories c ON p.CategoryId = c.CategoryId
        WHERE p.ProductId = @id
      `);

    if (result.recordset.length === 0) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    res.json(result.recordset[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/products
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { Name, Description, Price, ImageUrl, CategoryId, StockQuantity } = req.body;
    const pool = await getPool();
    const result = await pool
      .request()
      .input('Name', Name)
      .input('Description', Description)
      .input('Price', Price)
      .input('ImageUrl', ImageUrl)
      .input('CategoryId', CategoryId)
      .input('StockQuantity', StockQuantity)
      .query(`
        INSERT INTO Products (Name, Description, Price, ImageUrl, CategoryId, StockQuantity)
        OUTPUT INSERTED.*
        VALUES (@Name, @Description, @Price, @ImageUrl, @CategoryId, @StockQuantity)
      `);
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    next(err);
  }
});

export default router;
