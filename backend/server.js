require('dotenv').config();
const express = require("express");
const cors = require("cors");
const db = require("./config/db"); 
const app = express();
const aulasRoutes = require('./routes/aulasRoutes');
const guardiasRoutes = require('./routes/guardiasRoute');
const espaciosRoutes = require('./routes/espaciosRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');
const profesoresRoutes = require('./routes/profesoresRoutes');
const incidenciasRoutes = require('./routes/incidenciasRoutes');
const pdfRoutes = require('./routes/pdfRoutes');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/api', aulasRoutes);
app.use('/api', guardiasRoutes);
app.use('/api', espaciosRoutes);
app.use('/api', usuariosRoutes);
app.use('/api', profesoresRoutes);
app.use('/api', incidenciasRoutes);
app.use('/api', pdfRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor iniciado en puerto ${PORT}`);
});