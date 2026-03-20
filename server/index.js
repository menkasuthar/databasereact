const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

app.use(cors({
    origin: "http://localhost:5173", 
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));

app.use(express.json());

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
});

db.connect(err => {
    if (err) console.error("DB Connection Error:", err.message);
    else console.log("MySQL Connected Successfully!");
});

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: "Access Denied" });

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: "Session Expired" });
        req.user = user;
        next();
    });
};

// --- AUTH ---
app.post('/api/register', async (req, res) => {
    const { name, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    db.query("INSERT INTO users (name, email, password) VALUES (?, ?, ?)", [name, email, hashedPassword], (err) => {
        if (err) return res.status(500).json({ error: "Email exists" });
        res.json({ message: "Success" });
    });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ error: "User not found" });
        const isMatch = await bcrypt.compare(password, results[0].password);
        if (!isMatch) return res.status(401).json({ error: "Invalid Credentials" });
        const token = jwt.sign({ id: results[0].id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, user: { id: results[0].id, name: results[0].name } });
    });
});

// --- PROJECTS (CRUD) ---
app.get('/api/projects', authenticateToken, (req, res) => {
    db.query("SELECT * FROM projects WHERE user_id = ? ORDER BY created_at DESC", [req.user.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/projects', authenticateToken, (req, res) => {
    const { title, status } = req.body;
    db.query("INSERT INTO projects (user_id, title, status) VALUES (?, ?, ?)", [req.user.id, title, status], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Created" });
    });
});

// FIXED UPDATE
app.put('/api/projects/:id', authenticateToken, (req, res) => {
    const { title, status } = req.body;
    const sql = "UPDATE projects SET title = ?, status = ? WHERE id = ? AND user_id = ?";
    db.query(sql, [title, status, req.params.id, req.user.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Updated" });
    });
});

// FIXED DELETE
app.delete('/api/projects/:id', authenticateToken, (req, res) => {
    db.query("DELETE FROM projects WHERE id = ? AND user_id = ?", [req.params.id, req.user.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Deleted" });
    });
});

app.listen(5000, () => console.log("Server on 5000"));