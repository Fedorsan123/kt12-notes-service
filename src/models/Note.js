// src/models/Note.js
const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true, // чтобы 409 при попытке создать дубль
      trim: true
    },
    content: {
      type: String,
      required: true
    },
    created: {
      type: Date,
      default: Date.now
    },
    changed: {
      type: Date,
      default: Date.now
    }
  },
  {
    versionKey: false
  }
);

// перед сохранением (create) и обновлением (save) меняем changed
noteSchema.pre('save', function (next) {
  if (this.isModified()) {
    this.changed = new Date();
  }
  if (this.isNew) {
    this.created = this.changed;
  }
  next();
});

// удобный вид JSON: используем поле id вместо _id
noteSchema.method('toJSON', function () {
  const { _id, ...obj } = this.toObject();
  return { id: _id.toString(), ...obj };
});

module.exports = mongoose.model('Note', noteSchema);
