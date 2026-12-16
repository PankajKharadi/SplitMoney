const mongoose = require('mongoose');

const friendsSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    friendUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    friendName: { type: String, required: true, trim: true },
    phoneNumber: { type: String, required: true, trim: true },
    isRegistered: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Friends', friendsSchema);