const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/:studentId', (req, res) => {
  db.all(
    "SELECT * FROM schedules WHERE studentId = ? ORDER BY dayOfWeek, startTime",
    [req.params.studentId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

module.exports = router;
