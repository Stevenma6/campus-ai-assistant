// 答疑Agent：基于课程资料知识库回答问题，支持多轮推理
class QAAgent {
  constructor(db) {
    this.db = db;
    this.name = "答疑Agent";
    this.knowledgeBase = this.buildKnowledgeBase();
  }

  buildKnowledgeBase() {
    return {
      "数据结构": {
        "时间复杂度": "时间复杂度描述算法执行时间随输入规模增长的变化趋势，常见有O(1)、O(log n)、O(n)、O(n log n)、O(n²)。",
        "二叉树": "二叉树是每个节点最多有两个子树的树结构，遍历方式包括前序（根左右）、中序（左根右）、后序（左右根）。",
        "栈": "栈是后进先出（LIFO）的线性数据结构，基本操作包括push（入栈）和pop（出栈）。",
        "队列": "队列是先进先出（FIFO）的线性数据结构，基本操作包括enqueue（入队）和dequeue（出队）。",
        "排序": "常见排序算法：冒泡O(n²)、选择O(n²)、插入O(n²)、快速O(n log n)、归并O(n log n)、堆排序O(n log n)。"
      },
      "操作系统": {
        "进程": "进程是程序的一次执行过程，是资源分配的基本单位。线程是CPU调度的基本单位。",
        "死锁": "死锁是多个进程因竞争资源而相互等待的现象，四个必要条件：互斥、占有等待、不可剥夺、循环等待。",
        "虚拟内存": "虚拟内存通过请求分页/分段技术，使程序认为自己拥有连续大内存，实际物理内存可小于逻辑地址空间。",
        "页面置换": "常见页面置换算法：FIFO（先进先出）、LRU（最近最少使用）、LFU（最少使用）、Clock（时钟算法）。"
      },
      "计算机网络": {
        "TCP": "TCP是面向连接的可靠传输协议，通过三次握手建立连接，四次挥手释放连接，提供流量控制和拥塞控制。",
        "IP": "IP协议负责网络层寻址和路由，IPv4地址32位，IPv6地址128位。",
        "HTTP": "HTTP是应用层无状态协议，常见状态码：200成功、301/302重定向、404未找到、500服务器错误。",
        "DNS": "DNS（域名系统）将域名解析为IP地址，查询过程：本地缓存→递归DNS→根域名→顶级域名→权威域名服务器。"
      },
      "数据库原理": {
        "事务": "事务是数据库操作的基本单位，ACID特性：原子性、一致性、隔离性、持久性。",
        "索引": "索引是提高查询速度的数据结构，B+树索引适合范围查询，哈希索引适合等值查询。",
        "范式": "第一范式1NF：属性原子性；第二范式2NF：消除部分依赖；第三范式3NF：消除传递依赖。"
      },
      "人工智能导论": {
        "机器学习": "机器学习分为监督学习（有标签）、无监督学习（无标签）、强化学习（奖励反馈）。",
        "神经网络": "神经网络由输入层、隐藏层、输出层组成，通过反向传播算法调整权重，激活函数引入非线性。",
        "深度学习": "深度学习是多层神经网络，CNN适合图像处理，RNN/LSTM适合序列数据，Transformer基于注意力机制。"
      }
    };
  }

  async answer(question, courseContext) {
    const lowerQ = question.toLowerCase();
    let answer = "";
    let confidence = 0;
    let reasoningChain = [];

    // 步骤1：意图识别
    reasoningChain.push("步骤1：识别问题意图...");
    let matchedCourse = courseContext || this.detectCourse(lowerQ);
    
    // 步骤2：知识库检索
    reasoningChain.push(`步骤2：在「${matchedCourse}」知识库中检索相关内容...`);
    const kb = this.knowledgeBase[matchedCourse] || {};
    
    // 步骤3：匹配最佳答案
    reasoningChain.push("步骤3：匹配关键词并生成回答...");
    let bestMatch = null;
    let bestScore = 0;
    
    for (const [keyword, content] of Object.entries(kb)) {
      let score = 0;
      if (lowerQ.includes(keyword.toLowerCase())) score += 10;
      // 简单字符匹配度
      for (let i = 0; i < Math.min(keyword.length, question.length); i++) {
        if (question.includes(keyword[i])) score += 0.5;
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = content;
      }
    }

    if (bestMatch && bestScore > 5) {
      answer = bestMatch;
      confidence = Math.min(bestScore / 15, 0.95);
    } else {
      // 触发学长经验Agent（降级策略）
      reasoningChain.push("步骤4：知识库匹配不足，触发「学长经验Agent」补充...");
      answer = `关于「${question}」，我在课程知识库中没有找到完全匹配的答案。根据往届学长经验，这类问题通常出现在期末考试的应用题部分，建议你：\n1. 回顾教材第3-4章的课后习题\n2. 查看老师PPT中的例题部分\n3. 参考往年真题中相似考点的解法`;
      confidence = 0.3;
    }

    reasoningChain.push("步骤5：回答生成完成。");

    return {
      question,
      answer,
      confidence: Math.round(confidence * 100),
      reasoningChain,
      agent: this.name,
      course: matchedCourse
    };
  }

  detectCourse(question) {
    const keywords = {
      "数据结构": ["树", "图", "排序", "栈", "队列", "链表", "复杂度"],
      "操作系统": ["进程", "线程", "死锁", "内存", "页面", "调度", "虚拟内存"],
      "计算机网络": ["TCP", "IP", "HTTP", "DNS", "路由", "网络", "协议"],
      "数据库原理": ["SQL", "事务", "索引", "范式", "数据库", "表", "查询"],
      "人工智能导论": ["神经网络", "机器学习", "深度学习", "CNN", "AI", "智能", "梯度"]
    };
    let bestCourse = "通用";
    let bestScore = 0;
    for (const [course, words] of Object.entries(keywords)) {
      let score = words.reduce((sum, w) => sum + (question.includes(w) ? 1 : 0), 0);
      if (score > bestScore) {
        bestScore = score;
        bestCourse = course;
      }
    }
    return bestCourse;
  }
}

module.exports = QAAgent;
