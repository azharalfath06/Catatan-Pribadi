const express = require('express');
const pool = require('../config/database');

const router = express.Router();

function parseFavorite(value) {
  if (value === true || value === 1 || value === '1' || value === 'true') return 1;
  return 0;
}

// GET /api/notes?search=...&favorite=true
router.get('/', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const favorite = req.query.favorite;
    let sql = `SELECT id, title, content, is_favorite, created_at, updated_at
               FROM notes WHERE 1=1`;
    const params = [];

    if (search) {
      sql += ' AND (title LIKE ? OR content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (favorite !== undefined) {
      sql += ' AND is_favorite = ?';
      params.push(parseFavorite(favorite));
    }
    sql += ' ORDER BY updated_at DESC, id DESC';

    const [rows] = await pool.execute(sql, params);
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
});

// GET /api/notes/:id
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, title, content, is_favorite, created_at, updated_at FROM notes WHERE id = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Catatan tidak ditemukan.' });
    res.json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
});

// POST /api/notes
router.post('/', async (req, res, next) => {
  try {
    const title = String(req.body.title || '').trim();
    const content = String(req.body.content || '').trim();
    const isFavorite = parseFavorite(req.body.is_favorite);

    if (!title || !content) {
      return res.status(400).json({ message: 'Judul dan isi catatan wajib diisi.' });
    }
    if (title.length > 180) {
      return res.status(400).json({ message: 'Judul maksimal 180 karakter.' });
    }

    const [result] = await pool.execute(
      'INSERT INTO notes (title, content, is_favorite) VALUES (?, ?, ?)',
      [title, content, isFavorite]
    );
    const [rows] = await pool.execute(
      'SELECT id, title, content, is_favorite, created_at, updated_at FROM notes WHERE id = ?',
      [result.insertId]
    );
    res.status(201).json({ message: 'Catatan berhasil ditambahkan.', data: rows[0] });
  } catch (error) {
    next(error);
  }
});

// PUT /api/notes/:id
router.put('/:id', async (req, res, next) => {
  try {
    const title = String(req.body.title || '').trim();
    const content = String(req.body.content || '').trim();
    const isFavorite = parseFavorite(req.body.is_favorite);

    if (!title || !content) {
      return res.status(400).json({ message: 'Judul dan isi catatan wajib diisi.' });
    }
    if (title.length > 180) {
      return res.status(400).json({ message: 'Judul maksimal 180 karakter.' });
    }

    const [result] = await pool.execute(
      'UPDATE notes SET title = ?, content = ?, is_favorite = ? WHERE id = ?',
      [title, content, isFavorite, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Catatan tidak ditemukan.' });

    const [rows] = await pool.execute(
      'SELECT id, title, content, is_favorite, created_at, updated_at FROM notes WHERE id = ?',
      [req.params.id]
    );
    res.json({ message: 'Catatan berhasil diperbarui.', data: rows[0] });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/notes/:id/favorite
router.patch('/:id/favorite', async (req, res, next) => {
  try {
    const [result] = await pool.execute(
      'UPDATE notes SET is_favorite = ? WHERE id = ?',
      [parseFavorite(req.body.is_favorite), req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Catatan tidak ditemukan.' });
    const [rows] = await pool.execute(
      'SELECT id, title, content, is_favorite, created_at, updated_at FROM notes WHERE id = ?',
      [req.params.id]
    );
    res.json({ message: 'Status favorit diperbarui.', data: rows[0] });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/notes/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM notes WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Catatan tidak ditemukan.' });
    res.json({ message: 'Catatan berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
