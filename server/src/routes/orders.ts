import { Router, Request, Response, NextFunction } from 'express';
import { getPool } from '../config/db';

const router = Router();

// GET /api/orders
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT o.OrderId, o.CustomerId, o.OrderDate, o.TotalAmount, o.Status,
             c.FirstName, c.LastName, c.Email
      FROM Orders o
      LEFT JOIN Customers c ON o.CustomerId = c.CustomerId
      ORDER BY o.OrderDate DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderId = parseInt(req.params.id as string, 10);
    if (isNaN(orderId) || orderId < 1) {
      res.status(400).json({ error: 'Invalid order ID' });
      return;
    }
    const pool = await getPool();

    const orderResult = await pool
      .request()
      .input('id', orderId)
      .query(`
        SELECT o.OrderId, o.CustomerId, o.OrderDate, o.TotalAmount, o.Status,
               c.FirstName, c.LastName, c.Email
        FROM Orders o
        LEFT JOIN Customers c ON o.CustomerId = c.CustomerId
        WHERE o.OrderId = @id
      `);

    if (orderResult.recordset.length === 0) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    const itemsResult = await pool
      .request()
      .input('orderId', orderId)
      .query(`
        SELECT oi.OrderItemId, oi.ProductId, oi.Quantity, oi.UnitPrice,
               p.Name AS ProductName
        FROM OrderItems oi
        LEFT JOIN Products p ON oi.ProductId = p.ProductId
        WHERE oi.OrderId = @orderId
      `);

    res.json({
      ...orderResult.recordset[0],
      items: itemsResult.recordset,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { CustomerId, Items } = req.body;
    // Items: Array<{ ProductId: number; Quantity: number; UnitPrice: number }>

    // Input validation
    if (!Number.isInteger(CustomerId) || CustomerId < 1) {
      res.status(400).json({ error: 'CustomerId must be a positive integer' });
      return;
    }
    if (!Items || !Array.isArray(Items) || Items.length === 0 || Items.length > 100) {
      res.status(400).json({ error: 'Order must contain between 1 and 100 items' });
      return;
    }
    for (const item of Items) {
      if (!Number.isInteger(item.ProductId) || item.ProductId < 1) {
        res.status(400).json({ error: 'Each item must have a valid ProductId' });
        return;
      }
      if (!Number.isInteger(item.Quantity) || item.Quantity < 1 || item.Quantity > 10000) {
        res.status(400).json({ error: 'Each item Quantity must be between 1 and 10000' });
        return;
      }
      if (typeof item.UnitPrice !== 'number' || item.UnitPrice < 0 || item.UnitPrice > 999999.99) {
        res.status(400).json({ error: 'Each item UnitPrice must be a valid price' });
        return;
      }
    }

    const pool = await getPool();
    const transaction = pool.transaction();
    await transaction.begin();

    try {
      const totalAmount = Items.reduce(
        (sum: number, item: { Quantity: number; UnitPrice: number }) =>
          sum + item.Quantity * item.UnitPrice,
        0
      );

      const orderResult = await transaction
        .request()
        .input('CustomerId', CustomerId)
        .input('TotalAmount', totalAmount)
        .query(`
          INSERT INTO Orders (CustomerId, OrderDate, TotalAmount, Status)
          OUTPUT INSERTED.OrderId, INSERTED.OrderDate, INSERTED.TotalAmount, INSERTED.Status
          VALUES (@CustomerId, GETUTCDATE(), @TotalAmount, 'Pending')
        `);

      const orderId = orderResult.recordset[0].OrderId;

      for (const item of Items) {
        await transaction
          .request()
          .input('OrderId', orderId)
          .input('ProductId', item.ProductId)
          .input('Quantity', item.Quantity)
          .input('UnitPrice', item.UnitPrice)
          .query(`
            INSERT INTO OrderItems (OrderId, ProductId, Quantity, UnitPrice)
            VALUES (@OrderId, @ProductId, @Quantity, @UnitPrice)
          `);
      }

      await transaction.commit();
      res.status(201).json({
        OrderId: orderId,
        TotalAmount: totalAmount,
        Status: 'Pending',
        ItemCount: Items.length,
      });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    next(err);
  }
});

export default router;
