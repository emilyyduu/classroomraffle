const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'db', 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- DB helpers ---
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = {
      classes: {
        'Class 1': { students: [] },
        'Class 2': { students: [] }
      },
      history: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function saveDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// --- Routes ---

// Get all classes and students
app.get('/api/classes', (req, res) => {
  const db = loadDB();
  res.json(db.classes);
});

// Rename a class
app.put('/api/classes/:className/rename', (req, res) => {
  const db = loadDB();
  const { className } = req.params;
  const { newName } = req.body;
  if (!newName || !db.classes[className]) return res.status(400).json({ error: 'Invalid' });
  if (db.classes[newName]) return res.status(400).json({ error: 'Name already exists' });
  db.classes[newName] = db.classes[className];
  delete db.classes[className];
  saveDB(db);
  res.json({ success: true });
});

// Add a student
app.post('/api/classes/:className/students', (req, res) => {
  const db = loadDB();
  const { className } = req.params;
  const { name, tickets } = req.body;
  if (!db.classes[className]) return res.status(404).json({ error: 'Class not found' });
  const student = { id: Date.now().toString(), name, tickets: parseInt(tickets) || 1 };
  db.classes[className].students.push(student);
  saveDB(db);
  res.json(student);
});

// Update a student's tickets
app.put('/api/classes/:className/students/:id', (req, res) => {
  const db = loadDB();
  const { className, id } = req.params;
  const { tickets, name } = req.body;
  const cls = db.classes[className];
  if (!cls) return res.status(404).json({ error: 'Class not found' });
  const student = cls.students.find(s => s.id === id);
  if (!student) return res.status(404).json({ error: 'Student not found' });
  if (tickets !== undefined) student.tickets = parseInt(tickets);
  if (name !== undefined) student.name = name;
  saveDB(db);
  res.json(student);
});

// Delete a student
app.delete('/api/classes/:className/students/:id', (req, res) => {
  const db = loadDB();
  const { className, id } = req.params;
  const cls = db.classes[className];
  if (!cls) return res.status(404).json({ error: 'Class not found' });
  cls.students = cls.students.filter(s => s.id !== id);
  saveDB(db);
  res.json({ success: true });
});

// Do the raffle draw
app.post('/api/classes/:className/draw', (req, res) => {
  const db = loadDB();
  const { className } = req.params;
  const { prize } = req.body;
  const cls = db.classes[className];
  if (!cls || cls.students.length === 0) return res.status(400).json({ error: 'No students' });

  // Build ticket pool
  const pool = [];
  cls.students.forEach(s => {
    for (let i = 0; i < s.tickets; i++) pool.push(s);
  });

  if (pool.length === 0) return res.status(400).json({ error: 'No tickets in pool' });

  const winner = pool[Math.floor(Math.random() * pool.length)];
  const entry = {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    class: className,
    winner: winner.name,
    prize: prize || 'Lolly',
    totalTickets: pool.length
  };
  db.history.unshift(entry);
  if (db.history.length > 100) db.history = db.history.slice(0, 100);
  saveDB(db);
  res.json({ winner, entry });
});

// Get draw history
app.get('/api/history', (req, res) => {
  const db = loadDB();
  res.json(db.history);
});

// Clear history
app.delete('/api/history', (req, res) => {
  const db = loadDB();
  db.history = [];
  saveDB(db);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`\n🎟️  Raffle System running at http://localhost:${PORT}\n`);
});
