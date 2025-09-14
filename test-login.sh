#!/bin/bash

API_URL="http://localhost:8000/api"

echo "🔐 Testing login API..."

# Step 1: Login
echo "📝 Attempting login..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"chef_station@naftal.com","password":"password123"}')

echo "Login response: $LOGIN_RESPONSE"

# Extract user_id and code from response
USER_ID=$(echo $LOGIN_RESPONSE | grep -o '"user_id":[0-9]*' | grep -o '[0-9]*')
CODE=$(echo $LOGIN_RESPONSE | grep -o '"code":[0-9]*' | grep -o '[0-9]*')

if [ -z "$USER_ID" ] || [ -z "$CODE" ]; then
  echo "❌ Login failed or 2FA code not found in response."
  exit 1
fi

echo "✅ Login successful!"
echo "User ID: $USER_ID"
echo "2FA Code: $CODE"

# Step 2: Verify 2FA
echo "📱 Verifying 2FA..."
VERIFY_RESPONSE=$(curl -s -X POST "$API_URL/verify-2fa" \
  -H "Content-Type: application/json" \
  -d "{\"user_id\":$USER_ID,\"code\":$CODE}")

echo "2FA verify response: $VERIFY_RESPONSE"

TOKEN=$(echo $VERIFY_RESPONSE | grep -o '"token":"[^"]*' | grep -o '[^"]*$')

if [ -z "$TOKEN" ]; then
  echo "❌ 2FA verification failed."
  exit 1
fi

echo "✅ 2FA verification successful!"
echo "API Token: $TOKEN"

# Step 3: Test authenticated request
echo "👤 Testing authenticated request..."
USER_RESPONSE=$(curl -s -H "Authorization: Bearer $TOKEN" "$API_URL/user")
echo "User data: $USER_RESPONSE"

echo "✅ All tests completed successfully!" 