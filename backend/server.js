const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 路由
app.use('/api/auth', require('./routes/auth'));
app.use('/api/schedule', require('./routes/schedule'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/agents', require('./routes/agents'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`智学伴侣后端服务已启动: http://localhost:${PORT}`);
});
