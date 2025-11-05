const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Connect to MariaDB
const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '2004', // replace with your MariaDB password
  database: 'driver_portal'
});

// GET /drivers?search=&type=
app.get('/drivers', (req, res) => {
  const { search = '', type = '' } = req.query;

  let sql = 'SELECT * FROM drivers WHERE 1=1';
  const params = [];

  if (search) {
    sql += ' AND (driver_name LIKE ? OR driver_code LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  if (type) {
    sql += ' AND type = ?';
    params.push(type);
  }

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
