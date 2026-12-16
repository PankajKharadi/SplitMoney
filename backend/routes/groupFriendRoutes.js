const express = require('express');
const router = express.Router();
const { protectUser } = require('../middleware/authMiddleware');
const {
  addFriend,
  getFriends,
  removeFriend,
  createGroup,
  getUserGroups,
  updateGroupName,
  addGroupMember,
  removeGroupMember
} = require('../controllers/groupFriendController');

router.use(protectUser);

// Friends
router.post('/friends', addFriend);
router.get('/friends', getFriends);
router.delete('/friends/:id', removeFriend);

// Groups
router.post('/groups', createGroup);
router.get('/groups', getUserGroups);
router.put('/groups/:id', updateGroupName);
router.post('/groups/:id/members', addGroupMember);
router.delete('/groups/:id/members/:userId', removeGroupMember);

module.exports = router;