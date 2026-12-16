const User = require('../models/User');
const Friends = require('../models/Friends');
const Group = require('../models/Group');
const GroupMember = require('../models/GroupMember');
const History = require('../models/History');

// Helper to log user activity
const logHistory = async (userId, action, description) => {
  await History.create({ userId, action, description });
};

// @desc    Add a friend (links to registered User if phoneNumber exists)
// @route   POST /api/friends
const addFriend = async (req, res) => {
  try {
    const { friendName, phoneNumber } = req.body;
    if (!friendName || !phoneNumber) {
      return res.status(400).json({ message: 'Friend name and phone number are required' });
    }

    const existingFriend = await Friends.findOne({ userId: req.user._id, phoneNumber });
    if (existingFriend) {
      return res.status(400).json({ message: 'Friend already in your list' });
    }

    const registeredUser = await User.findOne({ phoneNumber });

    const friend = await Friends.create({
      userId: req.user._id,
      friendUserId: registeredUser ? registeredUser._id : null,
      friendName,
      phoneNumber,
      isRegistered: Boolean(registeredUser)
    });

    await logHistory(req.user._id, 'FRIEND_ADDED', `Added ${friendName} (${phoneNumber}) as a friend`);

    res.status(201).json({ message: 'Friend added successfully', friend });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's friends
// @route   GET /api/friends
const getFriends = async (req, res) => {
  try {
    const friends = await Friends.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ friends });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove a friend
// @route   DELETE /api/friends/:id
const removeFriend = async (req, res) => {
  try {
    const friend = await Friends.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!friend) return res.status(404).json({ message: 'Friend not found' });

    res.json({ message: 'Friend removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new Group & add creator as active member
// @route   POST /api/groups
const createGroup = async (req, res) => {
  try {
    const { groupName, memberUserIds = [] } = req.body;
    if (!groupName) {
      return res.status(400).json({ message: 'Group name is required' });
    }

    const group = await Group.create({
      groupName,
      userId: req.user._id
    });

    // Add creator
    await GroupMember.create({
      userId: req.user._id,
      groupId: group._id,
      status: 'Active'
    });

    // Add additional registered members if provided
    const uniqueMembers = [...new Set(memberUserIds.map(String))].filter(
      (id) => id !== String(req.user._id)
    );

    for (const memberId of uniqueMembers) {
      await GroupMember.create({
        userId: memberId,
        groupId: group._id,
        status: 'Active'
      });
    }

    await logHistory(req.user._id, 'GROUP_CREATED', `Created group "${groupName}"`);

    res.status(201).json({ message: 'Group created successfully', group });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get groups where user is an active member
// @route   GET /api/groups
const getUserGroups = async (req, res) => {
  try {
    const memberships = await GroupMember.find({
      userId: req.user._id,
      status: 'Active'
    }).populate('groupId');

    const groups = memberships
      .filter((m) => m.groupId)
      .map((m) => m.groupId);

    res.json({ groups });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Edit group name
// @route   PUT /api/groups/:id
const updateGroupName = async (req, res) => {
  try {
    const { groupName } = req.body;
    const group = await Group.findByIdAndUpdate(
      req.params.id,
      { groupName },
      { new: true, runValidators: true }
    );

    if (!group) return res.status(404).json({ message: 'Group not found' });

    await logHistory(req.user._id, 'GROUP_UPDATED', `Renamed group to "${groupName}"`);
    res.json({ message: 'Group updated', group });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add member to group
// @route   POST /api/groups/:id/members
const addGroupMember = async (req, res) => {
  try {
    const { memberUserId, friendId = null } = req.body;
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const existing = await GroupMember.findOne({ groupId: group._id, userId: memberUserId });
    if (existing) {
      existing.status = 'Active';
      if (friendId) existing.friendId = friendId;
      await existing.save();
      return res.json({ message: 'Member reactivated in group', member: existing });
    }

    const member = await GroupMember.create({
      groupId: group._id,
      userId: memberUserId,
      friendId,
      status: 'Active'
    });

    res.status(201).json({ message: 'Member added to group', member });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove member from group (soft status update)
// @route   DELETE /api/groups/:id/members/:userId
const removeGroupMember = async (req, res) => {
  try {
    const member = await GroupMember.findOneAndUpdate(
      { groupId: req.params.id, userId: req.params.userId },
      { status: 'Removed' },
      { new: true }
    );

    if (!member) return res.status(404).json({ message: 'Member not found in group' });
    res.json({ message: 'Member removed from group', member });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addFriend,
  getFriends,
  removeFriend,
  createGroup,
  getUserGroups,
  updateGroupName,
  addGroupMember,
  removeGroupMember
};