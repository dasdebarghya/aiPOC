// backend/src/index.js
// POC mode: no authentication required. All API routes accept unauthenticated requests.
// WARNING: insecure — for local POC only.

const express = require('express');
const connect = require('./config/db');
const cors = require('cors');
const env = require('./config/env');

const caseRoutes = require('./routes/cases');
const workflowRoutes = require('./routes/workflow');
// authRoutes left available optionally but not required by other routes
const authRoutes = require('./routes/auth');

const app = express();

// CORS config: allow local dev origins
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true); // allow curl/postman
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Mount routes — note: routes no longer require auth for POC.
app.use('/api/auth', authRoutes);       // optional dev auth endpoints still available
app.use('/api/cases', caseRoutes);
app.use('/api/workflows', workflowRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const port = env.PORT || 4000;
connect(env.MONGO_URI)
  .then(() => app.listen(port, () => console.log('Server started on', port)))
  .catch(err => {
    console.error('DB connect error', err);
    process.exit(1);
  });
