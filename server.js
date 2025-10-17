// server.js
import express from 'express';
import fetch from 'node-fetch';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// serve index.html e sites.txt
app.use(express.static(__dirname));

app.get('/api/wayback', async (req, res) => {
  try {
    const url = req.query.url;
    const limit = parseInt(req.query.limit) || 200;
    if (!url) return res.status(400).json({ error: 'url query required' });

    const cdx = `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(url)}&output=json&fl=timestamp,original&filter=statuscode:200&limit=${limit}&collapse=timestamp:8`;
    const r = await fetch(cdx);
    if (!r.ok) return res.status(502).json({ error: 'Wayback error ' + r.status });
    const data = await r.json();

    const snapshots = [];
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      if (i === 0 && row[0].toLowerCase().includes('timestamp')) continue;
      snapshots.push({ timestamp: row[0], original: row[1] });
    }

    res.json({ snapshots });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
