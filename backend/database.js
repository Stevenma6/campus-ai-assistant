const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'campus.json');

const defaultData = {
  users: [
    { id: 1, studentId: '2023001', name: '张三', password: '123456', major: '计算机科学与技术' }
  ],
  schedules: [
    { id: 1, studentId: '2023001', courseName: '数据结构', teacher: '李老师', classroom: 'A101', dayOfWeek: 1, startTime: '08:00', endTime: '09:40', weekRange: '1-16周' },
    { id: 2, studentId: '2023001', courseName: '操作系统', teacher: '王老师', classroom: 'B205', dayOfWeek: 2, startTime: '10:00', endTime: '11:40', weekRange: '1-16周' },
    { id: 3, studentId: '2023001', courseName: '计算机网络', teacher: '张老师', classroom: 'C302', dayOfWeek: 3, startTime: '14:00', endTime: '15:40', weekRange: '3-16周' },
    { id: 4, studentId: '2023001', courseName: '数据库原理', teacher: '赵老师', classroom: 'A103', dayOfWeek: 4, startTime: '08:00', endTime: '09:40', weekRange: '1-16周' },
    { id: 5, studentId: '2023001', courseName: '人工智能导论', teacher: '刘老师', classroom: 'B201', dayOfWeek: 5, startTime: '10:00', endTime: '11:40', weekRange: '5-16周' }
  ],
  notifications: [
    { id: 1, studentId: '2023001', title: '作业提醒：数据结构第3章课后题', content: '请在本周五前提交至课程平台', type: '作业', createdAt: new Date(Date.now() - 86400000).toISOString(), isRead: 0 },
    { id: 2, studentId: '2023001', title: '考试通知：操作系统期中', content: '时间：下周三 14:00，地点：B205', type: '考试', createdAt: new Date(Date.now() - 172800000).toISOString(), isRead: 0 },
    { id: 3, studentId: '2023001', title: '讲座：AI大模型前沿', content: '本周五晚7点，图书馆报告厅', type: '活动', createdAt: new Date(Date.now() - 259200000).toISOString(), isRead: 1 }
  ],
  materials: [],
  qa_history: [],
  plans: []
};

class JSONDB {
  constructor() {
    this.data = this.load();
    this._counters = {};
    for (const key of Object.keys(this.data)) {
      const maxId = this.data[key].reduce((m, r) => Math.max(m, r.id || 0), 0);
      this._counters[key] = maxId;
    }
  }

  load() {
    if (fs.existsSync(DB_PATH)) {
      return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    }
    return JSON.parse(JSON.stringify(defaultData));
  }

  save() {
    fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2));
  }

  _nextId(table) {
    this._counters[table] = (this._counters[table] || 0) + 1;
    return this._counters[table];
  }

  run(sql, params, callback) {
    const table = this._extractTable(sql);
    if (sql.trim().toLowerCase().startsWith('insert')) {
      const row = {};
      const keys = this._extractColumns(sql);
      keys.forEach((k, i) => row[k] = params[i]);
      row.id = this._nextId(table);
      this.data[table].push(row);
      this.save();
      if (callback) callback(null, { lastID: row.id });
      return { lastID: row.id };
    }
    if (sql.trim().toLowerCase().startsWith('update')) {
      const updates = this._parseUpdate(sql, params);
      this.data[table] = this.data[table].map(r => {
        if (this._matches(r, updates.where)) return { ...r, ...updates.set };
        return r;
      });
      this.save();
      if (callback) callback(null);
      return {};
    }
    if (callback) callback(null);
    return {};
  }

  get(sql, params, callback) {
    const table = this._extractTable(sql);
    const rows = this._query(table, sql, params);
    const row = rows[0] || null;
    if (callback) callback(null, row);
    return row;
  }

  all(sql, params, callback) {
    const table = this._extractTable(sql);
    const rows = this._query(table, sql, params);
    if (callback) callback(null, rows);
    return rows;
  }

  prepare(sql) {
    const table = this._extractTable(sql);
    const keys = this._extractColumns(sql);
    const db = this;
    return {
      run(params) {
        const row = {};
        keys.forEach((k, i) => row[k] = params[i]);
        row.id = db._nextId(table);
        db.data[table].push(row);
        db.save();
      },
      finalize() {}
    };
  }

  _extractTable(sql) {
    const lower = sql.toLowerCase();
    const m = lower.match(/(?:from|into|update)\s+(\w+)/);
    return m ? m[1] : 'unknown';
  }

  _extractColumns(sql) {
    const lower = sql.toLowerCase();
    const m = lower.match(/\(([^)]+)\)\s*values/);
    if (!m) return [];
    return m[1].split(',').map(s => s.trim());
  }

  _parseUpdate(sql, params) {
    // 简单解析 UPDATE table SET x=?, y=? WHERE a=? AND b=?
    const setKeys = [];
    const whereKeys = [];
    const lower = sql.toLowerCase();
    const setMatch = lower.match(/set\s+(.+?)\s+where/);
    const whereMatch = lower.match(/where\s+(.+)/);
    if (setMatch) {
      setMatch[1].split(',').forEach(s => {
        const k = s.split('=')[0].trim();
        setKeys.push(k);
      });
    }
    if (whereMatch) {
      whereMatch[1].split(/and|,/i).forEach(s => {
        const k = s.split('=')[0].trim();
        whereKeys.push(k);
      });
    }
    const setCount = setKeys.length;
    const set = {};
    const where = {};
    setKeys.forEach((k, i) => set[k] = params[i]);
    whereKeys.forEach((k, i) => where[k] = params[setCount + i]);
    return { set, where };
  }

  _query(table, sql, params) {
    const lower = sql.toLowerCase();
    let rows = [...this.data[table]];
    // 简单 WHERE 解析：只能处理 key = ? AND key = ? 形式
    const whereMatch = lower.match(/where\s+(.+?)(?:order|limit|$)/);
    if (whereMatch) {
      const conditions = whereMatch[1].split(/\s+and\s+/);
      let paramIdx = 0;
      conditions.forEach(cond => {
        const cm = cond.match(/(\w+)\s*=\s*\?/);
        if (cm) {
          const key = cm[1];
          const val = params[paramIdx++];
          rows = rows.filter(r => r[key] == val || (key === 'isRead' && r[key] === val));
        }
      });
    }
    // ORDER BY
    const orderMatch = lower.match(/order\s+by\s+(\w+)/);
    if (orderMatch) {
      const col = orderMatch[1];
      const desc = lower.includes('desc');
      rows.sort((a, b) => {
        if (desc) return String(b[col]).localeCompare(String(a[col]));
        return String(a[col]).localeCompare(String(b[col]));
      });
    }
    // LIMIT
    const limitMatch = lower.match(/limit\s+(\d+)/);
    if (limitMatch) {
      rows = rows.slice(0, parseInt(limitMatch[1]));
    }
    return rows;
  }

  _matches(row, where) {
    for (const [k, v] of Object.entries(where)) {
      if (row[k] != v) return false;
    }
    return true;
  }
}

module.exports = new JSONDB();
