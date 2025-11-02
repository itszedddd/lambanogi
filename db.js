const sqlite3 = require('sqlite3').verbose();

// Create database connection
const db = new sqlite3.Database('./members.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
  }
});

// Create members table if it doesn't exist
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      image TEXT,
      details TEXT,
      birthday TEXT,
      age TEXT,
      zodiac TEXT,
      facebook TEXT,
      twitter TEXT,
      instagram TEXT
    )
  `, (err) => {
    if (err) {
      console.error('Error creating table:', err.message);
    } else {
      console.log('Members table ready.');
    }
  });
});

// Insert initial members if table is empty
db.get('SELECT COUNT(*) as count FROM members', (err, row) => {
  if (err) {
    console.error('Error checking table:', err.message);
  } else if (row.count === 0) {
    const initialMembers = [
      {
        name: 'John Luiz "Wiz" Bangsoy',
        image: 'Luiz.jpg',
        details: 'Mag t-3rd year ba ko?',
        birthday: '2005-01-14',
        age: '20',
        zodiac: 'Capricorn',
        facebook: 'https://www.facebook.com/john.luiz.v.bangsoy.14',
        twitter: '',
        instagram: 'https://www.instagram.com/lushi.uix/'
      },
      {
        name: 'Johnloyd "long" Tumalom',
        image: 'long.jpg',
        details: 'ang init',
        birthday: '2004-12-18',
        age: '20',
        zodiac: 'Sagittarius',
        facebook: 'https://www.facebook.com/Johnloydtumalom12',
        twitter: '',
        instagram: 'https://www.instagram.com/johnloydtumalom/'
      },
      {
        name: 'Gian "Gi" Mendoza',
        image: 'Gian.jpg',
        details: 'PALDOOOO',
        birthday: '2005-03-16',
        age: '20',
        zodiac: 'Pieces',
        facebook: 'https://web.facebook.com/gianpotato16/',
        twitter: '',
        instagram: 'https://www.instagram.com/giyan_mndza?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=='
      },
      {
        name: 'Farisha Mae Magsayo',
        image: 'isha.jpg',
        details: 'Back kasi',
        birthday: '2004-11-16',
        age: '20',
        zodiac: 'Scorpio',
        facebook: 'https://www.facebook.com/Farishamaemagsayo',
        twitter: '',
        instagram: 'https://www.instagram.com/mmaeyyy'
      }
    ];

    const stmt = db.prepare(`
      INSERT INTO members (name, image, details, birthday, age, zodiac, facebook, twitter, instagram)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    initialMembers.forEach(member => {
      stmt.run(member.name, member.image, member.details, member.birthday, member.age, member.zodiac, member.facebook, member.twitter, member.instagram);
    });

    stmt.finalize();
    console.log('Initial members inserted.');
  }
});

module.exports = db;
