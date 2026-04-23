
const axios = require('axios');

async function testApi() {
    const baseUrl = 'https://waresensev2-fea9bxc7f5cuaqaz.eastasia-01.azurewebsites.net/api';
    try {
        console.log('Fetching inventories...');
        const response = await axios.get(`${baseUrl}/inventories`);
        console.log('Status:', response.status);
        console.log('Data (first 2 items):');
        const items = response.data.data || response.data.items || response.data;
        console.log(JSON.stringify(items.slice(0, 2), null, 2));
    } catch (err) {
        console.error('Error:', err.message);
        if (err.response) {
            console.error('Response Data:', err.response.data);
        }
    }
}

testApi();
