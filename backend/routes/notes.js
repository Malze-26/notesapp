const express = require('express');
const Note = require('../models/Note');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title and content.'
      });
    }

    const note = new Note({
      title,
      content,
      userId: req.user.userId
    });

    await note.save();

    res.status(201).json({
      success: true,
      message: 'Note created successfully.',
      data: note
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating note.',
      error: error.message
    });
  }
});

router.get('/', async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.user.userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Notes retrieved successfully.',
      data: notes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving notes.',
      error: error.message
    });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    const note = await Note.findOne({ _id: id, userId: req.user.userId });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found or you do not have permission to update it.'
      });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;

    await note.save();

    res.status(200).json({
      success: true,
      message: 'Note updated successfully.',
      data: note
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating note.',
      error: error.message
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const note = await Note.findOneAndDelete({ _id: id, userId: req.user.userId });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found or you do not have permission to delete it.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully.',
      data: note
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting note.',
      error: error.message
    });
  }
});

module.exports = router;
