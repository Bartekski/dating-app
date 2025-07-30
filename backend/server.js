require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { query } = require('./src/config/database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic route
app.get('/', async (req, res) => {
  try {
    const result = await query('SELECT COUNT(*) as user_count FROM users');
    const userCount = result.rows[0].user_count;
    
    res.json({ 
      message: 'Dating App API is running!',
      timestamp: new Date().toISOString(),
      database: 'Connected ✅',
      total_users: userCount,
      endpoints: [
        'POST /api/auth/register',
        'POST /api/auth/login', 
        'GET /api/swipes/potential',
        'POST /api/swipes',
        'POST /api/messages',
        'GET /api/messages/:matchId'
      ]
    });
  } catch (error) {
    res.json({ 
      message: 'Dating App API is running!',
      timestamp: new Date().toISOString(),
      database: 'Error ❌',
      error: error.message
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

// API Routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/swipes', require('./src/routes/swipes'));
app.use('/api/messages', require('./src/routes/messages'));

// Error handling
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`💕 Dating app with messaging ready!`);
});
