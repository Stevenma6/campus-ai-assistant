// 规划Agent：根据薄弱项和考试时间生成个性化复习计划
class PlannerAgent {
  constructor(db) {
    this.db = db;
    this.name = "规划Agent";
  }

  async generatePlan(studentId, examInfo) {
    // 获取学生的学习材料作为薄弱项分析输入
    const materials = await this.getMaterials(studentId);
    const notifications = await this.getExams(studentId);
    
    // 构建复习计划
    const planItems = [];
    const today = new Date();
    
    // 如果有指定考试
    if (examInfo && examInfo.courseName) {
      const examDate = new Date(examInfo.examDate);
      const daysLeft = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
      
      planItems.push({
        day: 1,
        title: "基础回顾",
        tasks: [`通读《${examInfo.courseName}》教材目录与大纲`, "标记已掌握/未掌握知识点"],
        duration: "2小时"
      });
      
      if (daysLeft > 3) {
        planItems.push({
          day: 2,
          title: "重点突破",
          tasks: [`针对薄弱章节进行专项练习`, "整理错题本"],
          duration: "3小时"
        });
      }
      
      if (daysLeft > 5) {
        planItems.push({
          day: 3,
          title: "真题演练",
          tasks: ["完成2套往年真题", "分析出题规律与高频考点"],
          duration: "3小时"
        });
      }
      
      planItems.push({
        day: Math.max(1, daysLeft - 1),
        title: "考前冲刺",
        tasks: ["回顾思维导图与重点笔记", "过一遍错题本", "调整作息保证睡眠"],
        duration: "2小时"
      });
    } else {
      // 通用复习计划
      planItems.push(
        { day: 1, title: "知识梳理", tasks: ["整理本周课程笔记", "补全课堂遗漏内容"], duration: "1.5小时" },
        { day: 2, title: "习题巩固", tasks: ["完成课后作业", "额外练习3道相似题型"], duration: "2小时" },
        { day: 3, title: "查漏补缺", tasks: ["回顾错题", "针对薄弱点查阅资料"], duration: "1.5小时" }
      );
    }

    return {
      title: examInfo ? `《${examInfo.courseName}》冲刺复习计划` : "本周自主学习计划",
      items: planItems,
      totalDuration: planItems.reduce((sum, i) => sum + parseFloat(i.duration), 0) + "小时",
      agent: this.name
    };
  }

  async getMaterials(studentId) {
    return new Promise((resolve, reject) => {
      this.db.all(
        "SELECT courseName FROM materials WHERE studentId = ?",
        [studentId],
        (err, rows) => {
          if (err) return reject(err);
          resolve(rows.map(r => r.courseName));
        }
      );
    });
  }

  async getExams(studentId) {
    return new Promise((resolve, reject) => {
      this.db.all(
        "SELECT * FROM notifications WHERE studentId = ? AND type = '考试'",
        [studentId],
        (err, rows) => {
          if (err) return reject(err);
          resolve(rows);
        }
      );
    });
  }
}

module.exports = PlannerAgent;
