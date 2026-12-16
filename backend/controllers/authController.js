const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// @desc    Register new User
// @route   POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const {
      fullName,
      name,
      email,
      phoneNumber,
      mobile,
      password,
      dateOfBirth,
      state,
      education,
      preferredLanguage,
      profileImage
    } = req.body;

    const cleanName = (fullName || name || '').trim();
    const cleanPhone = String(phoneNumber || mobile || '').trim();
    const cleanEmail = email ? String(email).trim().toLowerCase() : '';

    if (!cleanName || !cleanPhone || !password) {
      return res.status(400).json({
        message: 'Full name, phone number and password are required'
      });
    }

    const phoneExists = await User.findOne({ phoneNumber: cleanPhone });
    if (phoneExists) {
      return res.status(400).json({ message: 'Phone number already registered' });
    }

    if (cleanEmail) {
      const emailExists = await User.findOne({ email: cleanEmail });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already registered' });
      }
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userPayload = {
      fullName: cleanName,
      phoneNumber: cleanPhone,
      password: hashedPassword,
      profileImage: profileImage || ''
    };

    if (cleanEmail) userPayload.email = cleanEmail;
    if (dateOfBirth) userPayload.dateOfBirth = dateOfBirth;
    if (state) userPayload.state = state;
    if (education) userPayload.education = education;
    if (preferredLanguage) userPayload.preferredLanguage = preferredLanguage;

    const user = await User.create(userPayload);

    res.status(201).json({
      message: 'Registration successful',
      token: generateToken(user._id, 'user'),
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        profileImage: user.profileImage
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login User (by email or phoneNumber)
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, phoneNumber, password } = req.body;
    const cleanEmail = email ? String(email).trim().toLowerCase() : '';
    const cleanPhone = phoneNumber ? String(phoneNumber).trim() : '';

    if ((!cleanEmail && !cleanPhone) || !password) {
      return res.status(400).json({
        message: 'Email (or phone number) and password are required'
      });
    }

    const queryConditions = [];
    if (cleanEmail) queryConditions.push({ email: cleanEmail });
    if (cleanPhone) queryConditions.push({ phoneNumber: cleanPhone });

    const user = await User.findOne({ $or: queryConditions });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ message: 'Account blocked. Contact Admin.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      message: 'Login successful',
      token: generateToken(user._id, 'user'),
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        profileImage: user.profileImage
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Register Admin (Initial Setup)
// @route   POST /api/auth/admin/register
const registerAdmin = async (req, res) => {
  try {
    const { name, email, password, phoneNumber } = req.body;

    const adminExists = await Admin.findOne({ email });
    if (adminExists) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const admin = await Admin.create({
      name,
      email,
      password: hashedPassword,
      phoneNumber
    });

    res.status(201).json({
      message: 'Admin registered successfully',
      token: generateToken(admin._id, 'admin'),
      admin: { id: admin._id, name: admin.name, email: admin.email }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login Admin
// @route   POST /api/auth/admin/login
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }

    res.json({
      message: 'Admin login successful',
      token: generateToken(admin._id, 'admin'),
      admin: { id: admin._id, name: admin.name, email: admin.email }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, registerAdmin, loginAdmin };