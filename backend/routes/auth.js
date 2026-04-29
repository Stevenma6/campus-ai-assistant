const express = require('express');
const router = express.Router();
const db = require('../database');

router.post('/login', (req, res) => {
  const { studentId, password } = req.body;
  db.get(
    "SELECT * FROM users WHERE studentId = ? AND password = ?",
    [studentId, password],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.status(401).json({ error: "学号或密码错误" });
      res.json({
        success: true,
        user: {
          id: row.id,
          studentId: row.studentId,
          name: row.name,
          major: row.major
        }
      });
    }
  );
});

module.exports = router;
