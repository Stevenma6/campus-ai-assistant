// 知识整理Agent：负责解析课件、提取重点、生成思维导图结构
class KnowledgeAgent {
  constructor(db) {
    this.db = db;
    this.name = "知识整理Agent";
  }

  async analyzeMaterial(filename, courseName) {
    // 模拟分析过程
    const summaries = {
      "数据结构": "本文档涵盖线性表、栈、队列、树、图等核心数据结构，重点掌握时间复杂度分析与算法实现。",
      "操作系统": "涵盖进程管理、内存管理、文件系统、I/O系统四大核心模块，重点关注并发与同步机制。",
      "计算机网络": "围绕OSI七层模型展开，重点掌握TCP/IP协议栈、路由算法、网络安全基础。",
      "数据库原理": "涵盖关系模型、SQL语言、事务管理、索引与优化，重点理解ACID特性。",
      "人工智能导论": "介绍搜索算法、知识表示、机器学习基础、深度学习入门，重点掌握神经网络结构。"
    };

    const keyPointsMap = {
      "数据结构": ["时间复杂度O(n)分析", "二叉树遍历（前/中/后序）", "图的DFS与BFS", "哈希表冲突解决", "排序算法稳定性对比"],
      "操作系统": ["进程与线程区别", "死锁四个必要条件", "页面置换算法LRU", "虚拟内存机制", "磁盘调度算法"],
      "计算机网络": ["TCP三次握手/四次挥手", "IP地址分类与子网划分", "HTTP与HTTPS区别", "DNS解析流程", "滑动窗口机制"],
      "数据库原理": ["范式理论（1NF-3NF）", "SQL连接查询类型", "事务隔离级别", "B+树索引原理", "乐观锁vs悲观锁"],
      "人工智能导论": ["启发式搜索A*算法", "监督/无监督/强化学习", "CNN卷积核作用", "梯度下降原理", "注意力机制思想"]
    };

    const summary = summaries[courseName] || `《${courseName}》课件已解析，涵盖该课程核心知识点与典型案例。`;
    const keyPoints = keyPointsMap[courseName] || ["核心概念一", "核心概念二", "核心概念三", "核心概念四", "核心概念五"];

    return {
      summary,
      keyPoints,
      mindMap: this.generateMindMap(courseName, keyPoints),
      agent: this.name
    };
  }

  generateMindMap(courseName, keyPoints) {
    return {
      root: courseName,
      branches: keyPoints.map((kp, idx) => ({
        title: `主题${idx + 1}`,
        content: kp,
        children: [
          { title: "定义", content: `${kp}的基本概念与定义` },
          { title: "应用", content: `${kp}在实际问题中的应用场景` },
          { title: "注意点", content: `学习${kp}时的常见误区` }
        ]
      }))
    };
  }
}

module.exports = KnowledgeAgent;
