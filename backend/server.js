require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req,res)=> res.send('API running'));

// routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/notes', require('./src/routes/notes'));

if (require.main === module) {
  for (const name of ['MONGO_URI', 'JWT_SECRET']) {
    if (!process.env[name]) {
      console.error(`${name} is not set. Copy .env.example to .env and fill it in.`);
      process.exit(1);
    }
  }
  const PORT = process.env.PORT || 4000;
  connectDB().then(() => app.listen(PORT, ()=> console.log(`Server started on ${PORT}`)));
}

module.exports = app;
