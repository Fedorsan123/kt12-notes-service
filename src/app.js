// src/app.js
const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const cors = require('cors');
const noteRoutes = require('./routes/noteRoutes');

const app = express();

// ПОРТ
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/notes_service';

// middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// маршруты
app.use('/', noteRoutes);

// 404 для неизвестных маршрутов
app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

// запуск сервера и подключение к БД
if (process.env.NODE_ENV !== 'test') {
  mongoose
    .connect(MONGODB_URI)
    .then(() => {
      console.log('MongoDB connected');
      app.listen(PORT, () => {
        console.log(`Server listening on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('MongoDB connection error:', err);
      process.exit(1);
    });
}

module.exports = app;
