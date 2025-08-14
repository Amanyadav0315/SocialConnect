const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Storage for uploads (simple filesystem storage)
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
const upload = multer({ dest: uploadsDir });

// SQLite DB init
const dbPath = path.join(__dirname, '..', 'data.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT,
    last_name TEXT,
    email TEXT UNIQUE,
    password_hash TEXT,
    gender TEXT,
    birthday TEXT,
    phone TEXT,
    religion TEXT,
    country TEXT,
    state TEXT,
    district TEXT,
    zipcode TEXT,
    interest TEXT,
    hobby TEXT,
    languages TEXT,
    profile_image TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    content TEXT,
    image TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    likes INTEGER DEFAULT 0,
    dislikes INTEGER DEFAULT 0,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id INTEGER,
    recipient_id INTEGER,
    content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(sender_id) REFERENCES users(id),
    FOREIGN KEY(recipient_id) REFERENCES users(id)
  )`);
});

function createToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.substring(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Auth
app.post('/api/auth/register', (req, res) => {
  const { firstName, lastName, email, password, gender, birthday } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const passwordHash = bcrypt.hashSync(password, 10);
  const stmt = db.prepare(
    `INSERT INTO users (first_name, last_name, email, password_hash, gender, birthday) VALUES (?, ?, ?, ?, ?, ?)`
  );
  stmt.run(firstName || '', lastName || '', email, passwordHash, gender || '', birthday || '', function (err) {
    if (err) return res.status(400).json({ error: 'Email already exists' });
    const user = { id: this.lastID, email };
    res.json({ token: createToken(user), user });
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, user) => {
    if (err || !user) return res.status(401).json({ error: 'Invalid credentials' });
    const match = bcrypt.compareSync(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });
    res.json({ token: createToken(user), user: { id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name } });
  });
});

// Profile
app.get('/api/profile/me', authMiddleware, (req, res) => {
  db.get(`SELECT * FROM users WHERE id = ?`, [req.user.id], (err, user) => {
    if (err || !user) return res.status(404).json({ error: 'Not found' });
    res.json(user);
  });
});

app.put('/api/profile/me', authMiddleware, (req, res) => {
  const {
    first_name, last_name, phone, religion, country, state, district, zipcode, interest, hobby, languages
  } = req.body;
  const stmt = db.prepare(`UPDATE users SET first_name = COALESCE(?, first_name), last_name = COALESCE(?, last_name), phone = COALESCE(?, phone), religion = COALESCE(?, religion), country = COALESCE(?, country), state = COALESCE(?, state), district = COALESCE(?, district), zipcode = COALESCE(?, zipcode), interest = COALESCE(?, interest), hobby = COALESCE(?, hobby), languages = COALESCE(?, languages) WHERE id = ?`);
  stmt.run(first_name, last_name, phone, religion, country, state, district, zipcode, interest, hobby, languages, req.user.id, function (err) {
    if (err) return res.status(500).json({ error: 'Failed to update profile' });
    res.json({ success: true });
  });
});

app.post('/api/profile/image', authMiddleware, upload.single('image'), (req, res) => {
  const rel = `/uploads/${req.file.filename}`;
  db.run(`UPDATE users SET profile_image = ? WHERE id = ?`, [rel, req.user.id], function (err) {
    if (err) return res.status(500).json({ error: 'Failed to save image' });
    res.json({ image: rel });
  });
});

// Posts
app.get('/api/posts', authMiddleware, (req, res) => {
  db.all(
    `SELECT posts.*, users.first_name, users.last_name, users.profile_image FROM posts JOIN users ON users.id = posts.user_id ORDER BY created_at DESC LIMIT 50`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to load posts' });
      res.json(rows);
    }
  );
});

app.post('/api/posts', authMiddleware, upload.single('image'), (req, res) => {
  const content = req.body.content || '';
  const image = req.file ? `/uploads/${req.file.filename}` : null;
  const stmt = db.prepare(`INSERT INTO posts (user_id, content, image) VALUES (?, ?, ?)`);
  stmt.run(req.user.id, content, image, function (err) {
    if (err) return res.status(500).json({ error: 'Failed to create post' });
    db.get(`SELECT * FROM posts WHERE id = ?`, [this.lastID], (err2, post) => {
      if (err2) return res.status(500).json({ error: 'Failed to load post' });
      res.json(post);
    });
  });
});

app.post('/api/posts/:id/reaction', authMiddleware, (req, res) => {
  const { type } = req.body; // 'like' | 'dislike'
  if (!['like', 'dislike'].includes(type)) return res.status(400).json({ error: 'Invalid type' });
  const column = type === 'like' ? 'likes' : 'dislikes';
  db.run(`UPDATE posts SET ${column} = ${column} + 1 WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: 'Failed to react' });
    res.json({ success: true });
  });
});

// Messages (rudimentary)
app.get('/api/messages/:recipientId', authMiddleware, (req, res) => {
  const other = parseInt(req.params.recipientId, 10);
  db.all(
    `SELECT * FROM messages WHERE (sender_id = ? AND recipient_id = ?) OR (sender_id = ? AND recipient_id = ?) ORDER BY created_at ASC`,
    [req.user.id, other, other, req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to load messages' });
      res.json(rows);
    }
  );
});

app.post('/api/messages/:recipientId', authMiddleware, (req, res) => {
  const other = parseInt(req.params.recipientId, 10);
  const { content } = req.body;
  const stmt = db.prepare(`INSERT INTO messages (sender_id, recipient_id, content) VALUES (?, ?, ?)`);
  stmt.run(req.user.id, other, content || '', function (err) {
    if (err) return res.status(500).json({ error: 'Failed to send message' });
    db.get(`SELECT * FROM messages WHERE id = ?`, [this.lastID], (err2, row) => {
      if (err2) return res.status(500).json({ error: 'Failed to load message' });
      res.json(row);
    });
  });
});

// Serve uploads statically
app.use('/uploads', express.static(uploadsDir));

// Serve the static client for convenience (development only)
const clientDir = path.join(__dirname, '..', '..', 'client');
if (fs.existsSync(clientDir)) {
  app.use('/', express.static(clientDir));
}

// Health
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${PORT}`);
});


