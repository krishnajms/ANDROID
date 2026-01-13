#!/usr/bin/env python3
"""
Socket.IO Testing for Ludo King Backend
Tests real-time multiplayer functionality
"""

import socketio
import asyncio
import sys
import time

# Configuration
SOCKET_URL = "https://ludogame-app-1.preview.emergentagent.com"

class SocketIOTester:
    def __init__(self):
        self.sio = socketio.AsyncClient()
        self.connected = False
        self.events_received = []
        
    async def setup_events(self):
        """Setup event handlers"""
        
        @self.sio.event
        async def connect():
            print("✅ Socket.IO connected successfully")
            self.connected = True
            
        @self.sio.event
        async def disconnect():
            print("🔌 Socket.IO disconnected")
            self.connected = False
            
        @self.sio.event
        async def player_joined(data):
            print(f"📥 Received player_joined: {data}")
            self.events_received.append(("player_joined", data))
            
        @self.sio.event
        async def game_update(data):
            print(f"📥 Received game_update: {data}")
            self.events_received.append(("game_update", data))
            
        @self.sio.event
        async def game_started(data):
            print(f"📥 Received game_started: {data}")
            self.events_received.append(("game_started", data))

    async def test_connection(self):
        """Test basic Socket.IO connection"""
        try:
            print(f"🔌 Connecting to Socket.IO server at {SOCKET_URL}")
            await self.sio.connect(SOCKET_URL)
            
            # Wait a bit to ensure connection is established
            await asyncio.sleep(2)
            
            if self.connected:
                print("✅ Socket.IO connection test passed")
                return True
            else:
                print("❌ Socket.IO connection test failed")
                return False
                
        except Exception as e:
            print(f"❌ Socket.IO connection failed: {str(e)}")
            return False

    async def test_room_events(self):
        """Test room-related Socket.IO events"""
        if not self.connected:
            print("❌ Cannot test room events - not connected")
            return False
            
        try:
            # Test joining a game room
            test_room_id = "test-room-123"
            join_data = {
                "room_id": test_room_id,
                "player_id": "test-player-1",
                "username": "TestPlayer"
            }
            
            print(f"📤 Emitting join_game_room event: {join_data}")
            await self.sio.emit('join_game_room', join_data)
            
            # Wait for potential responses
            await asyncio.sleep(2)
            
            # Test game action
            action_data = {
                "room_id": test_room_id,
                "action": "roll_dice",
                "player_id": "test-player-1",
                "value": 6
            }
            
            print(f"📤 Emitting game_action event: {action_data}")
            await self.sio.emit('game_action', action_data)
            
            # Wait for potential responses
            await asyncio.sleep(2)
            
            # Test start game
            start_data = {
                "room_id": test_room_id,
                "host_id": "test-player-1"
            }
            
            print(f"📤 Emitting start_game event: {start_data}")
            await self.sio.emit('start_game', start_data)
            
            # Wait for potential responses
            await asyncio.sleep(2)
            
            print("✅ Socket.IO events test completed")
            return True
            
        except Exception as e:
            print(f"❌ Socket.IO events test failed: {str(e)}")
            return False

    async def run_tests(self):
        """Run all Socket.IO tests"""
        print("🎮 Starting Socket.IO Tests")
        print("=" * 40)
        
        await self.setup_events()
        
        # Test connection
        connection_success = await self.test_connection()
        
        if connection_success:
            # Test events
            events_success = await self.test_room_events()
            
            # Disconnect
            await self.sio.disconnect()
            
            print("=" * 40)
            print(f"📊 Events received: {len(self.events_received)}")
            for event_name, data in self.events_received:
                print(f"  - {event_name}: {data}")
            
            if connection_success and events_success:
                print("\n🎉 Socket.IO tests completed successfully!")
                return True
            else:
                print("\n❌ Some Socket.IO tests failed")
                return False
        else:
            print("\n❌ Socket.IO connection failed - skipping event tests")
            return False

async def main():
    """Main test runner"""
    tester = SocketIOTester()
    
    try:
        success = await tester.run_tests()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"💥 Test runner failed: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())