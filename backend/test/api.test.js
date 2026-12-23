// Needs a MongoDB server; set TEST_MONGO_URI to use one other than localhost.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test-secret';
const app = require('../server');

let server, base;
const uri = process.env.TEST_MONGO_URI || 'mongodb://localhost:27017/scalable_webapp_test';

before(async () => {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await mongoose.model('User').init(); // wait for the unique email index
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
});

async function call(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data };
}

let n = 0;
const newUser = () => ({ name: 'Ann', email: `u${Date.now()}_${n++}@example.com`, password: 'secret1' });
const signUp = async () => (await call('POST', '/auth/register', { body: newUser() })).data.token;

test('register, log in and read the profile', async () => {
  const user = newUser();
  assert.equal((await call('POST', '/auth/register', { body: user })).status, 200);
  assert.equal((await call('POST', '/auth/register', { body: user })).status, 400);
  assert.equal((await call('POST', '/auth/login', { body: { ...user, password: 'nope' } })).status, 400);
  const { data } = await call('POST', '/auth/login', { body: user });
  const me = await call('GET', '/auth/me', { token: data.token });
  assert.equal(me.data.email, user.email);
  assert.equal(me.data.password, undefined);
});

test('simultaneous sign-ups create one account', async () => {
  const user = newUser();
  const results = await Promise.all([1, 2, 3].map(() => call('POST', '/auth/register', { body: user })));
  assert.deepEqual(results.map(r => r.status).sort(), [200, 400, 400]);
});

test('create, edit and delete a note', async () => {
  const token = await signUp();
  const note = (await call('POST', '/notes', { token, body: { title: 'One', content: 'x' } })).data;
  const edited = await call('PUT', `/notes/${note._id}`, { token, body: { title: 'Two' } });
  assert.equal(edited.data.title, 'Two');
  assert.equal(edited.data.content, 'x');
  assert.equal((await call('PUT', `/notes/${note._id}`, { token, body: { title: ' ' } })).status, 400);
  assert.equal((await call('DELETE', `/notes/${note._id}`, { token })).status, 200);
  assert.deepEqual((await call('GET', '/notes', { token })).data, []);
});

test('search treats input as plain text', async () => {
  const token = await signUp();
  await call('POST', '/notes', { token, body: { title: 'C++ (basics)' } });
  await call('POST', '/notes', { token, body: { title: 'Other' } });
  const found = await call('GET', `/notes?q=${encodeURIComponent('c++ (')}`, { token });
  assert.deepEqual(found.data.map(x => x.title), ['C++ (basics)']);
  assert.deepEqual((await call('GET', '/notes?q=.*', { token })).data, []);
  assert.deepEqual((await call('GET', '/notes?tag[$ne]=x', { token })).data, []);
});

test('notes are private and bad ids are 404', async () => {
  const [a, b] = [await signUp(), await signUp()];
  const note = (await call('POST', '/notes', { token: a, body: { title: 'Mine' } })).data;
  for (const method of ['GET', 'PUT', 'DELETE']) {
    const body = method === 'PUT' ? { title: 'Hacked' } : undefined;
    assert.equal((await call(method, `/notes/${note._id}`, { token: b, body })).status, 404);
  }
  assert.equal((await call('GET', '/notes/nope', { token: a })).status, 404);
  assert.equal((await call('GET', '/notes')).status, 401);
});
