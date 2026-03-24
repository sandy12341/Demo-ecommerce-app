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
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id) || id < 1) {
      res.status(400).json({ error: 'Invalid product ID' });
      return;
    }
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', id)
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

    // Input validation
    if (!Name || typeof Name !== 'string' || Name.trim().length === 0 || Name.length > 200) {
      res.status(400).json({ error: 'Name is required and must be 1-200 characters' });
      return;
    }
    if (Description && (typeof Description !== 'string' || Description.length > 1000)) {
      res.status(400).json({ error: 'Description must be at most 1000 characters' });
      return;
    }
    if (typeof Price !== 'number' || Price < 0 || Price > 999999.99) {
      res.status(400).json({ error: 'Price must be a number between 0 and 999999.99' });
      return;
    }
    if (ImageUrl && (typeof ImageUrl !== 'string' || ImageUrl.length > 500)) {
      res.status(400).json({ error: 'ImageUrl must be at most 500 characters' });
      return;
    }
    if (!Number.isInteger(CategoryId) || CategoryId < 1) {
      res.status(400).json({ error: 'CategoryId must be a positive integer' });
      return;
    }
    if (!Number.isInteger(StockQuantity) || StockQuantity < 0) {
      res.status(400).json({ error: 'StockQuantity must be a non-negative integer' });
      return;
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input('Name', Name.trim())
      .input('Description', Description?.trim() || null)
      .input('Price', Price)
      .input('ImageUrl', ImageUrl?.trim() || null)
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
