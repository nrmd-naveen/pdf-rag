import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

export const registerUser = async (req, res) => {
  const { email, password } = req.body;
  console.log('Attempting to register user:', email);
  const userExists = await User.findOne({ email });

  if (userExists) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    email,
    password: hashedPassword,
  });
  console.log('User created successfully:', user.email);
  if (user) {
    res.status(201).json({
      _id: user._id,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(400).json({ message: 'Invalid user data' });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  console.log('Login attempt for user:', email);
  const user = await User.findOne({ email });

  if (user && (await bcrypt.compare(password, user.password))) {
    res.json({ _id: user._id, email: user.email, role: user.role, token: generateToken(user._id) });
  } else {
    res.status(401).json({ message: 'Invalid email or password' });
  }
};

export const loginAdmin = async (req, res) => {
  const { email, password } = req.body;
console.log('Admin login attempt:', process.env.ADMIN_EMAIL);
  // Check against hardcoded admin credentials
  if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
    const adminPayload = { id: 'admin_user_id', role: 'admin' };
    res.json({ _id: 'admin_user_id', email: email, role: 'admin', token: generateToken(adminPayload) });
  } else {
    res.status(401).json({ message: 'Invalid admin credentials' });
  }
};