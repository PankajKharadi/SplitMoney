const mongoose = require('mongoose');

const groupMemberSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
    friendId: { type: mongoose.Schema.Types.ObjectId, ref: 'Friends', default: null },
    status: { type: String, enum: ['Active', 'Removed'], default: 'Active' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('GroupMember', groupMemberSchema);