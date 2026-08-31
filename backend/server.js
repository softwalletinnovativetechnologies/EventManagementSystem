import dotenv from 'dotenv';
import { createBackendApp } from './app.js';

dotenv.config();

const app = createBackendApp();
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(`⚡ EventPulse AI Backend (JavaScript) running on port ${PORT}`);
  console.log(`🔗 API Base: http://localhost:${PORT}/api`);
  console.log(`🩺 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`🤖 Gemini API Key configured: ${process.env.GEMINI_API_KEY ? 'YES (Live AI active)' : 'NO (Heuristic fallback active)'}`);
  console.log(`====================================================`);
});
