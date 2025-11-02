const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5500; // Changed to 5500 to match tunnel port

// Add headers to allow cross-origin requests from dev tunnels
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Middleware
app.use(cors({
  origin: true, // Allow all origins
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// API Routes

// GET /api/members - Fetch all members
app.get('/api/members', (req, res) => {
  db.all('SELECT * FROM members', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// POST /api/members - Add new member
app.post('/api/members', upload.single('image'), (req, res) => {
  const { name, details, birthday, age, zodiac, facebook, twitter, instagram } = req.body;
  const image = req.file ? req.file.filename : null;

  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  db.run(`
    INSERT INTO members (name, image, details, birthday, age, zodiac, facebook, twitter, instagram)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [name, image, details, birthday, age, zodiac, facebook, twitter, instagram], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID });
  });
});

// PUT /api/members/:id - Update member
app.put('/api/members/:id', upload.single('image'), (req, res) => {
  const { id } = req.params;
  const { name, details, birthday, age, zodiac, facebook, twitter, instagram } = req.body;
  const image = req.file ? req.file.filename : req.body.image; // Keep existing if no new upload

  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  db.run(`
    UPDATE members SET name = ?, image = ?, details = ?, birthday = ?, age = ?, zodiac = ?, facebook = ?, twitter = ?, instagram = ?
    WHERE id = ?
  `, [name, image, details, birthday, age, zodiac, facebook, twitter, instagram, id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Member not found' });
      return;
    }
    res.json({ message: 'Member updated' });
  });
});

// DELETE /api/members/:id - Delete member
app.delete('/api/members/:id', (req, res) => {
  const { id } = req.params;

  // First, get the image filename to delete the file
  db.get('SELECT image FROM members WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (row && row.image) {
      const imagePath = path.join(__dirname, 'uploads', row.image);
      fs.unlink(imagePath, (err) => {
        if (err) console.error('Error deleting image file:', err);
      });
    }

    db.run('DELETE FROM members WHERE id = ?', [id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Member not found' });
        return;
      }
      res.json({ message: 'Member deleted' });
    });
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
  console.log(`Accessible from other devices at http://[your-ip]:${PORT}`);
});
