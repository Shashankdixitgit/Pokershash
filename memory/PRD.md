# PokerTheory - Poker Learning Game PRD

## Original Problem Statement
Build a modern web-based poker learning game where users play Texas Hold'em against computer opponents and learn hand probabilities and game theory in real time. Features include right-side probability panel, AI opponents, AI coaching, and clean modern UI.

## Architecture
- **Frontend**: React 19 with Tailwind CSS, Framer Motion, Shadcn/UI components
- **Backend**: FastAPI (Python) with Motor/MongoDB
- **AI**: GPT-5.2 via Emergent LLM Key for coaching insights
- **Design**: Dark emerald green theme with Manrope/Inter/JetBrains Mono fonts

## User Personas
1. **Poker Beginner**: Wants to learn poker basics without risking real money
2. **Intermediate Player**: Wants to improve decision-making through probability awareness
3. **Game Theory Enthusiast**: Interested in EV calculations and optimal play

## Core Requirements (Static)
- Texas Hold'em gameplay with 4/6/8 player tables
- AI opponents with adaptive difficulty
- Real-time hand probability calculations (Monte Carlo simulation)
- Right-side collapsible probability panel showing all 10 hand rankings
- AI coaching insights after each hand (GPT-5.2)
- Hand history tracking
- Stats/progress tracking
- Settings toggles for learning features

## What's Been Implemented (December 27, 2025)

### Backend (server.py)
- [x] Game creation API with configurable settings
- [x] Card dealing and deck management
- [x] Hand evaluation (all 10 poker hands)
- [x] Monte Carlo probability simulation (500 iterations)
- [x] AI opponent logic with hand strength evaluation
- [x] Game state management (phases, turns, betting)
- [x] Winner determination and pot distribution
- [x] AI coaching via GPT-5.2
- [x] User stats and hand history persistence

### Frontend Components
- [x] PokerGame.jsx - Main game layout
- [x] PokerTable.jsx - Oval table with player positions
- [x] PlayingCard.jsx - Card rendering with suits
- [x] PlayerSeat.jsx - Player avatar, chips, cards, status
- [x] ProbabilityPanel.jsx - 10 hand rankings with animated bars
- [x] ActionBar.jsx - Fold/Check/Call/Raise with slider
- [x] CoachingCard.jsx - AI insight overlay
- [x] SettingsModal.jsx - Game configuration
- [x] HandHistoryModal.jsx - Game log review
- [x] StatsPanel.jsx - Win rate, profit tracking

### Design System
- [x] Dark emerald green theme (#020403 bg, #10b981 primary)
- [x] JetBrains Mono for numbers/probabilities
- [x] Manrope for headings, Inter for body
- [x] Felt texture on poker table
- [x] Gold accent (#fbbf24) for wins
- [x] Animated probability bars
- [x] Glass morphism panels

## Prioritized Backlog

### P0 (Critical) - COMPLETED
- [x] Core game loop
- [x] Probability calculations
- [x] AI opponents

### P1 (High Priority)
- [ ] Hand replay viewer
- [ ] Detailed stats breakdown by position
- [ ] Bankroll chart over time
- [ ] Multiple difficulty presets

### P2 (Medium Priority)
- [ ] Tournament mode (Sit & Go)
- [ ] Achievement system
- [ ] Export hand history
- [ ] Sound effects toggle

### P3 (Future)
- [ ] Multiplayer support
- [ ] Additional poker variants (Omaha)
- [ ] Mobile-responsive layout
- [ ] Leaderboards

## Next Tasks
1. Add hand replay viewer to review past decisions
2. Implement detailed position-based statistics
3. Add bankroll progression chart
4. Create tutorial mode for absolute beginners
