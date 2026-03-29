const axios = require('axios');

async function test() {
  const api = axios.create({ baseURL: 'http://localhost:5000/api' });
  try {
    const loginRes = await api.post('/auth/login', { email: 'student@campus.edu', password: 'student123' });
    const token = loginRes.data.token;
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    const eventsRes = await api.get('/events');
    const events = Array.isArray(eventsRes.data) ? eventsRes.data : eventsRes.data.events;
    if (!events || !events.length) {
      console.log('No events found');
      return;
    }
    const event = events[0];
    console.log('Testing with event:', event._id);

    // Try to register
    try {
      const regRes = await api.post(`/registrations/${event._id}`);
      console.log('Registered!');
    } catch(err) {
      console.log('Register failed:', err.response?.data);
    }

    // Try to cancel
    try {
      const cancelRes = await api.delete(`/registrations/${event._id}`);
      console.log('Cancel succeeded:', cancelRes.data);
    } catch(err) {
      console.error('Cancel failed:', err.response?.data || err.message);
    }
  } catch(err) {
    console.error('Test error:', err.message);
  }
}

test();
