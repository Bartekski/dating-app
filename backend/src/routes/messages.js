const express = require('express');
const { sendMessage, getMessages } = require('../controllers/messageController');
const auth = require('../middleware/auth');

const router = express.Router();

// POST /api/messages - Send a message
router.post('/', auth, sendMessage);

// GET /api/messages/:matchId - Get messages for a match
router.get('/:matchId', auth, getMessages);

module.exports = router;
