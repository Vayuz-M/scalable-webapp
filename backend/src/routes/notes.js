const express = require('express');
const mongoose = require('mongoose');
const { check, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Note = require('../models/Note');
const router = express.Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const noteFields = [
  check('content','Content must be text').optional().isString(),
  check('tags','Tags must be a list of text').optional().isArray(),
  check('tags.*','Tags must be a list of text').isString()
];

// A malformed id can't match any note
router.param('id', (req, res, next, id) => (
  mongoose.isValidObjectId(id) ? next() : res.status(404).json({ msg: 'Note not found' })
));

// Create note
router.post('/', auth, [
  check('title','Title is required').isString().trim().notEmpty(),
  ...noteFields
], async (req,res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const newNote = new Note({
      user: req.user.id,
      title: req.body.title,
      content: req.body.content || '',
      tags: req.body.tags || []
    });
    const note = await newNote.save();
    res.json(note);
  } catch(err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get all notes for user (with search & filter)
router.get('/', auth, async (req,res) => {
  try {
    const { q, tag } = req.query;
    let filter = { user: req.user.id };
    if (q) {
      const pattern = new RegExp(escapeRegex(String(q)), 'i');
      filter.$or = [{ title: pattern }, { content: pattern }];
    }
    if (tag) filter.tags = String(tag);
    const notes = await Note.find(filter).sort({ createdAt: -1 });
    res.json(notes);
  } catch(err){
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get single note
router.get('/:id', auth, async (req,res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note || note.user.toString() !== req.user.id) return res.status(404).json({ msg: 'Note not found' });
    res.json(note);
  } catch(err){
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Update note
router.put('/:id', auth, [
  check('title','Title is required').optional().isString().trim().notEmpty(),
  ...noteFields
], async (req,res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const note = await Note.findById(req.params.id);
    if (!note || note.user.toString() !== req.user.id) return res.status(404).json({ msg: 'Note not found' });

    const { title, content, tags } = req.body;
    note.title = title ?? note.title;
    note.content = content ?? note.content;
    note.tags = tags ?? note.tags;
    note.updatedAt = Date.now();
    await note.save();
    res.json(note);
  } catch(err){
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Delete note
router.delete('/:id', auth, async (req,res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note || note.user.toString() !== req.user.id) return res.status(404).json({ msg: 'Note not found' });
    await note.deleteOne();
    res.json({ msg: 'Note removed' });
  } catch(err){
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
