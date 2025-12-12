const express = require('express');
const Room = require('../models/Room');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Create room (protected)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const room = new Room({
      hostId: req.user.id,
      users: [req.user.id],
    });

    await room.save();
    await room.populate('users', 'username displayName avatar');

    res.status(201).json(room);
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Join room (protected)
router.post('/:code/join', authMiddleware, async (req, res) => {
  try {
    const { code } = req.params;
    
    const room = await Room.findOne({ code }).populate('users', 'username displayName avatar');
    
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Check if user is already in room
    if (room.users.some(user => user._id.toString() === req.user.id)) {
      return res.json(room);
    }

    // Add user to room
    room.users.push(req.user.id);
    await room.save();
    await room.populate('users', 'username displayName avatar');

    res.json(room);
  } catch (error) {
    console.error('Join room error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Leave room (protected)
router.post('/:roomId/leave', authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;
    
    const room = await Room.findById(roomId);
    
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Remove user from room
    room.users = room.users.filter(userId => userId.toString() !== req.user.id);
    
    // If room is empty, delete it
    if (room.users.length === 0) {
      await Room.findByIdAndDelete(roomId);
      return res.json({ message: 'Room deleted' });
    }

    // If host left, assign new host
    if (room.hostId.toString() === req.user.id && room.users.length > 0) {
      room.hostId = room.users[0];
    }

    await room.save();
    await room.populate('users', 'username displayName avatar');

    res.json(room);
  } catch (error) {
    console.error('Leave room error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get room info (protected)
router.get('/:roomId', authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;
    
    const room = await Room.findById(roomId).populate('users', 'username displayName avatar');
    
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Check if user is in room
    if (!room.users.some(user => user._id.toString() === req.user.id)) {
      return res.status(403).json({ error: 'Not authorized to view this room' });
    }

    res.json(room);
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update room (host only) (protected)
router.put('/:roomId', authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;
    const { currentTrack, isPlaying, playbackPosition } = req.body;
    
    const room = await Room.findById(roomId);
    
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Check if user is host
    if (room.hostId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Only host can update room' });
    }

    if (currentTrack !== undefined) room.currentTrack = currentTrack;
    if (isPlaying !== undefined) room.isPlaying = isPlaying;
    if (playbackPosition !== undefined) room.playbackPosition = playbackPosition;

    await room.save();
    await room.populate('users', 'username displayName avatar');

    res.json(room);
  } catch (error) {
    console.error('Update room error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;