import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'restaurant.db');
const db = new Database(dbPath);

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category TEXT NOT NULL,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    total REAL NOT NULL,
    customerInfo TEXT NOT NULL,
    paymentMethod TEXT DEFAULT 'cod',
    status TEXT DEFAULT 'confirmed',
    createdAt TEXT NOT NULL,
    estimatedTime TEXT DEFAULT '30-45 minutes'
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    orderId TEXT NOT NULL,
    productId INTEGER NOT NULL,
    productName TEXT NOT NULL,
    productPrice REAL NOT NULL,
    quantity INTEGER NOT NULL,
    image_url TEXT,
    FOREIGN KEY (orderId) REFERENCES orders (id) ON DELETE CASCADE,
    FOREIGN KEY (productId) REFERENCES products (id)
  );
`);

// Insert sample data
const insertProduct = db.prepare(`
  INSERT OR IGNORE INTO products (name, description, price, category, image_url)
  VALUES (?, ?, ?, ?, ?)
`);

const sampleProducts = [
  // Beverages
  { name: 'Masala Chai', description: 'Traditional Indian spiced tea', price: 2.50, category: 'beverages', image_url: '/images/chai.jpg' },
  { name: 'Lassi', description: 'Yogurt-based drink, sweet or salty', price: 3.00, category: 'beverages', image_url: '/images/lassi.jpg' },
  { name: 'Fresh Juice', description: 'Seasonal fruit juice', price: 4.00, category: 'beverages', image_url: '/images/juice.jpg' },

  // Fast Food
  { name: 'Paneer Tikka', description: 'Grilled paneer with spices', price: 8.00, category: 'fast_food', image_url: '/images/paneer-tikka.jpg' },
  { name: 'Chicken Biryani', description: 'Aromatic rice dish with chicken', price: 12.00, category: 'fast_food', image_url: '/images/biryani.jpg' },
  { name: 'Veg Burger', description: 'Vegetarian burger with patty', price: 6.00, category: 'fast_food', image_url: '/images/burger.jpg' },

  // Main Course
  { name: 'Butter Chicken', description: 'Creamy tomato-based curry', price: 15.00, category: 'main_course', image_url: '/images/butter-chicken.jpg' },
  { name: 'Paneer Butter Masala', description: 'Paneer in rich tomato gravy', price: 13.00, category: 'main_course', image_url: '/images/paneer-masala.jpg' },
  { name: 'Dal Makhani', description: 'Slow-cooked black lentils', price: 10.00, category: 'main_course', image_url: '/images/dal-makhani.jpg' },

  // Desserts
  { name: 'Ras Malai', description: 'Soft cheese in sweetened milk', price: 5.00, category: 'desserts', image_url: '/images/ras-malai.jpg' },
  { name: 'Gulab Jamun', description: 'Sweet dumplings in rose syrup', price: 4.00, category: 'desserts', image_url: '/images/gulab-jamun.jpg' },
  { name: 'Ice Cream', description: 'Various flavors available', price: 3.50, category: 'desserts', image_url: '/images/ice-cream.jpg' },
];

sampleProducts.forEach(product => {
  insertProduct.run(product.name, product.description, product.price, product.category, product.image_url);
});

export default db;

// Helper functions
export const getProducts = () => {
  const stmt = db.prepare('SELECT * FROM products ORDER BY category, name');
  return stmt.all();
};

export const getProductsByCategory = (category: string) => {
  const stmt = db.prepare('SELECT * FROM products WHERE category = ? ORDER BY name');
  return stmt.all(category);
};

export const getCategories = () => {
  const stmt = db.prepare('SELECT DISTINCT category FROM products ORDER BY category');
  return stmt.all().map((row: any) => row.category);
};