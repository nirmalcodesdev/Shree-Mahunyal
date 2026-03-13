// Quick API test script
const http = require('http');

function testAPI() {
  console.log('Testing API endpoints...\n');
  
  // Test health check
  const healthReq = http.get('http://localhost:5000/api/health', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log('✓ Health Check:', JSON.parse(data).message);
      testLogin();
    });
  });
  
  healthReq.on('error', (err) => {
    console.log('✗ Health check failed:', err.message);
    console.log('\nPlease start the backend server first with: npm run dev');
  });
}

function testLogin() {
  const loginData = JSON.stringify({
    email: 'admin@sms.edu.np',
    password: 'admin123'
  });
  
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': loginData.length
    }
  };
  
  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      const response = JSON.parse(data);
      if (response.success) {
        console.log('✓ Login successful!');
        console.log('  User:', response.data.user.name);
        console.log('  Role:', response.data.user.role);
        console.log('  Token:', response.data.accessToken.substring(0, 30) + '...');
        testGetStudents(response.data.accessToken);
      } else {
        console.log('✗ Login failed:', response.message);
      }
    });
  });
  
  req.on('error', (err) => console.log('✗ Login request failed:', err.message));
  req.write(loginData);
  req.end();
}

function testGetStudents(token) {
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/students?page=1&limit=5',
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  };
  
  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      const response = JSON.parse(data);
      if (response.success) {
        console.log('✓ Get Students successful!');
        console.log(`  Total students: ${response.data.meta.total}`);
        console.log(`  Students in response: ${response.data.data.length}`);
        console.log(`  First student: ${response.data.data[0]?.name || 'None'}`);
        console.log('\n✅ ALL TESTS PASSED! Backend integration working correctly.\n');
      } else {
        console.log('✗ Get students failed:', response.message);
      }
    });
  });
  
  req.on('error', (err) => console.log('✗ Get students failed:', err.message));
  req.end();
}

// Run tests
setTimeout(testAPI, 1000);
