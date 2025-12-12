require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.get('/', (req,res)=> res.send('API running'));

// routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/notes', require('./src/routes/notes'));

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log(`Server started on ${PORT}`));
