import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'parkinghub_jwt_secret_change_in_production_2026', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

export const signup = async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ status: 'error', message: 'Name, email and password are required' });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({ status: 'error', message: 'User with this email already exists' });
  }

  const user = await User.create({
    name,
    email,
    password,
    phone: phone || '',
    vehicles: [
      { plateNumber: 'TN01PH1000', vehicleType: '4W', model: 'Standard Car', nickname: 'Primary Vehicle', isDefault: true }
    ]
  });

  const token = generateToken(user._id);
  res.status(201).json({
    status: 'success',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      vehicles: user.vehicles,
      favorites: user.favorites
    }
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ status: 'error', message: 'Email and password are required' });
  }

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ status: 'error', message: 'Invalid email or password' });
  }

  const token = generateToken(user._id);
  res.json({
    status: 'success',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      vehicles: user.vehicles,
      favorites: user.favorites
    }
  });
};

export const getMe = async (req, res) => {
  res.json({
    status: 'success',
    user: req.user
  });
};

export const updateProfile = async (req, res) => {
  const { name, phone } = req.body;
  if (name) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  await req.user.save();
  res.json({ status: 'success', user: req.user });
};

export const addVehicle = async (req, res) => {
  const { plateNumber, vehicleType, model, nickname } = req.body;
  if (!plateNumber) {
    return res.status(400).json({ status: 'error', message: 'Plate number is required' });
  }
  const isDefault = req.user.vehicles.length === 0;
  req.user.vehicles.push({
    plateNumber: plateNumber.toUpperCase(),
    vehicleType: vehicleType || '4W',
    model: model || 'Car',
    nickname: nickname || 'My Vehicle',
    isDefault
  });
  await req.user.save();
  res.json({ status: 'success', vehicles: req.user.vehicles });
};

export const deleteVehicle = async (req, res) => {
  const { vehicleId } = req.params;
  req.user.vehicles = req.user.vehicles.filter(v => v._id.toString() !== vehicleId);
  await req.user.save();
  res.json({ status: 'success', vehicles: req.user.vehicles });
};
