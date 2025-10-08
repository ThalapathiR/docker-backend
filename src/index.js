require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;

/** ------------------- Postgres Setup ------------------- */
// Use the full connection string from Railway Shared Variables
const pgPool = new Pool({
  connectionString: process.env.POSTGRES_URL, // e.g., postgresql://user:pass@host:port/dbname
});

pgPool.connect()
  .then(() => console.log('✅ Connected to Postgres'))
  .catch(err => console.error('❌ Postgres connection error:', err));

/** ------------------- MongoDB Setup ------------------- */
// Use the full connection string from Railway Shared Variables
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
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
  res.send('Hello from Railway Node.js app!');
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
