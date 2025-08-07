import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import client from './config/db.js'; // ✅ Imported only once
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 5000;
const JWT_SECRET = 'this_jwt_secret_key';

app.use(cors());
app.use(express.json());

async function fetchWikipediaSummary(query) {
  const encodedQuery = encodeURIComponent(query.trim());
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodedQuery}`;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();
    return data.extract || null;
  } catch (err) {
    console.error('Wikipedia error:', err);
    return null;
  }
}

app.post('/chat', async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'No message provided' });

  const response = await fetchWikipediaSummary(message);

  if (response) {
    return res.json({ reply: response });
  } else {
    return res.json({ reply: "Sorry, I couldn't find an answer for that topic." });
  }
});

app.post('/register', async (req, res) => {
  const { username, email, password, role } = req.body;

  if (!username || !email || !password || !role) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await client.query(
      'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, username, role',
      [username, email, hashedPassword, role]
    );

    res.json({ message: 'User registered', user: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Username or email already exists' });
    }
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});



app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: 'Missing fields' });

  try {
    const result = await client.query('SELECT * FROM users WHERE username = $1', [
      username,
    ]);
    const user = result.rows[0];
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
      expiresIn: '1h',
    });
    res.json({ message: 'Login successful', token, username: user.username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});


app.listen(PORT, () => {
  console.log(`📘 Wikipedia Chatbot running at http://localhost:${PORT}`);
});
