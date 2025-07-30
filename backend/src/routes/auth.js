const express = require('express');
const { register, login } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

router.get('/test', (req, res) => {
  res.json({
    message: 'Auth routes are working!',
    availableEndpoints: [
      'POST /api/auth/register',
      'POST /api/auth/login'
    ]
  });
});

module.exports = router;
