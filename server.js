const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
  res.render('index', { title: 'Server-Side Rendering Demo' });
});

// Placeholder for POST /submit (implemented later)
app.post('/submit', (req, res) => {
  const { name, message } = req.body || {};
  res.render('result', { title: 'Submission Received', name, message });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

