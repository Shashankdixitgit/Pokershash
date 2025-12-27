import requests
import sys
import time
from datetime import datetime

class AIStepTester:
    def __init__(self, base_url="https://hold-em-coach.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.game_id = None
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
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

    def test_difficulty_levels(self):
        """Test different AI difficulty levels"""
        difficulties = ["learner", "casual", "pro", "royal"]
        
        for difficulty in difficulties:
            print(f"\n--- Testing {difficulty} difficulty ---")
            
            game_settings = {
                "settings": {
                    "table_size": 4,
                    "starting_chips": 1000,
                    "small_blind": 10,
                    "big_blind": 20,
                    "show_probabilities": True,
                    "show_coaching": True,
                    "ai_difficulty": difficulty
                }
            }
            
            success, response = self.run_test(
                f"Create Game ({difficulty})",
                "POST",
                "game/create",
                200,
                data=game_settings
            )
            
            if success and 'game_id' in response:
                game_id = response['game_id']
                print(f"Game ID: {game_id}")
                
                # Start hand
                success, response = self.run_test(
                    f"Start Hand ({difficulty})",
                    "POST",
                    f"game/{game_id}/start",
                    200
                )
                
                if success and 'game' in response:
                    game = response['game']
                    print(f"Hand started - Phase: {game.get('phase', 'unknown')}")
                    print(f"AI Difficulty: {game.get('ai_difficulty', 'unknown')}")
                    
                    # Test AI step endpoint
                    self.test_ai_step_endpoint(game_id, difficulty)
                else:
                    print(f"❌ Failed to start hand for {difficulty}")
                    return False
            else:
                print(f"❌ Failed to create game for {difficulty}")
                return False
        
        return True

    def test_ai_step_endpoint(self, game_id, difficulty):
        """Test the new AI step endpoint"""
        print(f"\n🤖 Testing AI step endpoint for {difficulty} difficulty...")
        
        step_count = 0
        max_steps = 10  # Prevent infinite loop
        
        while step_count < max_steps:
            success, response = self.run_test(
                f"AI Step {step_count + 1}",
                "POST",
                f"game/{game_id}/ai-step",
                200
            )
            
            if not success:
                break
                
            action_taken = response.get('action_taken')
            is_human_turn = response.get('is_human_turn', False)
            phase_changed = response.get('phase_changed', False)
            game = response.get('game', {})
            
            print(f"  Step {step_count + 1}:")
            if action_taken:
                print(f"    Action: {action_taken['player_name']} {action_taken['action']} ${action_taken.get('amount', 0)}")
            print(f"    Phase: {game.get('phase', 'unknown')}")
            print(f"    Human turn: {is_human_turn}")
            print(f"    Phase changed: {phase_changed}")
            
            # If it's human turn or game ended, stop
            if is_human_turn or game.get('phase') in ['showdown', 'finished']:
                print(f"  Stopping - {'Human turn' if is_human_turn else 'Game ended'}")
                break
                
            step_count += 1
            time.sleep(0.1)  # Small delay between steps
        
        print(f"  Completed {step_count} AI steps")
        return True

    def test_community_cards_progression(self):
        """Test community cards reveal through phases"""
        print(f"\n🃏 Testing community cards progression...")
        
        game_settings = {
            "settings": {
                "table_size": 6,
                "starting_chips": 1000,
                "small_blind": 10,
                "big_blind": 20,
                "show_probabilities": True,
                "show_coaching": True,
                "ai_difficulty": "casual"
            }
        }
        
        success, response = self.run_test(
            "Create Game for Cards Test",
            "POST",
            "game/create",
            200,
            data=game_settings
        )
        
        if not success or 'game_id' not in response:
            return False
            
        game_id = response['game_id']
        
        # Start hand
        success, response = self.run_test(
            "Start Hand for Cards Test",
            "POST",
            f"game/{game_id}/start",
            200
        )
        
        if success and 'game' in response:
            game = response['game']
            phase = game.get('phase', 'unknown')
            community_cards = game.get('community_cards', [])
            
            print(f"Phase: {phase}")
            print(f"Community cards count: {len(community_cards)}")
            
            # Expected cards by phase
            expected_cards = {
                'preflop': 0,
                'flop': 3,
                'turn': 4,
                'river': 5
            }
            
            expected = expected_cards.get(phase, 0)
            if len(community_cards) == expected:
                print(f"✅ Correct number of community cards for {phase}: {len(community_cards)}")
                return True
            else:
                print(f"❌ Wrong number of community cards for {phase}: expected {expected}, got {len(community_cards)}")
                return False
        
        return False

def main():
    print("🃏 Starting AI Step and Features Tests...")
    print("=" * 60)
    
    tester = AIStepTester()
    
    # Test difficulty levels
    if not tester.test_difficulty_levels():
        print("❌ Difficulty levels test failed")
        return 1
    
    # Test community cards progression
    if not tester.test_community_cards_progression():
        print("❌ Community cards progression test failed")
        return 1
    
    print("\n" + "=" * 60)
    print(f"📊 Tests Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All AI step tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())