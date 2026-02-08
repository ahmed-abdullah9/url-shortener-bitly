const db = require('../config/database');

class UserModel {
  static async create(userData) {
    const query = `
      INSERT INTO users (username, email, password_hash, first_name, last_name, role)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await db.execute(query, [
      userData.username,
      userData.email,
      userData.password_hash,
      userData.first_name || null,
      userData.last_name || null,
      userData.role || 'user'
    ]);
    
    return this.findById(result.insertId);
  }
  
  static async findById(id) {
    const query = 'SELECT * FROM users WHERE id = ?';
    const [rows] = await db.execute(query, [id]);
    return rows[0] || null;
  }
  
  static async findByUsername(username) {
    const query = 'SELECT * FROM users WHERE username = ?';
    const [rows] = await db.execute(query, [username]);
    return rows[0] || null;
  }
  
  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = ?';
    const [rows] = await db.execute(query, [email]);
    return rows[0] || null;
  }
  
  static async getAll(limit = 50, offset = 0) {
    const query = `
      SELECT id, username, email, first_name, last_name, role, is_active, created_at
      FROM users 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `;
    
    const [rows] = await db.execute(query, [limit, offset]);
    return rows;
  }
  
  static async getTotalCount() {
    const query = 'SELECT COUNT(*) as count FROM users';
    const [rows] = await db.execute(query);
    return rows[0].count;
  }
  
  static async toggleActive(id) {
    const query = 'UPDATE users SET is_active = !is_active WHERE id = ?';
    const [result] = await db.execute(query, [id]);
    return result.affectedRows > 0;
  }
  
  static async delete(id) {
    const query = 'DELETE FROM users WHERE id = ?';
    const [result] = await db.execute(query, [id]);
    return result.affectedRows > 0;
  }
}

module.exports = UserModel;