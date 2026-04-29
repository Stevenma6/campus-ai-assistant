const express = require('express');
const router = express.Router();
const db = require('../database');
const InfoAgent = require('../agents/infoAgent');
const QAAgent = require('../agents/qaAgent');
const PlannerAgent = require('../agents/plannerAgent');

const infoAgent = new InfoAgent(db);
const qaAgent = new QAAgent(db);
const plannerAgent = new PlannerAgent(db);

// 信息聚合Agent - Dashboard数据
router.get('/dashboard/:studentId', async (req, res) => {
  try {
    const result = await infoAgent.getDashboard(req.params.studentId);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 信息聚合Agent - 今日课表
router.get('/today/:studentId', async (req, res) => {
  try {
    const result = await infoAgent.getTodaySchedule(req.params.studentId);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 答疑Agent - 问答
router.post('/qa', async (req, res) => {
  try {
    const { studentId, question, course } = req.body;
    const result = await qaAgent.answer(question, course);
    
    db.run(
      "INSERT INTO qa_history (studentId, question, answer, agentType) VALUES (?,?,?,?)",
      [studentId, question, result.answer, result.agent],
      (err) => {
        if (err) console.error(err);
      }
    );
    
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 答疑历史
router.get('/qa-history/:studentId', (req, res) => {
  db.all(
    "SELECT * FROM qa_history WHERE studentId = ? ORDER BY createdAt DESC LIMIT 20",
    [req.params.studentId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// 规划Agent - 生成复习计划
router.post('/plan', async (req, res) => {
  try {
    const { studentId, examInfo } = req.body;
    const result = await plannerAgent.generatePlan(studentId, examInfo);
    
    db.run(
      "INSERT INTO plans (studentId, title, items) VALUES (?,?,?)",
      [studentId, result.title, JSON.stringify(result.items)],
      function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, ...result });
      }
    );
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 计划历史
router.get('/plans/:studentId', (req, res) => {
  db.all(
    "SELECT * FROM plans WHERE studentId = ? ORDER BY createdAt DESC",
    [req.params.studentId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows.map(r => ({ ...r, items: JSON.parse(r.items || '[]') })));
    }
  );
});

module.exports = router;
