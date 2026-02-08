const db = require('../config/database');

class URLModel {
  static async create(urlData) {
    const query = `
      INSERT INTO urls (user_id, original_url, short_code, custom_code, title, description, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await db.execute(query, [
      urlData.user_id || null,
      urlData.original_url,
      urlData.short_code,
      urlData.custom_code || null,
      urlData.title || null,
      urlData.description || null,
      urlData.expires_at || null
    ]);
    
    return this.findById(result.insertId);
  }
  
  static async findById(id) {
    const query = `
      SELECT u.*, us.username, us.email 
      FROM urls u
      LEFT JOIN users us ON u.user_id = us.id
      WHERE u.id = ?
    `;
    
    const [rows] = await db.execute(query, [id]);
    return rows[0] || null;
  }
  
  static async findByShortCode(shortCode) {
    const query = `
      SELECT u.*, us.username, us.email 
      FROM urls u
      LEFT JOIN users us ON u.user_id = us.id
      WHERE u.short_code = ? AND u.is_active = TRUE
      AND (u.expires_at IS NULL OR u.expires_at > NOW())
    `;
    
    const [rows] = await db.execute(query, [shortCode]);
    return rows[0] || null;
  }
  
  static async updateClicks(id) {
    const query = 'UPDATE urls SET clicks = clicks + 1 WHERE id = ?';
    await db.execute(query, [id]);
  }
  
  static async findByUserId(userId, limit = 50, offset = 0) {
    const query = `
      SELECT * FROM urls 
      WHERE user_id = ? 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `;
    
    const [rows] = await db.execute(query, [userId, limit, offset]);
    return rows;
  }
  
  static async getAll(limit = 50, offset = 0) {
    const query = `
      SELECT u.*, us.username, us.email 
      FROM urls u
      LEFT JOIN users us ON u.user_id = us.id
      ORDER BY u.created_at DESC 
      LIMIT ? OFFSET ?
    `;
    
    const [rows] = await db.execute(query, [limit, offset]);
    return rows;
  }
  
  static async getTotalCount() {
    const query = 'SELECT COUNT(*) as count FROM urls';
    const [rows] = await db.execute(query);
    return rows[0].count;
  }
  
  static async delete(id) {
    const query = 'DELETE FROM urls WHERE id = ?';
    const [result] = await db.execute(query, [id]);
    return result.affectedRows > 0;
  }
  
  static async toggleActive(id) {
    const query = 'UPDATE urls SET is_active = !is_active WHERE id = ?';
    const [result] = await db.execute(query, [id]);
    return result.affectedRows > 0;
  }
  
  static async getTopUrls(limit = 10) {
    const query = `
      SELECT u.*, us.username 
      FROM urls u
      LEFT JOIN users us ON u.user_id = us.id
      ORDER BY u.clicks DESC 
      LIMIT ?
    `;
    
    const [rows] = await db.execute(query, [limit]);
    return rows;
  }
}

module.exports = URLModel;