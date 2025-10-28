// server.js
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const authRoutes = require('./routes/authRoutes');
const formsRoutes = require('./routes/formsRoutes');
const jobsRoutes   = require('./routes/jobs');
const atsRoutes    = require('./routes/ats');
const empRoutes    = require('./routes/employees');
const profileRoutes= require('./routes/profile');
const policiesRoutes  = require('./routes/policies');
const EventsRoutes  = require('./routes/events');
const testsRoutes  = require('./routes/tests');
const quickTaskRoutes  = require('./routes/quickTasks');
const hr_authRoutes       = require('./routes/auth'); // ✅ NEW
const app = express();

 const corsOptions = {
  origin: true, // Reflect request origin automatically
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};



// ✅ Proper CORS setup
app.use(cors(corsOptions));


app.use(express.json());

// Serves both CVs and employee docs (and any other file under ./uploads)
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'))
);

app.use('/api/jobs',      jobsRoutes);
app.use('/api/ats',       atsRoutes);
app.use('/api/employees', empRoutes);
app.use('/api/profile',   profileRoutes);
app.use('/api/policies',   policiesRoutes);
app.use('/api/events',   EventsRoutes);
app.use('/api/tests', testsRoutes);
app.use('/api/quick-tasks', quickTaskRoutes);
app.use('/api/hr_auth',        hr_authRoutes); 
app.use('/api/auth', authRoutes);
app.use('/api/forms', formsRoutes);




const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
