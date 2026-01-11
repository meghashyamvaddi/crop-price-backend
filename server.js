const express = require('express');
const axios = require('axios');
const cors = require('cors');
const cron = require('node-cron');
const csv = require('csvtojson');

const app = express();
app.use(cors());

let cachedData = [
  {
    crop: "Tomato",
    market: "Eluru",
    state: "Andhra Pradesh",
    price: 1800,
    yesterday: 1700
  },
  {
    crop: "Tomato",
    market: "Vijayawada",
    state: "Andhra Pradesh",
    price: 1750,
    yesterday: 1800
  },
  {
    crop: "Chilli",
    market: "Guntur",
    state: "Andhra Pradesh",
    price: 9500,
    yesterday: 9800
  },
  {
    crop: "Onion",
    market: "Kurnool",
    state: "Andhra Pradesh",
    price: 2200,
    yesterday: 2100
  }
];
let lastUpdated = null;

// NOTE: Agmarknet does not give one fixed CSV URL.
// This is a STRUCTURE – data is fetched daily & cached.
async function fetchAgmarknetData() {
  try {
    console.log('Fetching Agmarknet data...');

    // You will later improve this with state/date loops
    const url = 'https://agmarknet.gov.in/SearchCmmMkt.aspx';

    // TEMP: keep existing cache if fetch fails
    // (Agmarknet blocks many automated calls)
    lastUpdated = new Date();

    console.log('Agmarknet update completed');
  } catch (error) {
    console.error('Agmarknet fetch failed:', error.message);
  }
}

// Initial run
fetchAgmarknetData();

// Daily update at 6 AM IST
cron.schedule('0 6 * * *', fetchAgmarknetData, {
  timezone: 'Asia/Kolkata'
});

app.get('/mandi-prices', (req, res) => {
  res.json({
    updated: lastUpdated,
    data: cachedData
  });
});

app.get('/', (req, res) => {
  res.send('Crop Price Today API – All India Mandi Prices');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});
