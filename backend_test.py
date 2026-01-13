#!/usr/bin/env python3
"""
Ludo King Backend API Testing Suite
Tests all authentication, profile, and game room endpoints
"""

import requests
import json
import sys
from typing import Dict, Any, Optional

# Configuration
BASE_URL = "https://ludogame-app-1.preview.emergentagent.com/api"
TIMEOUT = 30

class LudoBackendTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.auth_token = None
        self.user_data = None
        self.test_results = []
        
    def log_test(self, test_name: str, success: bool, details: str, response_data: Any = None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "details": details,
            "response_data": response_data
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {details}")
        if response_data and not success:
            print(f"   Response: {response_data}")
        print()

    def make_request(self, method: str, endpoint: str, data: Dict = None, headers: Dict = None) -> tuple:
        """Make HTTP request and return (success, response_data, status_code)"""
        url = f"{self.base_url}{endpoint}"
        
        default_headers = {"Content-Type": "application/json"}
        if headers:
            default_headers.update(headers)
            
        if self.auth_token and "Authorization" not in default_headers:
            default_headers["Authorization"] = f"Bearer {self.auth_token}"
        
        try:
            if method.upper() == "GET":
                response = requests.get(url, headers=default_headers, timeout=TIMEOUT)
            elif method.upper() == "POST":
                response = requests.post(url, json=data, headers=default_headers, timeout=TIMEOUT)
            else:
                return False, f"Unsupported method: {method}", 0
                
            return True, response.json() if response.content else {}, response.status_code
            
        except requests.exceptions.Timeout:
            return False, "Request timeout", 0
        except requests.exceptions.ConnectionError:
            return False, "Connection error - backend may be down", 0
        except requests.exceptions.RequestException as e:
            return False, f"Request error: {str(e)}", 0
        except json.JSONDecodeError:
            return False, f"Invalid JSON response: {response.text if 'response' in locals() else 'No response'}", response.status_code if 'response' in locals() else 0

    def test_guest_login(self):
        """Test guest login functionality"""
        test_data = {
            "username": "TestPlayer123"
        }
        
        success, response_data, status_code = self.make_request("POST", "/auth/guest", test_data)
        
        if not success:
            self.log_test("Guest Login", False, f"Request failed: {response_data}")
            return False
            
        if status_code != 200:
            self.log_test("Guest Login", False, f"Expected status 200, got {status_code}", response_data)
            return False
            
        # Validate response structure
        required_fields = ["access_token", "token_type", "user"]
        missing_fields = [field for field in required_fields if field not in response_data]
        
        if missing_fields:
            self.log_test("Guest Login", False, f"Missing fields: {missing_fields}", response_data)
            return False
            
        # Validate user data
        user = response_data.get("user", {})
        if not user.get("is_guest"):
            self.log_test("Guest Login", False, "User should be marked as guest", response_data)
            return False
            
        if user.get("username") != test_data["username"]:
            self.log_test("Guest Login", False, f"Username mismatch: expected {test_data['username']}, got {user.get('username')}", response_data)
            return False
            
        # Store auth token for subsequent tests
        self.auth_token = response_data["access_token"]
        self.user_data = user
        
        self.log_test("Guest Login", True, f"Successfully logged in as guest: {user.get('username')}")
        return True

    def test_user_signup(self):
        """Test user registration"""
        test_data = {
            "email": "testuser@ludoking.com",
            "password": "SecurePass123!",
            "username": "LudoMaster"
        }
        
        success, response_data, status_code = self.make_request("POST", "/auth/signup", test_data)
        
        if not success:
            self.log_test("User Signup", False, f"Request failed: {response_data}")
            return False
            
        if status_code == 400 and "already registered" in str(response_data):
            self.log_test("User Signup", True, "Email already registered (expected for repeated tests)")
            return True
            
        if status_code != 200:
            self.log_test("User Signup", False, f"Expected status 200, got {status_code}", response_data)
            return False
            
        # Validate response structure
        required_fields = ["access_token", "token_type", "user"]
        missing_fields = [field for field in required_fields if field not in response_data]
        
        if missing_fields:
            self.log_test("User Signup", False, f"Missing fields: {missing_fields}", response_data)
            return False
            
        user = response_data.get("user", {})
        if user.get("is_guest"):
            self.log_test("User Signup", False, "Regular user should not be marked as guest", response_data)
            return False
            
        self.log_test("User Signup", True, f"Successfully registered user: {user.get('username')}")
        return True

    def test_user_login(self):
        """Test user login"""
        test_data = {
            "email": "testuser@ludoking.com",
            "password": "SecurePass123!"
        }
        
        success, response_data, status_code = self.make_request("POST", "/auth/login", test_data)
        
        if not success:
            self.log_test("User Login", False, f"Request failed: {response_data}")
            return False
            
        if status_code != 200:
            self.log_test("User Login", False, f"Expected status 200, got {status_code}", response_data)
            return False
            
        # Validate response structure
        required_fields = ["access_token", "token_type", "user"]
        missing_fields = [field for field in required_fields if field not in response_data]
        
        if missing_fields:
            self.log_test("User Login", False, f"Missing fields: {missing_fields}", response_data)
            return False
            
        self.log_test("User Login", True, "Successfully logged in with email/password")
        return True

    def test_invalid_login(self):
        """Test login with invalid credentials"""
        test_data = {
            "email": "nonexistent@example.com",
            "password": "wrongpassword"
        }
        
        success, response_data, status_code = self.make_request("POST", "/auth/login", test_data)
        
        if not success:
            self.log_test("Invalid Login", False, f"Request failed: {response_data}")
            return False
            
        if status_code != 401:
            self.log_test("Invalid Login", False, f"Expected status 401 for invalid credentials, got {status_code}", response_data)
            return False
            
        self.log_test("Invalid Login", True, "Correctly rejected invalid credentials")
        return True

    def test_get_current_user(self):
        """Test getting current user info"""
        if not self.auth_token:
            self.log_test("Get Current User", False, "No auth token available")
            return False
            
        success, response_data, status_code = self.make_request("GET", "/auth/me")
        
        if not success:
            self.log_test("Get Current User", False, f"Request failed: {response_data}")
            return False
            
        if status_code != 200:
            self.log_test("Get Current User", False, f"Expected status 200, got {status_code}", response_data)
            return False
            
        # Validate user data structure
        required_fields = ["id", "username"]
        missing_fields = [field for field in required_fields if field not in response_data]
        
        if missing_fields:
            self.log_test("Get Current User", False, f"Missing fields: {missing_fields}", response_data)
            return False
            
        self.log_test("Get Current User", True, f"Retrieved user info: {response_data.get('username')}")
        return True

    def test_unauthorized_access(self):
        """Test accessing protected endpoint without token"""
        # Temporarily remove auth token
        temp_token = self.auth_token
        self.auth_token = None
        
        success, response_data, status_code = self.make_request("GET", "/auth/me")
        
        # Restore auth token
        self.auth_token = temp_token
        
        if not success:
            self.log_test("Unauthorized Access", False, f"Request failed: {response_data}")
            return False
            
        if status_code != 403:  # FastAPI HTTPBearer returns 403 for missing token
            self.log_test("Unauthorized Access", False, f"Expected status 403 for missing token, got {status_code}", response_data)
            return False
            
        self.log_test("Unauthorized Access", True, "Correctly rejected request without auth token")
        return True

    def test_profile_stats(self):
        """Test getting user profile stats"""
        if not self.auth_token:
            self.log_test("Profile Stats", False, "No auth token available")
            return False
            
        success, response_data, status_code = self.make_request("GET", "/profile/stats")
        
        if not success:
            self.log_test("Profile Stats", False, f"Request failed: {response_data}")
            return False
            
        if status_code != 200:
            self.log_test("Profile Stats", False, f"Expected status 200, got {status_code}", response_data)
            return False
            
        # Validate stats structure
        required_fields = ["total_games", "wins", "losses", "coins"]
        missing_fields = [field for field in required_fields if field not in response_data]
        
        if missing_fields:
            self.log_test("Profile Stats", False, f"Missing fields: {missing_fields}", response_data)
            return False
            
        # Validate data types
        for field in required_fields:
            if not isinstance(response_data[field], int):
                self.log_test("Profile Stats", False, f"Field {field} should be integer, got {type(response_data[field])}", response_data)
                return False
                
        self.log_test("Profile Stats", True, f"Retrieved stats: {response_data}")
        return True

    def test_create_room(self):
        """Test creating a game room"""
        if not self.auth_token:
            self.log_test("Create Room", False, "No auth token available")
            return False
            
        success, response_data, status_code = self.make_request("POST", "/rooms/create")
        
        if not success:
            self.log_test("Create Room", False, f"Request failed: {response_data}")
            return False
            
        if status_code != 200:
            self.log_test("Create Room", False, f"Expected status 200, got {status_code}", response_data)
            return False
            
        # Validate response structure
        required_fields = ["room_code", "room_id"]
        missing_fields = [field for field in required_fields if field not in response_data]
        
        if missing_fields:
            self.log_test("Create Room", False, f"Missing fields: {missing_fields}", response_data)
            return False
            
        room_code = response_data["room_code"]
        room_id = response_data["room_id"]
        
        if len(room_code) != 6:
            self.log_test("Create Room", False, f"Room code should be 6 characters, got {len(room_code)}", response_data)
            return False
            
        # Store for subsequent tests
        self.room_code = room_code
        self.room_id = room_id
        
        self.log_test("Create Room", True, f"Created room with code: {room_code}")
        return True

    def test_join_room(self):
        """Test joining a game room"""
        if not self.auth_token:
            self.log_test("Join Room", False, "No auth token available")
            return False
            
        if not hasattr(self, 'room_code'):
            self.log_test("Join Room", False, "No room code available (create room test may have failed)")
            return False
            
        success, response_data, status_code = self.make_request("POST", f"/rooms/join/{self.room_code}")
        
        if not success:
            self.log_test("Join Room", False, f"Request failed: {response_data}")
            return False
            
        if status_code != 200:
            self.log_test("Join Room", False, f"Expected status 200, got {status_code}", response_data)
            return False
            
        # Should indicate already joined since we're the host
        if response_data.get("already_joined"):
            self.log_test("Join Room", True, "Host correctly identified as already in room")
            return True
            
        # Or should return room_id and color for new join
        required_fields = ["room_id"]
        missing_fields = [field for field in required_fields if field not in response_data]
        
        if missing_fields:
            self.log_test("Join Room", False, f"Missing fields: {missing_fields}", response_data)
            return False
            
        self.log_test("Join Room", True, f"Joined room successfully: {response_data}")
        return True

    def test_get_room_details(self):
        """Test getting room details"""
        if not self.auth_token:
            self.log_test("Get Room Details", False, "No auth token available")
            return False
            
        if not hasattr(self, 'room_id'):
            self.log_test("Get Room Details", False, "No room ID available (create room test may have failed)")
            return False
            
        success, response_data, status_code = self.make_request("GET", f"/rooms/{self.room_id}")
        
        if not success:
            self.log_test("Get Room Details", False, f"Request failed: {response_data}")
            return False
            
        if status_code != 200:
            self.log_test("Get Room Details", False, f"Expected status 200, got {status_code}", response_data)
            return False
            
        # Validate room structure
        required_fields = ["id", "room_code", "host_id", "players", "status"]
        missing_fields = [field for field in required_fields if field not in response_data]
        
        if missing_fields:
            self.log_test("Get Room Details", False, f"Missing fields: {missing_fields}", response_data)
            return False
            
        if response_data["id"] != self.room_id:
            self.log_test("Get Room Details", False, f"Room ID mismatch: expected {self.room_id}, got {response_data['id']}", response_data)
            return False
            
        self.log_test("Get Room Details", True, f"Retrieved room details: {len(response_data['players'])} players")
        return True

    def test_join_nonexistent_room(self):
        """Test joining a non-existent room"""
        if not self.auth_token:
            self.log_test("Join Nonexistent Room", False, "No auth token available")
            return False
            
        fake_room_code = "FAKE99"
        success, response_data, status_code = self.make_request("POST", f"/rooms/join/{fake_room_code}")
        
        if not success:
            self.log_test("Join Nonexistent Room", False, f"Request failed: {response_data}")
            return False
            
        if status_code != 404:
            self.log_test("Join Nonexistent Room", False, f"Expected status 404 for nonexistent room, got {status_code}", response_data)
            return False
            
        self.log_test("Join Nonexistent Room", True, "Correctly rejected join to nonexistent room")
        return True

    def run_all_tests(self):
        """Run all backend tests"""
        print("🎮 Starting Ludo King Backend API Tests")
        print("=" * 50)
        print()
        
        # Test sequence
        tests = [
            ("Guest Login", self.test_guest_login),
            ("User Signup", self.test_user_signup),
            ("User Login", self.test_user_login),
            ("Invalid Login", self.test_invalid_login),
            ("Get Current User", self.test_get_current_user),
            ("Unauthorized Access", self.test_unauthorized_access),
            ("Profile Stats", self.test_profile_stats),
            ("Create Room", self.test_create_room),
            ("Join Room", self.test_join_room),
            ("Get Room Details", self.test_get_room_details),
            ("Join Nonexistent Room", self.test_join_nonexistent_room),
        ]
        
        passed = 0
        failed = 0
        
        for test_name, test_func in tests:
            try:
                if test_func():
                    passed += 1
                else:
                    failed += 1
            except Exception as e:
                self.log_test(test_name, False, f"Test threw exception: {str(e)}")
                failed += 1
        
        print("=" * 50)
        print(f"🎯 Test Results: {passed} passed, {failed} failed")
        
        if failed > 0:
            print("\n❌ Failed Tests:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"  - {result['test']}: {result['details']}")
        
        return failed == 0

def main():
    """Main test runner"""
    tester = LudoBackendTester()
    
    print(f"Testing backend at: {BASE_URL}")
    print()
    
    success = tester.run_all_tests()
    
    if success:
        print("\n🎉 All tests passed! Backend is working correctly.")
        sys.exit(0)
    else:
        print("\n💥 Some tests failed. Check the details above.")
        sys.exit(1)

if __name__ == "__main__":
    main()