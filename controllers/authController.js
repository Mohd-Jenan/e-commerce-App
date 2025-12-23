const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const walletPoints = parseFloat(process.env.WALLET_POINTS_FOR_NEW_USER) || 100;

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      wallet_points: walletPoints
    });
    res.status(201).json({success: true,message: 'User registered successfully',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          wallet_points: user.wallet_points
        },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({success: false,message: 'Server error during registration',error: error.message});
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({success: false,message: 'Invalid credentials'});
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({success: false,message: 'Invalid credentials'});
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );

    res.json({success: true,message: 'Login successful',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          wallet_points: user.wallet_points
        },
        token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({success: false,message: 'Server error during login',error: error.message});
  }
};

module.exports = {register,login};