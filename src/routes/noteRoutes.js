// src/routes/noteRoutes.js
const express = require('express');
const Note = require('../models/Note');

const router = express.Router();

// GET /notes -> вернуть все заметки
router.get('/notes', async (req, res) => {
  try {
    const notes = await Note.find().sort({ created: -1 });

    if (!notes.length) {
      return res.status(404).json({ message: 'Заметок нет' });
    }

    return res.status(200).json(notes);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// GET /note/:id -> заметка по id
router.get('/note/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const note = await Note.findById(id);

    if (!note) {
      return res.status(404).json({ message: 'Заметка не найдена' });
    }

    return res.status(200).json(note);
  } catch (err) {
    console.error(err);
    // если некорректный ObjectId — тоже 404
    return res.status(404).json({ message: 'Заметка не найдена' });
  }
});

// GET /note/read/:title -> заметка по title
router.get('/note/read/:title', async (req, res) => {
  const { title } = req.params;

  try {
    const note = await Note.findOne({ title });

    if (!note) {
      return res.status(404).json({ message: 'Заметка не найдена' });
    }

    return res.status(200).json(note);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// POST /note/ -> создать заметку
router.post('/note', async (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    // здесь можно отдать 409, т.к. по заданию 201/409
    return res.status(409).json({ message: 'Нужно передать title и content' });
  }

  try {
    const note = new Note({ title, content });
    await note.save();

    return res.status(201).json(note);
  } catch (err) {
    console.error(err);

    if (err.code === 11000) {
      // дубликат title
      return res.status(409).json({ message: 'Заметка с таким title уже существует' });
    }

    return res.status(500).json({ message: 'Server error' });
  }
});

// PUT /note/:id -> изменить заметку
router.put('/note/:id', async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;

  try {
    const note = await Note.findById(id);

    if (!note) {
      return res.status(409).json({ message: 'Заметка не найдена' });
    }

    if (title) note.title = title;
    if (content) note.content = content;

    await note.save();

    // 204 без тела ответа
    return res.status(204).end();
  } catch (err) {
    console.error(err);

    if (err.code === 11000) {
      return res.status(409).json({ message: 'Заметка с таким title уже существует' });
    }

    return res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /note/:id -> удалить заметку
router.delete('/note/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await Note.findByIdAndDelete(id);

    if (!result) {
      // по заданию: 204 или 409
      return res.status(409).json({ message: 'Заметка для удаления не найдена' });
    }

    return res.status(204).end();
  } catch (err) {
    console.error(err);
    return res.status(409).json({ message: 'Ошибка при удалении заметки' });
  }
});

module.exports = router;
