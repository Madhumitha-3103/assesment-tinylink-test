const db = require('../db');

const Url = {
  async create({ code, long_url, title = null }) {
    const sql = `INSERT INTO urls (code, long_url, title) VALUES (?, ?, ?)`;
    const [res] = await db.execute(sql, [code, long_url, title]);
    return res.insertId;
  },

  async findByCode(code) {
    const [rows] = await db.execute(
      `SELECT * FROM urls WHERE code = ? LIMIT 1`,
      [code]
    );
    return rows[0];
  },

  async incrementClicks(id) {
    await db.execute(
      `UPDATE urls SET clicks = clicks + 1, updated_at = NOW() WHERE id = ?`,
      [id]
    );
  },

  async listAll(limit = 100) {
    limit = Number(limit); // ensure numeric
    const sql = `SELECT * FROM urls ORDER BY created_at DESC LIMIT ${limit}`;
    const [rows] = await db.execute(sql);
    return rows;
  },

  async findByLongUrl(long_url) {
    const [rows] = await db.execute(
      `SELECT * FROM urls WHERE long_url = ? LIMIT 1`,
      [long_url]
    );
    return rows[0];
  }
};

module.exports = Url;
