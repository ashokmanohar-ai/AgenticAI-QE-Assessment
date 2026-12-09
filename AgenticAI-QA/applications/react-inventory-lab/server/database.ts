import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
export const dbPath = resolve(process.env.DB_PATH || resolve(root, 'data/inventory.db'));
const sql = (name: string) => readFileSync(resolve(root, 'database', name), 'utf8');
export function openDatabase() {
  mkdirSync(dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
  db.exec(sql('schema.sql'));
  db.exec('BEGIN IMMEDIATE');
  try {
    const count = db.prepare('SELECT COUNT(*) AS n FROM products').get();
    if (count?.n === 0) db.exec(sql('seed.sql'));
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); db.close(); throw e; }
  return db;
}
export function resetDatabase(db: DatabaseSync) {
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec("DELETE FROM orders; DELETE FROM products; DELETE FROM sqlite_sequence WHERE name='orders';");
    db.exec(sql('seed.sql'));
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}
export class BusinessError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}
export function createOrder(db: DatabaseSync, productId: unknown, quantity: unknown) {
  if (typeof productId !== 'string' || !productId.trim()) throw new BusinessError('Choose a product', 400);
  if (typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity <= 0) throw new BusinessError('Quantity must be a positive integer', 400);
  db.exec('BEGIN IMMEDIATE');
  try {
    const product = db.prepare('SELECT id, name, stock, price_pence FROM products WHERE id = ?').get(productId);
    if (!product) throw new BusinessError('Product not found', 404);
    if (Number(product.stock) < quantity) throw new BusinessError('Insufficient inventory', 409);
    const updated = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?').run(quantity, productId, quantity);
    if (updated.changes !== 1) throw new BusinessError('Insufficient inventory', 409);
    const total = Number(product.price_pence) * quantity;
    const result = db.prepare('INSERT INTO orders(product_id, quantity, total_pence) VALUES (?, ?, ?)').run(productId, quantity, total);
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(result.lastInsertRowid);
    db.exec('COMMIT');
    return { ...order, product_name: product.name, remaining_stock: Number(product.stock) - quantity };
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}
