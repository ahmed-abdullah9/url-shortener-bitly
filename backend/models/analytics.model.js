const db = require('../config/database');

class AnalyticsModel {
  static async recordClick(clickData) {
    const query = `
      INSERT INTO clicks (url_id, ip_address, user_agent, referrer, country, city, device_type, browser, os)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await db.execute(query, [
      clickData.url_id,
      clickData.ip_address,
      clickData.user_agent,
      clickData.referrer,
      clickData.country,
      clickData.city,
      clickData.device_type,
      clickData.browser,
      clickData.os
    ]);
    
    return result.insertId;
  }
  
  static async getUrlAnalytics(urlId, days = 30) {
    const query = `
      SELECT 
        DATE(clicked_at) as date,
        COUNT(*) as clicks,
        COUNT(DISTINCT ip_address) as unique_clicks
      FROM clicks 
      WHERE url_id = ? AND clicked_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY DATE(clicked_at)
      ORDER BY date DESC
    `;
    
    const [rows] = await db.execute(query, [urlId, days]);
    return rows;
  }
  
  static async getCountryStats(urlId = null, days = 30) {
    let query = `
      SELECT 
        country,
        COUNT(*) as clicks,
        COUNT(DISTINCT ip_address) as unique_clicks
      FROM clicks 
      WHERE clicked_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
    `;
    
    const params = [days];
    
    if (urlId) {
      query += ' AND url_id = ?';
      params.push(urlId);
    }
    
    query += ' GROUP BY country ORDER BY clicks DESC LIMIT 10';
    
    const [rows] = await db.execute(query, params);
    return rows;
  }
  
  static async getDeviceStats(urlId = null, days = 30) {
    let query = `
      SELECT 
        device_type,
        COUNT(*) as clicks,
        COUNT(DISTINCT ip_address) as unique_clicks
      FROM clicks 
      WHERE clicked_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
    `;
    
    const params = [days];
    
    if (urlId) {
      query += ' AND url_id = ?';
      params.push(urlId);
    }
    
    query += ' GROUP BY device_type ORDER BY clicks DESC';
    
    const [rows] = await db.execute(query, params);
    return rows;
  }
  
  static async getBrowserStats(urlId = null, days = 30) {
    let query = `
      SELECT 
        browser,
        COUNT(*) as clicks,
        COUNT(DISTINCT ip_address) as unique_clicks
      FROM clicks 
      WHERE clicked_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
    `;
    
    const params = [days];
    
    if (urlId) {
      query += ' AND url_id = ?';
      params.push(urlId);
    }
    
    query += ' GROUP BY browser ORDER BY clicks DESC LIMIT 10';
    
    const [rows] = await db.execute(query, params);
    return rows;
  }
  
  static async getDashboardStats() {
    const queries = [
      'SELECT COUNT(*) as total_urls FROM urls',
      'SELECT COUNT(*) as total_clicks FROM clicks',
      'SELECT COUNT(*) as total_users FROM users',
      'SELECT COUNT(*) as clicks_today FROM clicks WHERE DATE(clicked_at) = CURDATE()',
      'SELECT COUNT(*) as urls_today FROM urls WHERE DATE(created_at) = CURDATE()'
    ];
    
    const results = await Promise.all(
      queries.map(query => db.execute(query))
    );
    
    return {
      total_urls: results[0][0][0].total_urls,
      total_clicks: results[1][0][0].total_clicks,
      total_users: results[2][0][0].total_users,
      clicks_today: results[3][0][0].clicks_today,
      urls_today: results[4][0][0].urls_today
    };
  }
  
  static async getRecentActivity(limit = 50) {
    const query = `
      SELECT 
        c.clicked_at,
        c.country,
        c.device_type,
        c.browser,
        u.short_code,
        u.original_url,
        us.username
      FROM clicks c
      JOIN urls u ON c.url_id = u.id
      LEFT JOIN users us ON u.user_id = us.id
      ORDER BY c.clicked_at DESC
      LIMIT ?
    `;
    
    const [rows] = await db.execute(query, [limit]);
    return rows;
  }
}

module.exports = AnalyticsModel;