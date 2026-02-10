require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const EMAIL = "divyangna0074.be23@chitkara.edu.in";

// -------- LOGIC FUNCTIONS --------

function fibonacci(n) {
    let a = [0, 1];
    for (let i = 2; i < n; i++) {
        a[i] = a[i-1] + a[i-2];
    }
    return a.slice(0, n);
}

function isPrime(num) {
    if (num < 2) return false;
    for (let i = 2; i*i <= num; i++) {
        if (num % i === 0) return false;
    }
    return true;
}

function getPrimes(arr) {
    return arr.filter(isPrime);
}

function gcd(a, b) {
    return b === 0 ? a : gcd(b, a % b);
}

function hcf(arr) {
    return arr.reduce((x, y) => gcd(x, y));
}

function lcm(arr) {
    const lcmTwo = (a, b) => (a * b) / gcd(a, b);
    return arr.reduce((x, y) => lcmTwo(x, y));
}

// -------- AI CALL --------

async function askAI(question) {

  const key = process.env.OPENROUTER_KEY;

  const response = await axios.post(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      model: "google/gemma-2-9b-it",
      messages: [
        {
          role: "user",
          content: question + ". Reply in one single word only."
        }
      ]
    },
    {
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json"
      }
    }
  );

  let text = response.data.choices[0].message.content;

  return text.trim().split(/\s+/)[0];
}



// -------- POST /bfhl --------

app.post('/bfhl', async (req, res) => {

  try {

    const b = req.body;
    let output = null;

    // ---- CHECK MATH KEYS FIRST ----

    if (b.fibonacci !== undefined) {
      output = fibonacci(Number(b.fibonacci));
    }

    else if (b.prime) {
      output = getPrimes(b.prime);
    }

    else if (b.hcf) {
      output = hcf(b.hcf);
    }

    else if (b.lcm) {
      output = lcm(b.lcm);
    }

    // ---- AI SHOULD BE LAST ----
    else if (b.AI) {
      output = await askAI(b.AI);
    }

    else {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
        data: "Invalid input key"
      });
    }

    return res.json({
      is_success: true,
      official_email: EMAIL,
      data: output
    });

  } catch (err) {

    console.log("===== FULL ERROR =====");
    console.log(err.response?.data || err.message);

    return res.status(500).json({
      is_success: false,
      official_email: EMAIL,
      data: err.message
    });
  }

});



// -------- GET /health --------

app.get('/health', (req, res) => {
    res.json({
        is_success: true,
        official_email: EMAIL
    });
});

// -------- START --------

app.listen(process.env.PORT, () => {
    console.log("Server running on port 3000");
});
