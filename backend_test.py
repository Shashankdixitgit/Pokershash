import requests
import sys
import json
from datetime import datetime

class PokerAPITester:
    def __init__(self, base_url="https://hold-em-coach.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.game_id = None
        self.user_id = "test-user-123"
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    print(f"Response: {response.text}")
                except:
                    pass

            return success, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_create_game(self):
        """Test game creation"""
        game_settings = {
            "settings": {
                "table_size": 6,
                "starting_chips": 1000,
                "small_blind": 10,
                "big_blind": 20,
                "show_probabilities": True,
                "show_coaching": True,
                "ai_difficulty": "adaptive"
            }
        }
        
        success, response = self.run_test(
            "Create Game",
            "POST",
            "game/create",
            200,
            data=game_settings
        )
        
        if success and 'game_id' in response:
            self.game_id = response['game_id']
            print(f"Game ID: {self.game_id}")
            return True
        return False

    def test_get_game(self):
        """Test getting game state"""
        if not self.game_id:
            print("❌ No game ID available")
            return False
            
        success, response = self.run_test(
            "Get Game State",
            "GET",
            f"game/{self.game_id}",
            200
        )
        
        if success and 'game' in response:
            print(f"Game phase: {response['game'].get('phase', 'unknown')}")
            return True
        return False

    def test_start_hand(self):
        """Test starting a hand"""
        if not self.game_id:
            print("❌ No game ID available")
            return False
            
        success, response = self.run_test(
            "Start Hand",
            "POST",
            f"game/{self.game_id}/start",
            200
        )
        
        if success and 'game' in response:
            game = response['game']
            print(f"Hand started - Phase: {game.get('phase', 'unknown')}")
            print(f"Pot: ${game.get('pot', 0)}")
            return True
        return False

    def test_get_probabilities(self):
        """Test getting hand probabilities"""
        if not self.game_id:
            print("❌ No game ID available")
            return False
            
        success, response = self.run_test(
            "Get Probabilities",
            "GET",
            f"game/{self.game_id}/probabilities",
            200
        )
        
        if success and 'probabilities' in response:
            probs = response['probabilities']
            print(f"Found {len(probs)} probability entries")
            # Check for all 10 hand types
            hand_types = [p['hand_name'] for p in probs]
            expected_hands = ["Royal Flush", "Straight Flush", "Four of a Kind", "Full House", 
                            "Flush", "Straight", "Three of a Kind", "Two Pair", "One Pair", "High Card"]
            
            all_hands_present = all(hand in hand_types for hand in expected_hands)
            if all_hands_present:
                print("✅ All 10 hand types present in probabilities")
                return True
            else:
                print(f"❌ Missing hand types. Found: {hand_types}")
        return False

    def test_player_action(self):
        """Test player action (fold)"""
        if not self.game_id:
            print("❌ No game ID available")
            return False
            
        action_data = {
            "game_id": self.game_id,
            "action": "fold",
            "amount": 0
        }
        
        success, response = self.run_test(
            "Player Action (Fold)",
            "POST",
            "game/action",
            200,
            data=action_data
        )
        
        if success and 'game' in response:
            print(f"Action processed - Phase: {response['game'].get('phase', 'unknown')}")
            return True
        return False

    def test_coaching_insight(self):
        """Test AI coaching"""
        if not self.game_id:
            print("❌ No game ID available")
            return False
            
        success, response = self.run_test(
            "Get Coaching Insight",
            "POST",
            f"game/{self.game_id}/coaching",
            200
        )
        
        if success:
            insight = response.get('insight')
            if insight:
                print(f"Coaching insight received: {insight.get('message', 'No message')[:50]}...")
            else:
                print("No coaching insight available (expected for non-finished hands)")
            return True
        return False

    def test_user_stats(self):
        """Test user stats endpoints"""
        # Get stats
        success, response = self.run_test(
            "Get User Stats",
            "GET",
            f"stats/{self.user_id}",
            200
        )
        
        if not success:
            return False
            
        # Update stats
        success, response = self.run_test(
            "Update User Stats",
            "POST",
            f"stats/{self.user_id}/update?won=true&pot_size=100&hand_strength=Full House",
            200
        )
        
        return success

    def test_hand_history(self):
        """Test hand history endpoints"""
        success, response = self.run_test(
            "Get Hand History",
            "GET",
            f"history/{self.user_id}",
            200
        )
        
        if success and 'history' in response:
            print(f"Found {len(response['history'])} history entries")
            return True
        return False

def main():
    print("🃏 Starting Poker API Tests...")
    print("=" * 50)
    
    tester = PokerAPITester()
    
    # Run all tests
    tests = [
        tester.test_root_endpoint,
        tester.test_create_game,
        tester.test_get_game,
        tester.test_start_hand,
        tester.test_get_probabilities,
        tester.test_player_action,
        tester.test_coaching_insight,
        tester.test_user_stats,
        tester.test_hand_history,
    ]
    
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test failed with exception: {e}")
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Tests Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())