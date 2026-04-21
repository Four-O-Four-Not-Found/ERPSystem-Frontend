import fetch from 'node-fetch';
import https from 'https';

const agent = new https.Agent({
  rejectUnauthorized: false
});

async function debugLogin() {
    const res = await fetch('https://localhost:7149/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            username: 'cashier@waresense.erp',
            password: 'Waresense2026!'
        }),
        agent
    });

    const data = await res.json();
    console.log('Status:', res.status);
    console.log('Body:', JSON.stringify(data, null, 2));
}

debugLogin();
