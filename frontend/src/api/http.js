import axios from 'axios';

// En desarrollo, Vite redirige /api hacia el backend (ver vite.config.mjs)
const http = axios.create({
  baseURL: '/api',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

export default http;
