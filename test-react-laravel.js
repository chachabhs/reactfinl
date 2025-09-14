import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

async function testReactLaravelConnection() {
  console.log('🔗 Testing React ↔ Laravel connection...');
  
  try {
    // Test 1: Vérifier que l'API Laravel est accessible
    console.log('📡 Testing API accessibility...');
    const healthCheck = await axios.get(`${API_URL}/user`);
    console.log('✅ Laravel API is accessible');
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('✅ Laravel API is accessible (401 expected for unauthenticated request)');
    } else {
      console.log('❌ Laravel API not accessible:', error.message);
      return;
    }
  }

  // Test 2: Login complet avec 2FA
  console.log('\n🔐 Testing complete login flow...');
  
  try {
    // Step 1: Login
    const loginResponse = await axios.post(`${API_URL}/login`, {
      email: 'chef_station@naftal.com',
      password: 'password123'
    });
    
    console.log('✅ Login successful');
    console.log('📱 2FA required:', loginResponse.data['2fa_required']);
    console.log('👤 User ID:', loginResponse.data.user_id);
    console.log('🔢 2FA Code:', loginResponse.data.code);
    
    // Step 2: Verify 2FA
    const verifyResponse = await axios.post(`${API_URL}/verify-2fa`, {
      user_id: loginResponse.data.user_id,
      code: loginResponse.data.code
    });
    
    console.log('✅ 2FA verification successful');
    console.log('🎫 Token received:', verifyResponse.data.token ? 'Yes' : 'No');
    console.log('👤 User data:', verifyResponse.data.user ? 'Yes' : 'No');
    
    // Step 3: Test authenticated request
    const userResponse = await axios.get(`${API_URL}/user`, {
      headers: {
        'Authorization': `Bearer ${verifyResponse.data.token}`
      }
    });
    
    console.log('✅ Authenticated request successful');
    console.log('👤 User info:', userResponse.data.name);
    
    console.log('\n🎉 React ↔ Laravel connection is working perfectly!');
    console.log('\n📋 Summary:');
    console.log('  ✅ Laravel API accessible');
    console.log('  ✅ Login with email/password');
    console.log('  ✅ 2FA code generation');
    console.log('  ✅ 2FA verification');
    console.log('  ✅ Token-based authentication');
    console.log('  ✅ Protected routes access');
    
  } catch (error) {
    console.error('❌ Error in login flow:', error.response?.data || error.message);
  }
}

testReactLaravelConnection(); 