// test/notes.test.js
const mongoose = require('mongoose');
const request = require('supertest');
const { expect } = require('chai');
const app = require('../src/app');
const Note = require('../src/models/Note');

const MONGODB_URI_TEST =
  process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/notes_service_test';

describe('Notes REST API', function () {
  before(async function () {
    await mongoose.connect(MONGODB_URI_TEST);
  });

  beforeEach(async function () {
    await Note.deleteMany({});
  });

  after(async function () {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('POST /note создаёт заметку (201)', async function () {
    const res = await request(app)
      .post('/note')
      .send({ title: 'Test note', content: 'Hello world' });

    expect(res.status).to.equal(201);
    expect(res.body).to.have.property('id');
    expect(res.body.title).to.equal('Test note');
    expect(res.body.content).to.equal('Hello world');
  });

  it('GET /notes возвращает массив заметок (200)', async function () {
    await Note.create({ title: 'Note1', content: 'Content1' });

    const res = await request(app).get('/notes');

    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
    expect(res.body[0].title).to.equal('Note1');
  });

  it('GET /note/:id возвращает заметку (200/404)', async function () {
    const note = await Note.create({ title: 'To find', content: 'Content' });

    const resOk = await request(app).get(`/note/${note.id}`);
    expect(resOk.status).to.equal(200);
    expect(resOk.body.title).to.equal('To find');

    const res404 = await request(app).get('/note/000000000000000000000000');
    expect(res404.status).to.equal(404);
  });

  it('PUT /note/:id изменяет заметку (204)', async function () {
    const note = await Note.create({ title: 'Old', content: 'Old content' });

    const res = await request(app)
      .put(`/note/${note.id}`)
      .send({ content: 'New content' });

    expect(res.status).to.equal(204);

    const updated = await Note.findById(note.id);
    expect(updated.content).to.equal('New content');
  });

  it('DELETE /note/:id удаляет заметку (204)', async function () {
    const note = await Note.create({ title: 'To delete', content: 'Content' });

    const res = await request(app).delete(`/note/${note.id}`);
    expect(res.status).to.equal(204);

    const inDb = await Note.findById(note.id);
    expect(inDb).to.be.null;
  });
});
