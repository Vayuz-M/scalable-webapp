const express = require('express');
const { check, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

const createToken = (user) => jwt.sign(
  { user: { id: user.id } },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
);

// POST /api/auth/register
router.post('/register', [
  check('name','Name must be 2+ characters').isString().trim().isLength({ min: 2 }),
  check('email','Please include a valid email').isString().isEmail(),
  check('password','Password must be 6+ chars').isString().isLength({ min: 6 })
], async (req,res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    user = new User({ name, email, password });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();

    res.json({ token: createToken(user) });
  } catch (err) {
    // Two sign-ups at once can both pass the check above
    if (err.code === 11000) return res.status(400).json({ msg: 'User already exists' });
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// POST /api/auth/login
router.post('/login', [
  check('email','Please include a valid email').isString().isEmail(),
  check('password','Password required').isString().notEmpty()
], async (req,res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    res.json({ token: createToken(user) });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// GET /api/auth/me - get current user
router.get('/me', auth, async (req,res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(401).json({ msg: 'User no longer exists' });
    res.json(user);
  } catch(err){
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
