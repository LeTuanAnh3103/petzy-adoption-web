// API Configuration
// Automatically detect the API base URL based on environment

export const API_BASE_URL = 
  typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:3000/api'  // Development (from browser)
    : 'http://petzy-backend:5000/api'; // Production (inside Docker)

export default API_BASE_URL;
