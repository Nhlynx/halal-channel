const express = require('express'); 
const path = require('path');
const cors = require('cors'); 
const dotenv = require('dotenv'); 
const authRoute = require('./src/routes/authRoute'); 
const adminRoute = require('./src/routes/adminRoute');
const publicRoute = require('./src/routes/publicRoute');
const engagementRoute = require('./src/routes/engagementRoute');

dotenv.config(); 

const app = express(); 
const PORT = process.env.PORT || 5000; 

// Diperlukan agar express-rate-limit membaca IP asli di balik proxy (Vite dev proxy & Vercel)
app.set('trust proxy', 1);

// Middleware Global 
app.use(cors()); 
app.use(express.json({ limit: '15mb' })); 
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Registrasi Route API
app.use('/api/auth', authRoute);
app.use('/api/admin', adminRoute);
app.use('/api', engagementRoute); // ulasan, komentar, favorit
app.use('/api', publicRoute);  // publik: /api/search, /api/public/*

// Test Endpoint Root / Health Check
app.get(['/', '/api'], (req, res) => { 
  res.json({ 
    message: 'API Halal Channel siap digunakan.' 
  }); 
}); 

// Jalankan Server jika dieksekusi secara mandiri
if (require.main === module || !process.env.VERCEL) {
  app.listen(PORT, () => { 
    console.log(`Server Backend berjalan di http://localhost:${PORT}`); 
  });
}

module.exports = app;
