import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from './database';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  created_at: string;
}

// Create users table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Insert default admin user
const insertAdmin = db.prepare(`
  INSERT OR IGNORE INTO users (name, email, password, role)
  VALUES (?, ?, ?, ?)
`);

const adminPassword = bcrypt.hashSync('admin123', 10);
insertAdmin.run('Admin User', 'admin@swargbhojan.com', adminPassword, 'admin');

export const authUtils = {
  hashPassword: (password: string): string => {
    return bcrypt.hashSync(password, 10);
  },

  comparePassword: (password: string, hashedPassword: string): boolean => {
    return bcrypt.compareSync(password, hashedPassword);
  },

  generateToken: (user: Omit<User, 'password'>): string => {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
  },

  verifyToken: (token: string): any => {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      return null;
    }
  }
};

export const userQueries = {
  createUser: (name: string, email: string, password: string, role: 'user' | 'admin' = 'user') => {
    const hashedPassword = authUtils.hashPassword(password);
    const stmt = db.prepare(`
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `);
    const result = stmt.run(name, email, hashedPassword, role);
    return result.lastInsertRowid;
  },

  findUserByEmail: (email: string): User | null => {
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email) as User | null;
  },

  findUserById: (id: number): User | null => {
    const stmt = db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?');
    return stmt.get(id) as User | null;
  },

  getAllUsers: () => {
    const stmt = db.prepare('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
    return stmt.all() as User[];
  },

  updateUser: (id: number, updates: Partial<Pick<User, 'name' | 'email' | 'role'>>) => {
    const fields = Object.keys(updates);
    const values = Object.values(updates);

    if (fields.length === 0) return false;

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const stmt = db.prepare(`UPDATE users SET ${setClause} WHERE id = ?`);
    const result = stmt.run(...values, id);
    return result.changes > 0;
  },

  deleteUser: (id: number) => {
    const stmt = db.prepare('DELETE FROM users WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
};