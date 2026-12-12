const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check route
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'core_api',
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`Core API running on http://localhost:${PORT}`);
});
