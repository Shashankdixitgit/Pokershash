from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import random
from enum import Enum
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Card and Hand definitions
SUITS = ['hearts', 'diamonds', 'clubs', 'spades']
RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']
RANK_VALUES = {r: i for i, r in enumerate(RANKS)}

class GamePhase(str, Enum):
    WAITING = "waiting"
    PREFLOP = "preflop"
    FLOP = "flop"
    TURN = "turn"
    RIVER = "river"
    SHOWDOWN = "showdown"
    FINISHED = "finished"

class PlayerAction(str, Enum):
    FOLD = "fold"
    CHECK = "check"
    CALL = "call"
    RAISE = "raise"
    ALL_IN = "all_in"

# Pydantic Models
class Card(BaseModel):
    suit: str
    rank: str

class Player(BaseModel):
    id: str
    name: str
    chips: int = 1000
    cards: List[Card] = []
    is_human: bool = False
    is_active: bool = True
    current_bet: int = 0
    has_acted: bool = False
    is_all_in: bool = False
    position: int = 0
    # AI Personality traits
    personality: str = "balanced"  # tight-passive, tight-aggressive, loose-passive, loose-aggressive, balanced
    aggression: float = 0.5  # 0-1 scale
    tightness: float = 0.5  # 0-1 scale (higher = plays fewer hands)
    # AI Tells/Patterns for learning
    tell_pattern: str = ""  # e.g., "bets_big_with_draws", "slowplays_monsters"
    bluff_frequency: float = 0.2
    # Stats for pattern recognition
    hands_played: int = 0
    times_raised: int = 0
    times_called: int = 0
    times_folded: int = 0
    showdown_wins: int = 0

