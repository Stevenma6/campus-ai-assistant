// 信息聚合Agent：负责聚合课表、通知等信息
class InfoAgent {
  constructor(db) {
    this.db = db;
    this.name = "信息聚合Agent";
  }

  async getDashboard(studentId) {
    return new Promise((resolve, reject) => {
      this.db.get(
        "SELECT COUNT(*) as unread FROM notifications WHERE studentId = ? AND isRead = 0",
        [studentId],
        (err, unreadRow) => {
          if (err) return reject(err);
          this.db.get(
            "SELECT COUNT(*) as total FROM schedules WHERE studentId = ?",
            [studentId],
            (err, scheduleRow) => {
              if (err) return reject(err);
              this.db.get(
                "SELECT COUNT(*) as materials FROM materials WHERE studentId = ?",
                [studentId],
                (err, materialRow) => {
                  if (err) return reject(err);
                  resolve({
                    unreadNotifications: unreadRow.unread,
                    totalCourses: scheduleRow.total,
                    totalMaterials: materialRow.materials,
                    agent: this.name
                  });
                }
              );
            }
          );
        }
      );
    });
  }

  async getTodaySchedule(studentId) {
    const today = new Date().getDay() || 7;
    return new Promise((resolve, reject) => {
      this.db.all(
        "SELECT * FROM schedules WHERE studentId = ? AND dayOfWeek = ? ORDER BY startTime",
        [studentId, today],
        (err, rows) => {
          if (err) return reject(err);
          resolve({ courses: rows, agent: this.name });
        }
      );
    });
  }
}

module.exports = InfoAgent;
