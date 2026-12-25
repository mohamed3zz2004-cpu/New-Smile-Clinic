import app from './app.js';

const port = Number(process.env.PORT || 5000);
app.listen(port, process.env.HOST || '127.0.0.1', () => console.log('New Smile Dental API running on port', port));
