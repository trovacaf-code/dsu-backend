const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// File per salvare i dati
const DATA_FILE = path.join(__dirname, 'dsu-data.json');

// Inizializza il file dati se non esiste
async function initDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify({ 
      totals: { dsu2026: 0, dsu2025: 0, diff: 0, percentage: 0 },
      practices: [],
      lastUpdate: null 
    }));
  }
}

// GET - Ottieni i dati correnti
app.get('/api/data', async (req, res) => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    res.status(500).json({ error: 'Errore nel leggere i dati' });
  }
});

// POST - Aggiorna i dati (solo per admin)
app.post('/api/data', async (req, res) => {
  try {
    const { totals, practices } = req.body;
    const data = {
      totals,
      practices,
      lastUpdate: new Date().toISOString()
    };
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true, message: 'Dati aggiornati con successo' });
  } catch (error) {
    res.status(500).json({ error: 'Errore nel salvare i dati' });
  }
});

// Avvia il server
initDataFile().then(() => {
  app.listen(PORT, () => {
    console.log(`✓ Server backend in esecuzione su porta ${PORT}`);
  });
});
