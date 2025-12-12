const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    length: 6,
  },
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  users: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  currentTrack: {
    title: String,
    artist: String,
    duration: Number,
    url: String,
    albumArt: String,
  },
  isPlaying: {
    type: Boolean,
    default: false,
  },
  playbackPosition: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
    default: () => new Date(+new Date() + 24*60*60*1000), // 24 hours
    index: { expires: 0 },
  },
});

// Generate unique 6-digit code before saving
roomSchema.pre('save', async function(next) {
  if (this.isNew) {
    let uniqueCode;
    let isUnique = false;
    
    while (!isUnique) {
      uniqueCode = Math.floor(100000 + Math.random() * 900000).toString();
      const existingRoom = await mongoose.model('Room').findOne({ code: uniqueCode });
      if (!existingRoom) {
        isUnique = true;
      }
    }
    
    this.code = uniqueCode;
  }
  next();
});

module.exports = mongoose.model('Room', roomSchema);