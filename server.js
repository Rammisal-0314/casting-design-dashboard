import express from 'express';
import path from 'path';
import bodyParser from 'body-parser';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
  res.render('index', { title: 'Server-Side Rendering Demo', message: null, formData: {} });
});

app.post('/submit', (req, res) => {
  const { name, email, comment } = req.body || {};

  // Basic validation
  const errors = [];
  if (!name) errors.push('Name is required');
  if (!email) errors.push('Email is required');

  if (errors.length > 0) {
    return res.status(400).render('index', {
      title: 'Server-Side Rendering Demo',
      message: errors.join(', '),
      formData: { name, email, comment }
    });
  }

  // Successful submission - render a response page
  res.render('result', {
    title: 'Form Submission Result',
    data: { name, email, comment }
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

