const { query } = require('../config/database');

// Send a message
const sendMessage = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { matchId, content } = req.body;

    if (!matchId || !content) {
      return res.status(400).json({ message: 'Match ID and content required' });
    }

    // Verify user is part of this match
    const matchCheck = await query(
      'SELECT id FROM matches WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)',
      [matchId, userId]
    );

    if (matchCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Not authorized for this match' });
    }

    // Send the message
    const result = await query(`
      INSERT INTO messages (match_id, sender_id, content) 
      VALUES ($1, $2, $3) 
      RETURNING id, content, created_at
    `, [matchId, userId, content]);

    // Update match last message time
    await query(
      'UPDATE matches SET last_message_at = CURRENT_TIMESTAMP WHERE id = $1',
      [matchId]
    );

    res.status(201).json({
      message: 'Message sent successfully',
      messageData: result.rows[0]
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get messages for a match
const getMessages = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { matchId } = req.params;

    // Verify user is part of this match
    const matchCheck = await query(
      'SELECT id FROM matches WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)',
      [matchId, userId]
    );

    if (matchCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Not authorized for this match' });
    }

    // Get messages
    const result = await query(`
      SELECT 
        m.id, m.content, m.created_at, m.is_read,
        p.first_name as sender_name,
        CASE WHEN m.sender_id = $2 THEN true ELSE false END as is_mine
      FROM messages m
      JOIN profiles p ON m.sender_id = p.user_id
      WHERE m.match_id = $1
      ORDER BY m.created_at ASC
    `, [matchId, userId]);

    res.json({
      message: 'Messages retrieved successfully',
      messages: result.rows
    });

  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  sendMessage,
  getMessages
};
