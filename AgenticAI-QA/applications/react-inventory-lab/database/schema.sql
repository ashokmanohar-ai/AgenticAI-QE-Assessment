CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  stock INTEGER NOT NULL CHECK(stock >= 0),
  price_pence INTEGER NOT NULL CHECK(price_pence >= 0)
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id TEXT NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK(quantity > 0),
  total_pence INTEGER NOT NULL CHECK(total_pence >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
