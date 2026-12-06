export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { amount, customerName, customerEmail, customerPhone } = req.body;
  const apiKey = process.env.DAFTAR_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'API Key not configured on server' });
  }

  try {
    const origin = req.headers.origin || `https://${req.headers.host}`;

    const response = await fetch('https://api.daftarcash.com/v1/payments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: amount,
        currency: 'USD',
        customer: {
          name: customerName,
          email: customerEmail,
          phone: customerPhone
        },
        success_url: `${origin}/success.html`,
        cancel_url: `${origin}/`
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.message || 'Payment gateway error' });
    }

    return res.status(200).json({ payment_url: data.payment_url || data.url });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}
