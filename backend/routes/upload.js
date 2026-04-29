const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const db = require('../database');
const KnowledgeAgent = require('../agents/knowledgeAgent');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.post('/', upload.single('file'), async (req, res) => {
  try {
    const { studentId, courseName } = req.body;
    const agent = new KnowledgeAgent(db);
    const result = await agent.analyzeMaterial(req.file.filename, courseName);
    
    db.run(
      "INSERT INTO materials (studentId, filename, originalName, courseName, summary, keyPoints) VALUES (?,?,?,?,?,?)",
      [studentId, req.file.filename, req.file.originalname, courseName, result.summary, JSON.stringify(result.keyPoints)],
      function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({
          id: this.lastID,
          ...result,
          originalName: req.file.originalname
        });
      }
    );
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/:studentId', (req, res) => {
  db.all(
    "SELECT * FROM materials WHERE studentId = ? ORDER BY uploadedAt DESC",
    [req.params.studentId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows.map(r => ({ ...r, keyPoints: JSON.parse(r.keyPoints || '[]') })));
    }
  );
});

module.exports = router;
