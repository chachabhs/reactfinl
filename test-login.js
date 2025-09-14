import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

async function testLogin() {
  try {
    console.log('🔐 Testing login API...');
    
    // Step 1: Login
    const loginResponse = await axios.post(`${API_URL}/login`, {
      email: 'chef_station@naftal.com',
      password: 'password123'
    });
    
    console.log('✅ Login successful!');
    console.log('Response:', loginResponse.data);
    
    if (loginResponse.data['2fa_required']) {
      console.log('📱 2FA required, verifying code...');
      
      // Step 2: Verify 2FA
      const verifyResponse = await axios.post(`${API_URL}/verify-2fa`, {
        user_id: loginResponse.data.user_id,
        code: loginResponse.data.code // In dev, code is returned in response
      });
      
      console.log('✅ 2FA verification successful!');
      console.log('Token:', verifyResponse.data.token);
      console.log('User:', verifyResponse.data.user);
      
      // Step 3: Test authenticated request
      const userResponse = await axios.get(`${API_URL}/user`, {
        headers: {
          'Authorization': `Bearer ${verifyResponse.data.token}`
        }
      });
      
      console.log('✅ Authenticated request successful!');
      console.log('User data:', userResponse.data);
      
    } else {
      console.log('✅ Login completed without 2FA');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testLogin(); 