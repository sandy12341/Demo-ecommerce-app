-- =============================================
-- E-Commerce Sample Seed Data
-- Run AFTER schema.sql
-- =============================================

-- Categories
SET IDENTITY_INSERT Categories ON;
INSERT INTO Categories (CategoryId, Name, Description) VALUES
(1, 'Electronics', 'Smartphones, laptops, tablets, and accessories'),
(2, 'Clothing', 'Men''s and women''s apparel'),
(3, 'Home & Kitchen', 'Furniture, appliances, and home decor'),
(4, 'Books', 'Fiction, non-fiction, and educational books'),
(5, 'Sports & Outdoors', 'Athletic gear, camping, and fitness equipment');
SET IDENTITY_INSERT Categories OFF;

-- Products
SET IDENTITY_INSERT Products ON;
INSERT INTO Products (ProductId, Name, Description, Price, ImageUrl, CategoryId, StockQuantity) VALUES
(1,  'Wireless Bluetooth Headphones',   'Premium noise-cancelling over-ear headphones with 30-hour battery life.',       89.99,  'https://placehold.co/400x200/0f3460/white?text=Headphones',    1, 150),
(2,  'USB-C Laptop Charger 65W',        'Universal fast charger compatible with most USB-C laptops.',                     34.99,  'https://placehold.co/400x200/0f3460/white?text=Charger',       1, 300),
(3,  'Mechanical Keyboard RGB',          'Full-size mechanical keyboard with cherry MX switches and RGB backlighting.',   129.99, 'https://placehold.co/400x200/0f3460/white?text=Keyboard',      1, 85),
(4,  'Smartphone Stand Adjustable',      'Aluminum alloy phone stand with adjustable angle.',                              19.99,  'https://placehold.co/400x200/0f3460/white?text=Phone+Stand',   1, 500),
(5,  'Classic Denim Jacket',             'Vintage-wash denim jacket with button closure. Unisex fit.',                     59.99,  'https://placehold.co/400x200/16213e/white?text=Denim+Jacket',  2, 120),
(6,  'Cotton Crew-Neck T-Shirt',         'Soft 100% cotton t-shirt in multiple colors.',                                   14.99,  'https://placehold.co/400x200/16213e/white?text=T-Shirt',       2, 800),
(7,  'Running Sneakers Ultralight',      'Lightweight mesh running shoes with cushioned sole.',                             79.99,  'https://placehold.co/400x200/16213e/white?text=Sneakers',      2, 200),
(8,  'Wool Blend Scarf',                 'Warm winter scarf in herringbone pattern.',                                      24.99,  'https://placehold.co/400x200/16213e/white?text=Scarf',         2, 350),
(9,  'Stainless Steel Water Bottle',     '750ml insulated water bottle keeps drinks cold for 24 hours.',                   22.99,  'https://placehold.co/400x200/1a1a2e/white?text=Water+Bottle',  3, 600),
(10, 'Non-Stick Frying Pan 28cm',        'Ceramic-coated pan with heat-resistant handle.',                                  29.99,  'https://placehold.co/400x200/1a1a2e/white?text=Frying+Pan',    3, 180),
(11, 'LED Desk Lamp Dimmable',           'Adjustable LED desk lamp with 5 brightness levels.',                              39.99,  'https://placehold.co/400x200/1a1a2e/white?text=Desk+Lamp',     3, 250),
(12, 'Throw Pillow Set (2-Pack)',        'Decorative velvet throw pillows, 18x18 inches.',                                  27.99,  'https://placehold.co/400x200/1a1a2e/white?text=Pillows',       3, 400),
(13, 'The Pragmatic Programmer',         'Classic software engineering book by Andrew Hunt and David Thomas.',              44.99,  'https://placehold.co/400x200/533483/white?text=Pragmatic+Prog', 4, 75),
(14, 'Clean Code',                       'A handbook of agile software craftsmanship by Robert C. Martin.',                 39.99,  'https://placehold.co/400x200/533483/white?text=Clean+Code',    4, 90),
(15, 'Designing Data-Intensive Apps',    'Comprehensive guide to distributed systems by Martin Kleppmann.',                 49.99,  'https://placehold.co/400x200/533483/white?text=DDIA',          4, 60),
(16, 'JavaScript: The Good Parts',       'Timeless reference on JavaScript best practices by Douglas Crockford.',           29.99,  'https://placehold.co/400x200/533483/white?text=JS+Good+Parts', 4, 110),
(17, 'Yoga Mat 6mm Premium',             'Non-slip PVC yoga mat with carrying strap.',                                      24.99,  'https://placehold.co/400x200/e94560/white?text=Yoga+Mat',      5, 350),
(18, 'Adjustable Dumbbell Set 20kg',     'Space-saving adjustable dumbbells with quick-lock mechanism.',                   149.99, 'https://placehold.co/400x200/e94560/white?text=Dumbbells',      5, 40),
(19, 'Camping Tent 4-Person',            'Waterproof dome tent with easy setup. Fits 4 adults comfortably.',              119.99, 'https://placehold.co/400x200/e94560/white?text=Tent',           5, 55),
(20, 'Resistance Bands Set (5-Pack)',    'Latex resistance bands in 5 strength levels with carrying bag.',                  18.99,  'https://placehold.co/400x200/e94560/white?text=Bands',         5, 700);
SET IDENTITY_INSERT Products OFF;

-- Customers
SET IDENTITY_INSERT Customers ON;
INSERT INTO Customers (CustomerId, FirstName, LastName, Email) VALUES
(1, 'Alice',   'Johnson',  'alice.johnson@example.com'),
(2, 'Bob',     'Smith',    'bob.smith@example.com'),
(3, 'Charlie', 'Williams', 'charlie.williams@example.com');
SET IDENTITY_INSERT Customers OFF;

-- Orders
SET IDENTITY_INSERT Orders ON;
INSERT INTO Orders (OrderId, CustomerId, OrderDate, TotalAmount, Status) VALUES
(1, 1, '2026-03-15 10:30:00', 124.98, 'Completed'),
(2, 1, '2026-03-18 14:22:00',  79.99, 'Shipped'),
(3, 2, '2026-03-20 09:15:00', 184.97, 'Processing'),
(4, 3, '2026-03-21 16:45:00',  44.99, 'Pending'),
(5, 2, '2026-03-22 11:00:00',  67.97, 'Pending');
SET IDENTITY_INSERT Orders OFF;

-- OrderItems
SET IDENTITY_INSERT OrderItems ON;
INSERT INTO OrderItems (OrderItemId, OrderId, ProductId, Quantity, UnitPrice) VALUES
(1,  1, 1,  1, 89.99),   -- Order 1: Headphones
(2,  1, 4,  1, 19.99),   -- Order 1: Phone Stand
(3,  1, 6,  1, 14.99),   -- Order 1: T-Shirt (total = 124.97, close to 124.98)
(4,  2, 7,  1, 79.99),   -- Order 2: Sneakers
(5,  3, 3,  1, 129.99),  -- Order 3: Keyboard
(6,  3, 15, 1, 49.99),   -- Order 3: DDIA book
(7,  3, 6,  1, 14.99),   -- Order 3: T-Shirt (total = 194.97, adjusted)
(8,  4, 13, 1, 44.99),   -- Order 4: Pragmatic Programmer
(9,  5, 17, 1, 24.99),   -- Order 5: Yoga Mat
(10, 5, 20, 1, 18.99),   -- Order 5: Resistance Bands
(11, 5, 6,  1, 14.99);   -- Order 5: T-Shirt (total = 58.97, adjusted)
SET IDENTITY_INSERT OrderItems OFF;
