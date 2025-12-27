// Simple Express server to serve static files and proxy NewsAPI requests
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const NEWSAPI_KEY = process.env.NEWSAPI_KEY || 'bbc49f6f51ce49ed93a9287498f9f5af';

app.use(cors());
app.use(express.json());

// Serve static files from project root
app.use(express.static(path.join(__dirname)));

function toInt(v, def) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : def;
}

// Proxy for top-headlines
app.get('/api/news/top-headlines', async (req, res) => {
  try {
    const { country, category, q, pageSize } = req.query;
    const params = {
      country: country || undefined,
      category: category || undefined,
      q: q || undefined,
      pageSize: toInt(pageSize, 10),
      apiKey: NEWSAPI_KEY,
    };

    const response = await axios.get('https://newsapi.org/v2/top-headlines', { params });
    res.set('Cache-Control', 'public, max-age=120');
    return res.status(200).json(response.data);
  } catch (err) {
    const status = err.response?.status || 500;
    const data = err.response?.data || { status: 'error', message: err.message };
    return res.status(status).json(data);
  }
});

// Proxy for everything (search)
app.get('/api/news/search', async (req, res) => {
  try {
    const { q, pageSize, language, sortBy, domains } = req.query;
    const params = {
      q: q || 'tecnologia',
      language: language || 'pt',
      sortBy: sortBy || 'publishedAt',
      pageSize: toInt(pageSize, 10),
      // domains is only supported by the `everything` endpoint
      domains: domains || undefined,
      apiKey: NEWSAPI_KEY,
    };

    const response = await axios.get('https://newsapi.org/v2/everything', { params });
    res.set('Cache-Control', 'public, max-age=120');
    return res.status(200).json(response.data);
  } catch (err) {
    const status = err.response?.status || 500;
    const data = err.response?.data || { status: 'error', message: err.message };
    return res.status(status).json(data);
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Open http://localhost:%s/blog.html', PORT);
});
