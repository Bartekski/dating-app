const express = require('express');
const { getPotentialMatches, swipeUser } = require('../controllers/swipeController');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/swipes/potential - Get users to swipe on
router.get('/potential', auth, getPotentialMatches);

// POST /api/swipes - Swipe on a user
router.post('/', auth, swipeUser);

module.exports = router;
