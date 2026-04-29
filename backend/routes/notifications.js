const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/:studentId', (req, res) => {
  db.all(
    "SELECT * FROM notifications WHERE studentId = ? ORDER BY createdAt DESC",
    [req.params.studentId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

router.post('/:id/read', (req, res) => {
  db.run("UPDATE notifications SET isRead = 1 WHERE id = ?", [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

module.exports = router;