class GameState(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    players: List[Player] = []
    community_cards: List[Card] = []
    pot: int = 0
    current_bet: int = 0
    phase: GamePhase = GamePhase.WAITING
    current_player_index: int = 0
    dealer_index: int = 0
    small_blind: int = 10
    big_blind: int = 20
    deck: List[Card] = []
    winner_id: Optional[str] = None
    winner_hand: Optional[str] = None
    hand_number: int = 1
    last_action: Optional[str] = None
    game_log: List[str] = []
    ai_difficulty: str = "casual"  # Store difficulty setting
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    # Hand replay data
    hand_history: List[Dict[str, Any]] = []  # Stores each action for replay

class GameSettings(BaseModel):
    table_size: int = 6
    starting_chips: int = 1000
    small_blind: int = 10
    big_blind: int = 20
    show_probabilities: bool = True
    show_coaching: bool = True
    ai_difficulty: str = "casual"  # learner, casual, pro, royal

# Difficulty modifiers for AI behavior
DIFFICULTY_MODIFIERS = {
    "learner": {
        "fold_threshold": 0.6,   # More likely to fold
        "bluff_multiplier": 0.3,  # Less bluffing
        "aggression_multiplier": 0.5,
        "tightness_bonus": 0.2,  # Plays tighter
    },
    "casual": {
        "fold_threshold": 0.4,
        "bluff_multiplier": 0.7,
        "aggression_multiplier": 0.8,
        "tightness_bonus": 0.0,
    },
    "pro": {
        "fold_threshold": 0.2,   # Rarely folds without reason
        "bluff_multiplier": 1.2,
        "aggression_multiplier": 1.2,
        "tightness_bonus": -0.1,  # Plays looser
    },
    "royal": {
        "fold_threshold": 0.1,   # Almost never folds
        "bluff_multiplier": 1.5,
        "aggression_multiplier": 1.5,
        "tightness_bonus": -0.2,
    }
}

class CreateGameRequest(BaseModel):
    settings: GameSettings

class PlayerActionRequest(BaseModel):
    game_id: str
    action: PlayerAction
    amount: Optional[int] = 0

class HandProbability(BaseModel):
    hand_name: str
    probability: float
    is_possible: bool

class CoachingInsight(BaseModel):
    message: str
    decision_quality: str

class UserStats(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    total_hands: int = 0
    hands_won: int = 0
    total_chips_won: int = 0
    total_chips_lost: int = 0
    best_hand: Optional[str] = None
    biggest_pot: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class HandHistory(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    hand_number: int
    player_cards: List[Card]
    community_cards: List[Card]
    result: str
    pot_size: int
    hand_strength: Optional[str] = None
    coaching_insight: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Poker Logic Functions
def create_deck() -> List[Card]:
    deck = [Card(suit=s, rank=r) for s in SUITS for r in RANKS]
    random.shuffle(deck)
    return deck

def deal_cards(deck: List[Card], count: int) -> List[Card]:
    cards = deck[:count]
    del deck[:count]
    return cards

def evaluate_hand(cards: List[Card]) -> tuple:
    """Evaluate a poker hand and return (rank, tiebreaker, hand_name)"""
    if len(cards) < 5:
        return (0, [], "High Card")
    
    # Get all 5-card combinations
    from itertools import combinations
    best_rank = (0, [], "High Card")
    
    for combo in combinations(cards, 5):
        rank = evaluate_five_cards(list(combo))
        if rank[0] > best_rank[0] or (rank[0] == best_rank[0] and rank[1] > best_rank[1]):
            best_rank = rank
    
    return best_rank

def evaluate_five_cards(cards: List[Card]) -> tuple:
    """Evaluate exactly 5 cards"""
    ranks = sorted([RANK_VALUES[c.rank] for c in cards], reverse=True)
    suits = [c.suit for c in cards]
    
    is_flush = len(set(suits)) == 1
    is_straight = (max(ranks) - min(ranks) == 4 and len(set(ranks)) == 5) or ranks == [12, 3, 2, 1, 0]
    
    rank_counts = {}
    for r in ranks:
        rank_counts[r] = rank_counts.get(r, 0) + 1
    
    counts = sorted(rank_counts.values(), reverse=True)
    
    # Royal Flush
    if is_flush and is_straight and 12 in ranks and 11 in ranks:
        return (10, ranks, "Royal Flush")
    
    # Straight Flush
    if is_flush and is_straight:
        return (9, ranks, "Straight Flush")
    
    # Four of a Kind
    if counts == [4, 1]:
        quad = [r for r, c in rank_counts.items() if c == 4][0]
        kicker = [r for r, c in rank_counts.items() if c == 1][0]
        return (8, [quad, kicker], "Four of a Kind")
    
    # Full House
    if counts == [3, 2]:
        trips = [r for r, c in rank_counts.items() if c == 3][0]
        pair = [r for r, c in rank_counts.items() if c == 2][0]
        return (7, [trips, pair], "Full House")
    
    # Flush
    if is_flush:
        return (6, ranks, "Flush")
    
    # Straight
    if is_straight:
        return (5, ranks, "Straight")
    
    # Three of a Kind
    if counts == [3, 1, 1]:
        trips = [r for r, c in rank_counts.items() if c == 3][0]
        kickers = sorted([r for r, c in rank_counts.items() if c == 1], reverse=True)
        return (4, [trips] + kickers, "Three of a Kind")
    
    # Two Pair
    if counts == [2, 2, 1]:
        pairs = sorted([r for r, c in rank_counts.items() if c == 2], reverse=True)
        kicker = [r for r, c in rank_counts.items() if c == 1][0]
        return (3, pairs + [kicker], "Two Pair")
    
    # One Pair
    if counts == [2, 1, 1, 1]:
        pair = [r for r, c in rank_counts.items() if c == 2][0]
        kickers = sorted([r for r, c in rank_counts.items() if c == 1], reverse=True)
        return (2, [pair] + kickers, "One Pair")
    
    # High Card
    return (1, ranks, "High Card")

def calculate_hand_probabilities(hole_cards: List[Card], community_cards: List[Card]) -> List[HandProbability]:
    """Calculate probabilities for each hand type using Monte Carlo simulation"""
    if not hole_cards:
        return get_default_probabilities()
    
    hand_counts = {
        "Royal Flush": 0,
        "Straight Flush": 0,
        "Four of a Kind": 0,
        "Full House": 0,
        "Flush": 0,
        "Straight": 0,
        "Three of a Kind": 0,
        "Two Pair": 0,
        "One Pair": 0,
        "High Card": 0
    }
    
    known_cards = set((c.suit, c.rank) for c in hole_cards + community_cards)
    remaining_deck = [Card(suit=s, rank=r) for s in SUITS for r in RANKS if (s, r) not in known_cards]
    
    cards_needed = 5 - len(community_cards)
    simulations = 500
    
    for _ in range(simulations):
        random.shuffle(remaining_deck)
        simulated_community = community_cards + remaining_deck[:cards_needed]
        all_cards = hole_cards + simulated_community
        _, _, hand_name = evaluate_hand(all_cards)
        hand_counts[hand_name] += 1
    
    probabilities = []
    hand_order = ["Royal Flush", "Straight Flush", "Four of a Kind", "Full House", 
                  "Flush", "Straight", "Three of a Kind", "Two Pair", "One Pair", "High Card"]
    
    for hand_name in hand_order:
        prob = round((hand_counts[hand_name] / simulations) * 100)
        probabilities.append(HandProbability(
            hand_name=hand_name,
            probability=prob,
            is_possible=prob > 0
        ))
    
    return probabilities

def get_default_probabilities() -> List[HandProbability]:
    hand_order = ["Royal Flush", "Straight Flush", "Four of a Kind", "Full House", 
                  "Flush", "Straight", "Three of a Kind", "Two Pair", "One Pair", "High Card"]
    return [HandProbability(hand_name=h, probability=0, is_possible=True) for h in hand_order]

# AI Personality definitions
AI_PERSONALITIES = {
    "tight-aggressive": {
        "name": "TAG",
        "tightness": 0.7,  # Plays fewer hands
        "aggression": 0.8,  # But bets/raises when playing
        "bluff_frequency": 0.15,
        "tell": "raises_only_with_strong_hands",
        "description": "Plays few hands but bets aggressively"
    },
    "loose-aggressive": {
        "name": "LAG",
        "tightness": 0.3,
        "aggression": 0.8,
        "bluff_frequency": 0.35,
        "tell": "bets_big_often_bluffs",
        "description": "Plays many hands aggressively, bluffs often"
    },
    "tight-passive": {
        "name": "Rock",
        "tightness": 0.8,
        "aggression": 0.2,
        "bluff_frequency": 0.05,
        "tell": "only_bets_with_monsters",
        "description": "Very selective, rarely bluffs"
    },
    "loose-passive": {
        "name": "Calling Station",
        "tightness": 0.2,
        "aggression": 0.2,
        "bluff_frequency": 0.1,
        "tell": "calls_everything_rarely_raises",
        "description": "Calls a lot, rarely folds or raises"
    },
    "balanced": {
        "name": "Balanced",
        "tightness": 0.5,
        "aggression": 0.5,
        "bluff_frequency": 0.2,
        "tell": "unpredictable_mixed_strategy",
        "description": "Well-rounded, hard to read"
    }
}

AI_NAMES = [
    ("Alex", "tight-aggressive"),
    ("Jordan", "loose-aggressive"),
    ("Taylor", "tight-passive"),
    ("Morgan", "loose-passive"),
    ("Casey", "balanced"),
    ("Riley", "tight-aggressive"),
    ("Quinn", "loose-aggressive"),
    ("Avery", "balanced")
]

def get_ai_action(player: Player, game: GameState) -> tuple:
    """Determine AI player action based on personality, hand strength, game state, and difficulty"""
    all_cards = player.cards + game.community_cards
    hand_rank, _, _ = evaluate_hand(all_cards) if len(all_cards) >= 2 else (0, [], "")
    
    call_amount = game.current_bet - player.current_bet
    pot_odds = call_amount / (game.pot + call_amount + 1) if (game.pot + call_amount) > 0 else 0
    
    # Get difficulty modifiers
    difficulty = DIFFICULTY_MODIFIERS.get(game.ai_difficulty, DIFFICULTY_MODIFIERS["casual"])
    fold_threshold = difficulty["fold_threshold"]
    bluff_mult = difficulty["bluff_multiplier"]
    aggression_mult = difficulty["aggression_multiplier"]
    tightness_bonus = difficulty["tightness_bonus"]
    
    # Get personality modifiers adjusted by difficulty
    tightness = min(1.0, max(0.0, player.tightness + tightness_bonus))
    aggression_mod = min(1.0, player.aggression * aggression_mult)
    bluff_freq = player.bluff_frequency * bluff_mult
    
    # Calculate hand strength for preflop (hole cards only)
    preflop_strength = 0
    if len(player.cards) == 2:
        c1, c2 = player.cards
        r1, r2 = RANK_VALUES[c1.rank], RANK_VALUES[c2.rank]
        suited = c1.suit == c2.suit
        
        if r1 == r2 and r1 >= 10:  # High pairs
            preflop_strength = 10
        elif r1 == r2 and r1 >= 7:  # Medium pairs
            preflop_strength = 7
        elif r1 == r2:  # Low pairs
            preflop_strength = 5
        elif (r1 >= 11 and r2 >= 11):  # Two high cards
            preflop_strength = 6 + (1 if suited else 0)
        elif (r1 == 12 and r2 >= 9) or (r2 == 12 and r1 >= 9):  # Ace + high
            preflop_strength = 5 + (1 if suited else 0)
        elif suited and abs(r1 - r2) <= 2:  # Suited connectors
            preflop_strength = 4
        elif r1 >= 9 or r2 >= 9:  # One high card
            preflop_strength = 3
        else:
            preflop_strength = 1
    
    # Tightness affects minimum hand strength to play
    min_strength_to_play = int(tightness * 5)  # 0-5 range
    
    # Randomness factor
    rand = random.random()
    
    # Personality-based tells/patterns
    tell_action = None
    if player.tell_pattern == "raises_only_with_strong_hands":
        # TAG: Only raise with strong hands, but do it consistently
        if hand_rank >= 5 or preflop_strength >= 8:
            tell_action = "raise"
    elif player.tell_pattern == "bets_big_often_bluffs":
        # LAG: Bets big regardless of hand
        if rand < bluff_freq or hand_rank >= 3:
            tell_action = "raise"
    elif player.tell_pattern == "only_bets_with_monsters":
        # Rock: Only bets with monsters
        if hand_rank >= 7:
            tell_action = "raise"
    elif player.tell_pattern == "calls_everything_rarely_raises":
        # Calling Station: Almost never raises
        tell_action = "call"
    
    # Monster hands (Full House+) - Always play aggressively
    if hand_rank >= 7:
        # Personality affects slowplay vs fastplay
        if player.tell_pattern == "only_bets_with_monsters":
            # Rock's tell: always bets big with monsters
            raise_amount = min(int(game.pot * 0.9), player.chips)
            return (PlayerAction.RAISE, max(raise_amount, game.big_blind * 4))
        elif rand < (0.6 + aggression_mod * 0.3):
            raise_amount = min(int(game.pot * (0.5 + aggression_mod * 0.4)), player.chips)
            return (PlayerAction.RAISE, max(raise_amount, game.big_blind * 3))
        return (PlayerAction.CALL, call_amount)
    
    # Strong hands (Straight, Flush) - Play aggressively
    elif hand_rank >= 5:
        if call_amount == 0:
            if rand < (0.5 + aggression_mod * 0.4):
                raise_amount = min(int(game.pot * (0.4 + aggression_mod * 0.3)), player.chips)
                return (PlayerAction.RAISE, max(raise_amount, game.big_blind * 2))
            return (PlayerAction.CHECK, 0)
        elif rand < (0.6 + aggression_mod * 0.3):
            if rand < aggression_mod * 0.5:
                raise_amount = min(int(game.pot * 0.5), player.chips)
                return (PlayerAction.RAISE, max(raise_amount, call_amount + game.big_blind))
            return (PlayerAction.CALL, call_amount)
        return (PlayerAction.CALL, call_amount)
    
    # Medium hands (Three of a Kind, Two Pair)
    elif hand_rank >= 3 or (len(game.community_cards) == 0 and preflop_strength >= 7):
        if tell_action == "call":  # Calling station
            if call_amount > 0:
                return (PlayerAction.CALL, call_amount)
            return (PlayerAction.CHECK, 0)
            
        if call_amount == 0:
            if rand < (0.3 + aggression_mod * 0.4):
                raise_amount = game.big_blind * random.randint(2, 4)
                return (PlayerAction.RAISE, min(raise_amount, player.chips))
            return (PlayerAction.CHECK, 0)
        elif call_amount <= game.pot * 0.5:
            if rand < (0.5 + (1 - tightness) * 0.4):
                return (PlayerAction.CALL, call_amount)
            elif rand < aggression_mod * 0.6:
                raise_amount = call_amount + game.big_blind * 2
                return (PlayerAction.RAISE, min(raise_amount, player.chips))
        elif rand < (0.3 + (1 - tightness) * 0.3):
            return (PlayerAction.CALL, call_amount)
        return (PlayerAction.FOLD, 0)
    
    # Decent hands (One Pair, good preflop)
    elif hand_rank >= 2 or (len(game.community_cards) == 0 and preflop_strength >= max(3, min_strength_to_play)):
        if tell_action == "call":  # Calling station
            if call_amount > 0 and call_amount <= player.chips:
                return (PlayerAction.CALL, call_amount)
            return (PlayerAction.CHECK, 0)
            
        if call_amount == 0:
            if rand < aggression_mod * 0.5:
                raise_amount = game.big_blind * random.randint(2, 3)
                return (PlayerAction.RAISE, min(raise_amount, player.chips))
            return (PlayerAction.CHECK, 0)
        elif call_amount <= game.big_blind * 3:
            if rand < (0.5 + (1 - tightness) * 0.4):
                return (PlayerAction.CALL, call_amount)
        elif call_amount <= game.pot * 0.4:
            if rand < (0.3 + (1 - tightness) * 0.3):
                return (PlayerAction.CALL, call_amount)
        elif rand < 0.15 * (1 - tightness):
            return (PlayerAction.CALL, call_amount)
        return (PlayerAction.FOLD, 0)
    
    # Weak hands - check tightness, difficulty, and bluff frequency
    else:
        # Tight players fold weak hands more (affected by difficulty)
        if preflop_strength < min_strength_to_play and len(game.community_cards) == 0:
            if call_amount > 0 and rand < fold_threshold:
                return (PlayerAction.FOLD, 0)
        
        if tell_action == "call":  # Calling station calls with anything
            if call_amount > 0 and call_amount <= game.big_blind * 4:
                return (PlayerAction.CALL, call_amount)
        
        if call_amount == 0:
            # Bluff based on personality and difficulty
            if rand < bluff_freq * aggression_mod:
                raise_amount = game.big_blind * random.randint(2, 3)
                return (PlayerAction.RAISE, min(raise_amount, player.chips))
            return (PlayerAction.CHECK, 0)
        # Difficulty affects fold decision on weak hands
        elif call_amount <= game.big_blind * 2:
            if rand > fold_threshold:  # Lower threshold = less folding
                return (PlayerAction.CALL, call_amount)
        elif call_amount <= game.big_blind * 4:
            if rand > fold_threshold * 1.2:
                return (PlayerAction.CALL, call_amount)
        elif rand < bluff_freq * 0.3:  # Rare bluff-call
            return (PlayerAction.CALL, call_amount)
        
        # Final fold decision based on difficulty
        if rand < fold_threshold:
            return (PlayerAction.FOLD, 0)
        return (PlayerAction.CALL, min(call_amount, player.chips))

# API Routes
@api_router.get("/")
async def root():
    return {"message": "Poker Learning Game API"}

@api_router.post("/game/create")
async def create_game(request: CreateGameRequest):
    settings = request.settings
    
    # Create deck
    deck = create_deck()
    
    # Create players
    players = []
    
    # Human player
    human_player = Player(
        id=str(uuid.uuid4()),
        name="You",
        chips=settings.starting_chips,
        is_human=True,
        position=0
    )
    players.append(human_player)
    
    # AI players with personalities
    ai_selections = random.sample(AI_NAMES, settings.table_size - 1)
    for i, (name, personality_type) in enumerate(ai_selections):
        personality = AI_PERSONALITIES[personality_type]
        ai_player = Player(
            id=str(uuid.uuid4()),
            name=name,
            chips=settings.starting_chips,
            is_human=False,
            position=i + 1,
            personality=personality_type,
            aggression=personality["aggression"] + random.uniform(-0.1, 0.1),  # Slight variation
            tightness=personality["tightness"] + random.uniform(-0.1, 0.1),
            bluff_frequency=personality["bluff_frequency"],
            tell_pattern=personality["tell"]
        )
        players.append(ai_player)
    
    game = GameState(
        players=players,
        deck=deck,
        small_blind=settings.small_blind,
        big_blind=settings.big_blind,
        ai_difficulty=settings.ai_difficulty,
        phase=GamePhase.WAITING
    )
    
    # Save to database
    game_dict = game.model_dump()
    game_dict['created_at'] = game_dict['created_at'].isoformat()
    await db.games.insert_one(game_dict)
    
    return {"game_id": game.id, "players": [p.model_dump() for p in players]}

@api_router.post("/game/{game_id}/start")
async def start_hand(game_id: str):
    game_doc = await db.games.find_one({"id": game_id}, {"_id": 0})
    if not game_doc:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = GameState(**game_doc)
    
    # Reset for new hand
    game.deck = create_deck()
    game.community_cards = []
    game.pot = 0
    game.current_bet = 0
    game.winner_id = None
    game.winner_hand = None
    game.game_log = []
    
    # Reset players
    active_players = [p for p in game.players if p.chips > 0]
    if len(active_players) < 2:
        raise HTTPException(status_code=400, detail="Not enough players with chips")
    
    for player in game.players:
        player.cards = []
        player.is_active = player.chips > 0
        player.current_bet = 0
        player.has_acted = False
        player.is_all_in = False
    
    # Move dealer
    game.dealer_index = (game.dealer_index + 1) % len(game.players)
    while not game.players[game.dealer_index].is_active:
        game.dealer_index = (game.dealer_index + 1) % len(game.players)
    
    # Post blinds
    sb_index = (game.dealer_index + 1) % len(game.players)
    while not game.players[sb_index].is_active:
        sb_index = (sb_index + 1) % len(game.players)
    
    bb_index = (sb_index + 1) % len(game.players)
    while not game.players[bb_index].is_active:
        bb_index = (bb_index + 1) % len(game.players)
    
    sb_player = game.players[sb_index]
    bb_player = game.players[bb_index]
    
    sb_amount = min(game.small_blind, sb_player.chips)
    bb_amount = min(game.big_blind, bb_player.chips)
    
    sb_player.chips -= sb_amount
    sb_player.current_bet = sb_amount
    bb_player.chips -= bb_amount
    bb_player.current_bet = bb_amount
    
    game.pot = sb_amount + bb_amount
    game.current_bet = bb_amount
    
    game.game_log.append(f"{sb_player.name} posts small blind ${sb_amount}")
    game.game_log.append(f"{bb_player.name} posts big blind ${bb_amount}")
    
    # Deal hole cards
    for player in game.players:
        if player.is_active:
            player.cards = deal_cards(game.deck, 2)
    
    # Set first to act (after big blind)
    game.current_player_index = (bb_index + 1) % len(game.players)
    while not game.players[game.current_player_index].is_active:
        game.current_player_index = (game.current_player_index + 1) % len(game.players)
    
    game.phase = GamePhase.PREFLOP
    game.hand_number += 1
    
    # Process AI actions until human's turn
    game = await process_ai_turns(game)
    
    # Update database
    game_dict = game.model_dump()
    game_dict['created_at'] = game_dict['created_at'].isoformat()
    await db.games.update_one({"id": game_id}, {"$set": game_dict})
    
    # Calculate probabilities for human player
    human_player = next((p for p in game.players if p.is_human), None)
    probabilities = calculate_hand_probabilities(human_player.cards if human_player else [], game.community_cards)
    
    return {
        "game": game.model_dump(),
        "probabilities": [p.model_dump() for p in probabilities]
    }

@api_router.post("/game/action")
async def player_action(request: PlayerActionRequest):
    game_doc = await db.games.find_one({"id": request.game_id}, {"_id": 0})
    if not game_doc:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = GameState(**game_doc)
    current_player = game.players[game.current_player_index]
    
    if not current_player.is_human:
        raise HTTPException(status_code=400, detail="Not player's turn")
    
    # Process action
    game = process_action(game, current_player, request.action, request.amount)
    
    # Process AI actions until human's turn or phase ends
    game = await process_ai_turns(game)
    
    # Update database
    game_dict = game.model_dump()
    game_dict['created_at'] = game_dict['created_at'].isoformat()
    await db.games.update_one({"id": request.game_id}, {"$set": game_dict})
    
    # Calculate probabilities
    human_player = next((p for p in game.players if p.is_human), None)
    probabilities = calculate_hand_probabilities(human_player.cards if human_player else [], game.community_cards)
    
    return {
        "game": game.model_dump(),
        "probabilities": [p.model_dump() for p in probabilities]
    }

def process_action(game: GameState, player: Player, action: PlayerAction, amount: int) -> GameState:
    call_amount = game.current_bet - player.current_bet
    
    if action == PlayerAction.FOLD:
        player.is_active = False
        game.game_log.append(f"{player.name} folds")
    
    elif action == PlayerAction.CHECK:
        if call_amount > 0:
            raise HTTPException(status_code=400, detail="Cannot check, must call or fold")
        game.game_log.append(f"{player.name} checks")
    
    elif action == PlayerAction.CALL:
        actual_call = min(call_amount, player.chips)
        player.chips -= actual_call
        player.current_bet += actual_call
        game.pot += actual_call
        if player.chips == 0:
            player.is_all_in = True
        game.game_log.append(f"{player.name} calls ${actual_call}")
    
    elif action == PlayerAction.RAISE:
        total_bet = max(amount, game.current_bet + game.big_blind)
        raise_amount = total_bet - player.current_bet
        actual_raise = min(raise_amount, player.chips)
        player.chips -= actual_raise
        player.current_bet += actual_raise
        game.pot += actual_raise
        game.current_bet = player.current_bet
        if player.chips == 0:
            player.is_all_in = True
        # Reset has_acted for other active players
        for p in game.players:
            if p.id != player.id and p.is_active and not p.is_all_in:
                p.has_acted = False
        game.game_log.append(f"{player.name} raises to ${player.current_bet}")
    
    player.has_acted = True
    game.last_action = f"{player.name}: {action.value}"
    
    # Move to next player or phase
    game = advance_game(game)
    
    return game

def advance_game(game: GameState) -> GameState:
    active_players = [p for p in game.players if p.is_active]
    
    # Check if only one player left
    if len(active_players) == 1:
        winner = active_players[0]
        winner.chips += game.pot
        game.winner_id = winner.id
        game.phase = GamePhase.FINISHED
        game.game_log.append(f"{winner.name} wins ${game.pot}!")
        return game
    
    # Check if betting round is complete
    players_to_act = [p for p in active_players if not p.has_acted and not p.is_all_in]
    all_bets_equal = all(p.current_bet == game.current_bet or p.is_all_in for p in active_players)
    
    if not players_to_act and all_bets_equal:
        # Move to next phase
        game = next_phase(game)
    else:
        # Move to next player
        game.current_player_index = (game.current_player_index + 1) % len(game.players)
        while not game.players[game.current_player_index].is_active or game.players[game.current_player_index].is_all_in:
            game.current_player_index = (game.current_player_index + 1) % len(game.players)
    
    return game

def next_phase(game: GameState) -> GameState:
    # Reset betting
    for player in game.players:
        player.current_bet = 0
        player.has_acted = False
    game.current_bet = 0
    
    # Deal community cards and advance phase
    if game.phase == GamePhase.PREFLOP:
        game.community_cards = deal_cards(game.deck, 3)
        game.phase = GamePhase.FLOP
        game.game_log.append(f"*** FLOP *** {format_cards(game.community_cards)}")
    
    elif game.phase == GamePhase.FLOP:
        game.community_cards.extend(deal_cards(game.deck, 1))
        game.phase = GamePhase.TURN
        game.game_log.append(f"*** TURN *** {format_cards(game.community_cards)}")
    
    elif game.phase == GamePhase.TURN:
        game.community_cards.extend(deal_cards(game.deck, 1))
        game.phase = GamePhase.RIVER
        game.game_log.append(f"*** RIVER *** {format_cards(game.community_cards)}")
    
    elif game.phase == GamePhase.RIVER:
        game = determine_winner(game)
        return game
    
    # Set first to act (after dealer)
    game.current_player_index = (game.dealer_index + 1) % len(game.players)
    while not game.players[game.current_player_index].is_active or game.players[game.current_player_index].is_all_in:
        game.current_player_index = (game.current_player_index + 1) % len(game.players)
        if game.current_player_index == game.dealer_index:
            break
    
    return game

def format_cards(cards: List[Card]) -> str:
    return " ".join([f"{c.rank}{c.suit[0].upper()}" for c in cards])

def determine_winner(game: GameState) -> GameState:
    active_players = [p for p in game.players if p.is_active]
    
    best_hand = None
    winners = []
    
    for player in active_players:
        all_cards = player.cards + game.community_cards
        hand_rank, tiebreaker, hand_name = evaluate_hand(all_cards)
        
        if best_hand is None or hand_rank > best_hand[0] or (hand_rank == best_hand[0] and tiebreaker > best_hand[1]):
            best_hand = (hand_rank, tiebreaker, hand_name)
            winners = [player]
        elif hand_rank == best_hand[0] and tiebreaker == best_hand[1]:
            winners.append(player)
    
    # Split pot among winners
    pot_share = game.pot // len(winners)
    for winner in winners:
        winner.chips += pot_share
    
    game.winner_id = winners[0].id
    game.winner_hand = best_hand[2]
    game.phase = GamePhase.SHOWDOWN
    
    if len(winners) == 1:
        game.game_log.append(f"{winners[0].name} wins ${game.pot} with {best_hand[2]}!")
    else:
        winner_names = ", ".join([w.name for w in winners])
        game.game_log.append(f"Split pot! {winner_names} each win ${pot_share} with {best_hand[2]}!")
    
    return game

async def process_ai_turns(game: GameState) -> GameState:
    while game.phase not in [GamePhase.FINISHED, GamePhase.SHOWDOWN, GamePhase.WAITING]:
        current_player = game.players[game.current_player_index]
        
        if current_player.is_human:
            break
        
        if not current_player.is_active or current_player.is_all_in:
            game.current_player_index = (game.current_player_index + 1) % len(game.players)
            continue
        
        # Get AI decision
        action, amount = get_ai_action(current_player, game)
        game = process_action(game, current_player, action, amount)
    
    return game

# New endpoint for step-by-step AI action (single action at a time)
@api_router.post("/game/{game_id}/ai-step")
async def process_single_ai_step(game_id: str):
    """Process a single AI player's action and return immediately"""
    game_doc = await db.games.find_one({"id": game_id}, {"_id": 0})
    if not game_doc:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = GameState(**game_doc)
    
    # Check if game is in a valid phase
    if game.phase in [GamePhase.FINISHED, GamePhase.SHOWDOWN, GamePhase.WAITING]:
        return {
            "game": game.model_dump(),
            "action_taken": None,
            "is_human_turn": False,
            "phase_changed": False
        }
    
    current_player = game.players[game.current_player_index]
    
    # If it's human's turn, don't process
    if current_player.is_human:
        human_player = next((p for p in game.players if p.is_human), None)
        probabilities = calculate_hand_probabilities(human_player.cards if human_player else [], game.community_cards)
        return {
            "game": game.model_dump(),
            "probabilities": [p.model_dump() for p in probabilities],
            "action_taken": None,
            "is_human_turn": True,
            "phase_changed": False
        }
    
    # Skip inactive or all-in players
    if not current_player.is_active or current_player.is_all_in:
        game.current_player_index = (game.current_player_index + 1) % len(game.players)
        game = advance_game(game)
        
        # Update database
        game_dict = game.model_dump()
        game_dict['created_at'] = game_dict['created_at'].isoformat()
        await db.games.update_one({"id": game_id}, {"$set": game_dict})
        
        human_player = next((p for p in game.players if p.is_human), None)
        probabilities = calculate_hand_probabilities(human_player.cards if human_player else [], game.community_cards)
        
        return {
            "game": game.model_dump(),
            "probabilities": [p.model_dump() for p in probabilities],
            "action_taken": None,
            "is_human_turn": game.players[game.current_player_index].is_human if game.phase not in [GamePhase.FINISHED, GamePhase.SHOWDOWN] else False,
            "phase_changed": False
        }
    
    # Store previous phase to detect change
    prev_phase = game.phase
    
    # Get AI decision and process action
    action, amount = get_ai_action(current_player, game)
    game = process_action(game, current_player, action, amount)
    
    # Update database
    game_dict = game.model_dump()
    game_dict['created_at'] = game_dict['created_at'].isoformat()
    await db.games.update_one({"id": game_id}, {"$set": game_dict})
    
    # Calculate probabilities
    human_player = next((p for p in game.players if p.is_human), None)
    probabilities = calculate_hand_probabilities(human_player.cards if human_player else [], game.community_cards)
    
    # Check if it's now human's turn
    is_human_turn = False
    if game.phase not in [GamePhase.FINISHED, GamePhase.SHOWDOWN]:
        is_human_turn = game.players[game.current_player_index].is_human
    
    return {
        "game": game.model_dump(),
        "probabilities": [p.model_dump() for p in probabilities],
        "action_taken": {
            "player_name": current_player.name,
            "action": action.value,
            "amount": amount
        },
        "is_human_turn": is_human_turn,
        "phase_changed": game.phase != prev_phase
    }

@api_router.get("/game/{game_id}")
async def get_game(game_id: str):
    game_doc = await db.games.find_one({"id": game_id}, {"_id": 0})
    if not game_doc:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = GameState(**game_doc)
    human_player = next((p for p in game.players if p.is_human), None)
    probabilities = calculate_hand_probabilities(human_player.cards if human_player else [], game.community_cards)
    
    return {
        "game": game.model_dump(),
        "probabilities": [p.model_dump() for p in probabilities]
    }

@api_router.get("/game/{game_id}/probabilities")
async def get_probabilities(game_id: str):
    game_doc = await db.games.find_one({"id": game_id}, {"_id": 0})
    if not game_doc:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = GameState(**game_doc)
    human_player = next((p for p in game.players if p.is_human), None)
    probabilities = calculate_hand_probabilities(human_player.cards if human_player else [], game.community_cards)
    
    return {"probabilities": [p.model_dump() for p in probabilities]}

@api_router.post("/game/{game_id}/coaching")
async def get_coaching_insight(game_id: str):
    game_doc = await db.games.find_one({"id": game_id}, {"_id": 0})
    if not game_doc:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = GameState(**game_doc)
    
    if game.phase not in [GamePhase.SHOWDOWN, GamePhase.FINISHED]:
        return {"insight": None}
    
    human_player = next((p for p in game.players if p.is_human), None)
    if not human_player:
        return {"insight": None}
    
    # Build context for AI coaching
    player_cards = format_cards(human_player.cards) if human_player.cards else "unknown"
    community = format_cards(game.community_cards) if game.community_cards else "none"
    won = game.winner_id == human_player.id
    
    # Get opponent info for detailed analysis
    opponents_info = []
    for p in game.players:
        if not p.is_human and p.is_active:
            personality_info = AI_PERSONALITIES.get(p.personality, AI_PERSONALITIES["balanced"])
            opponents_info.append(f"{p.name} ({personality_info['name']}): {personality_info['description']}")
    
    prompt = f"""You are an expert poker coach providing a detailed hand analysis. Analyze this hand thoroughly:

**Hand Details:**
- Your hole cards: {player_cards}
- Community cards: {community}
- Final pot: ${game.pot}
- Result: {"WON" if won else "LOST"}
- Winning hand: {game.winner_hand or "Unknown"}

**Action Summary:**
{chr(10).join(game.game_log[-10:])}

**Opponents at the table:**
{chr(10).join(opponents_info)}

Provide a comprehensive analysis with the following structure:

1. **Hand Strength Analysis**: Evaluate the strength of your starting hand and how it developed through the streets.

2. **Key Decision Points**: Identify 1-2 critical moments in the hand where your decision significantly impacted the outcome.

3. **Opponent Reads**: Based on the opponent types at the table, what information could you have used to make better decisions?

4. **Mathematical Considerations**: Discuss pot odds or implied odds relevant to this hand.

5. **Recommendation**: One specific actionable tip to improve similar situations in the future.

Keep each section to 1-2 sentences. Be educational and constructive, not judgmental."""

    try:
        llm_key = os.environ.get('EMERGENT_LLM_KEY')
        if not llm_key:
            # Provide a detailed fallback response
            fallback_analysis = generate_fallback_analysis(human_player, game, won)
            return {"insight": fallback_analysis}
        
        chat = LlmChat(
            api_key=llm_key,
            session_id=f"poker-coach-{game_id}",
            system_message="You are a professional poker coach. Provide structured, educational analysis. Use clear paragraph breaks between sections."
        ).with_model("openai", "gpt-5.2")
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        return {"insight": {
            "message": response,
            "decision_quality": "good" if won else "learning",
            "hand_strength": game.winner_hand,
            "pot_size": game.pot,
            "won": won
        }}
    except Exception as e:
        logging.error(f"Coaching AI error: {e}")
        fallback_analysis = generate_fallback_analysis(human_player, game, won)
        return {"insight": fallback_analysis}

def generate_fallback_analysis(human_player: Player, game: GameState, won: bool) -> dict:
    """Generate a detailed fallback analysis when AI is unavailable"""
    cards_desc = ""
    if human_player.cards and len(human_player.cards) == 2:
        c1, c2 = human_player.cards
        r1, r2 = RANK_VALUES[c1.rank], RANK_VALUES[c2.rank]
        suited = c1.suit == c2.suit
        
        if r1 == r2:
            cards_desc = f"pocket {c1.rank}s - a solid starting hand"
        elif r1 >= 11 or r2 >= 11:
            cards_desc = f"high cards ({c1.rank}{c2.rank}{'s' if suited else 'o'}) - playable from most positions"
        else:
            cards_desc = f"speculative hand ({c1.rank}{c2.rank}{'s' if suited else 'o'}) - requires caution"
    
    analysis_parts = [
        f"**Hand Strength Analysis**\nYou were dealt {cards_desc}. {'This hand connected well with the board.' if won else 'The board texture did not favor your hand.'}",
        f"**Key Decision Points**\n{'Your aggression was rewarded this time.' if won else 'Consider the pot odds before committing chips with marginal holdings.'}",
        f"**Opponent Reads**\nPay attention to betting patterns. Tight players who suddenly bet big usually have strong hands.",
        f"**Mathematical Considerations**\nWith a pot of ${game.pot}, evaluate if the risk-reward ratio justifies your decisions.",
        f"**Recommendation**\n{'Continue playing solid poker and value bet your strong hands.' if won else 'Focus on position and hand selection. Not every hand needs to be played.'}"
    ]
    
    return {
        "message": "\n\n".join(analysis_parts),
        "decision_quality": "good" if won else "learning",
        "hand_strength": game.winner_hand,
        "pot_size": game.pot,
        "won": won
    }

@api_router.get("/stats/{user_id}")
async def get_user_stats(user_id: str):
    stats_doc = await db.user_stats.find_one({"user_id": user_id}, {"_id": 0})
    if not stats_doc:
        return UserStats(user_id=user_id).model_dump()
    return stats_doc

@api_router.post("/stats/{user_id}/update")
async def update_user_stats(user_id: str, won: bool, pot_size: int, hand_strength: Optional[str] = None):
    stats_doc = await db.user_stats.find_one({"user_id": user_id}, {"_id": 0})
    
    if not stats_doc:
        stats = UserStats(user_id=user_id)
    else:
        stats = UserStats(**stats_doc)
    
    stats.total_hands += 1
    if won:
        stats.hands_won += 1
        stats.total_chips_won += pot_size
    else:
        stats.total_chips_lost += pot_size
    
    if pot_size > stats.biggest_pot:
        stats.biggest_pot = pot_size
    
    if hand_strength:
        stats.best_hand = hand_strength
    
    stats_dict = stats.model_dump()
    stats_dict['created_at'] = stats_dict['created_at'].isoformat()
    await db.user_stats.update_one(
        {"user_id": user_id},
        {"$set": stats_dict},
        upsert=True
    )
    
    return stats_dict

@api_router.get("/history/{user_id}")
async def get_hand_history(user_id: str, limit: int = 20):
    history = await db.hand_history.find(
        {"user_id": user_id},
        {"_id": 0}
    ).sort("created_at", -1).limit(limit).to_list(limit)
    
    return {"history": history}

@api_router.post("/history/save")
async def save_hand_history(history: HandHistory):
    history_dict = history.model_dump()
    history_dict['created_at'] = history_dict['created_at'].isoformat()
    await db.hand_history.insert_one(history_dict)
    return {"success": True}

# Hand Replay endpoint
@api_router.get("/game/{game_id}/replay")
async def get_hand_replay(game_id: str):
    """Get full hand replay data for analysis"""
    game_doc = await db.games.find_one({"id": game_id}, {"_id": 0})
    if not game_doc:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = GameState(**game_doc)
    
    # Build replay data
    replay = {
        "game_id": game.id,
        "hand_number": game.hand_number,
        "players": [{
            "name": p.name,
            "position": p.position,
            "starting_chips": 1000,  # Could track this
            "final_chips": p.chips,
            "cards": [{"rank": c.rank, "suit": c.suit} for c in p.cards] if p.cards else [],
            "personality": p.personality if not p.is_human else "human",
            "is_winner": p.id == game.winner_id
        } for p in game.players],
        "community_cards": [{"rank": c.rank, "suit": c.suit} for c in game.community_cards],
        "pot": game.pot,
        "winner_hand": game.winner_hand,
        "actions": game.game_log,
        "phase": game.phase.value
    }
    
    return {"replay": replay}

# Player Analysis endpoint
@api_router.get("/game/{game_id}/player-analysis")
async def get_player_analysis(game_id: str):
    """Get analysis of AI player patterns and tells"""
    game_doc = await db.games.find_one({"id": game_id}, {"_id": 0})
    if not game_doc:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = GameState(**game_doc)
    
    analysis = []
    for player in game.players:
        if player.is_human:
            continue
            
        personality_info = AI_PERSONALITIES.get(player.personality, AI_PERSONALITIES["balanced"])
        
        # Calculate observed stats
        total_actions = player.times_raised + player.times_called + player.times_folded
        vpip = ((player.times_raised + player.times_called) / max(total_actions, 1)) * 100
        pfr = (player.times_raised / max(total_actions, 1)) * 100
        
        player_analysis = {
            "name": player.name,
            "personality_type": personality_info["name"],
            "description": personality_info["description"],
            "tell_hint": get_tell_hint(player.tell_pattern),
            "stats": {
                "vpip": round(vpip, 1),  # Voluntarily Put In Pot
                "pfr": round(pfr, 1),    # Pre-flop Raise
                "aggression": round(player.aggression * 100, 1),
                "tightness": round(player.tightness * 100, 1),
            },
            "tendencies": get_tendency_tips(player.personality)
        }
        analysis.append(player_analysis)
    
    return {"analysis": analysis}

def get_tell_hint(tell_pattern: str) -> str:
    """Convert tell pattern to learning hint"""
    hints = {
        "raises_only_with_strong_hands": "When this player raises, they likely have a strong hand. Consider folding marginal hands.",
        "bets_big_often_bluffs": "This player bets frequently and bluffs often. Call them down with medium-strength hands.",
        "only_bets_with_monsters": "If this player bets, run! They only bet with very strong hands.",
        "calls_everything_rarely_raises": "This player will call with anything. Value bet your strong hands, don't bluff.",
        "unpredictable_mixed_strategy": "Hard to read - they mix up their play. Focus on your own hand strength."
    }
    return hints.get(tell_pattern, "Observe their betting patterns carefully.")

def get_tendency_tips(personality: str) -> List[str]:
    """Get tips for playing against this personality type"""
    tips = {
        "tight-aggressive": [
            "Respect their raises - they usually have it",
            "Steal their blinds when they fold pre-flop",
            "Don't try to bluff them often"
        ],
        "loose-aggressive": [
            "Call them down with medium pairs",
            "Let them bluff into your strong hands",
            "They bluff too much - be patient"
        ],
        "tight-passive": [
            "If they bet, fold unless you have a monster",
            "Bet for value - they won't raise without the nuts",
            "Steal pots with any aggression"
        ],
        "loose-passive": [
            "Value bet relentlessly - they call too much",
            "Don't bluff - they always call",
            "Bet your strong hands for maximum value"
        ],
        "balanced": [
            "Play your standard strategy",
            "Watch for pattern changes",
            "Don't make hero calls or folds"
        ]
    }
    return tips.get(personality, ["Observe their patterns", "Adjust accordingly"])

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
