const { query } = require('../config/database');

// Get potential matches for a user
const getPotentialMatches = async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await query(`
      SELECT 
        p.user_id, p.first_name, p.age, p.gender, p.bio, p.city
      FROM profiles p
      WHERE p.user_id != $1
        AND p.is_visible = true
        AND p.user_id NOT IN (
          SELECT swiped_id FROM swipes WHERE swiper_id = $1
        )
      ORDER BY RANDOM()
      LIMIT 10
    `, [userId]);

    res.json({
      message: 'Potential matches retrieved',
      matches: result.rows
    });

  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Swipe on a user (left = pass, right = like)
const swipeUser = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { targetUserId, direction } = req.body;

    if (!targetUserId || !direction) {
      return res.status(400).json({ message: 'Target user ID and direction required' });
    }

    if (!['left', 'right'].includes(direction)) {
      return res.status(400).json({ message: 'Direction must be left or right' });
    }

    // Check if already swiped
    const existingSwipe = await query(
      'SELECT id FROM swipes WHERE swiper_id = $1 AND swiped_id = $2',
      [userId, targetUserId]
    );

    if (existingSwipe.rows.length > 0) {
      return res.status(400).json({ message: 'Already swiped on this user' });
    }

    // Record the swipe
    await query(
      'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES ($1, $2, $3)',
      [userId, targetUserId, direction]
    );

    let isMatch = false;
    let matchId = null;

    // If it's a right swipe, check for mutual match
    if (direction === 'right') {
      const mutualSwipe = await query(
        'SELECT id FROM swipes WHERE swiper_id = $1 AND swiped_id = $2 AND direction = $3',
        [targetUserId, userId, 'right']
      );

      if (mutualSwipe.rows.length > 0) {
        // It's a match! Create match record with proper UUID ordering
        const user1 = userId < targetUserId ? userId : targetUserId;
        const user2 = userId < targetUserId ? targetUserId : userId;
        
        const matchResult = await query(`
          INSERT INTO matches (user1_id, user2_id) 
          VALUES ($1, $2) 
          RETURNING id
        `, [user1, user2]);
        
        isMatch = true;
        matchId = matchResult.rows[0].id;
      }
    }

    res.json({
      message: `Swiped ${direction} successfully`,
      isMatch,
      matchId
    });

  } catch (error) {
    console.error('Swipe error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getPotentialMatches,
  swipeUser
};
