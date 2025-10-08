require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;

/** ------------------- Postgres Setup ------------------- */
const pgPool = new Pool({
  user: process.env.POSTGRES_USER,
  host: 'postgres', // matches service name in docker-compose
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: 5432,
});

pgPool.connect()
  .then(() => console.log('✅ Connected to Postgres'))
  .catch(err => console.error('❌ Postgres connection error:', err));

/** ------------------- MongoDB Setup ------------------- */
const mongoUri = `mongodb://${process.env.MONGO_USER}:${process.env.MONGO_PASSWORD}@mongo:27017/admin`;

mongoose.connect(mongoUri)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

/** ------------------- Mongo Schema ------------------- */
const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
});
const User = mongoose.model('User', UserSchema);

/** ------------------- Routes ------------------- */
// Test route
app.get('/', (req, res) => {
  res.send('Hello from Dockerized Node.js adddpp!');
});

// PostgreSQL test
app.get('/pg-users', async (req, res) => {
  try {
    const result = await pgPool.query('SELECT NOW() AS time');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// MongoDB test
app.post('/mongo-user', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/mongo-users', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** ------------------- Start Server ------------------- */
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
