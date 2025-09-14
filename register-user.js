import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

async function registerUser() {
  try {
    console.log('👤 Registering test user...');
    
    const registerResponse = await axios.post(`${API_URL}/register`, {
      name: 'Chef Station',
      email: 'chef_station@naftal.com',
      password: 'password123'
    });
    
    console.log('✅ User registered successfully!');
    console.log('User:', registerResponse.data.user);
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

registerUser(); 