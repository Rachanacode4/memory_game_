# Pairs — Greek Memory Match 🎮

A modern, beautiful memory card matching game built with vanilla HTML, CSS, and JavaScript. Match Greek symbols while managing your score to win!

## 🎯 Overview

**Pairs** is a sleek, modern implementation of the classic memory matching game featuring Greek symbols. The game challenges players to find matching pairs of Greek letters (both uppercase and lowercase) while managing a score-based system where wrong matches deduct points.

## ✨ Features

### Game Modes
- **🎯 Solo Mode**: Play alone and improve your accuracy
- **🌐 Play with Anybody**: Random matchmaking (UI demo)
- **👥 Play with Friend**: Share a link to play with online friends
- **🏠 Local Multiplayer**: 2-4 players on the same device

### Customizable Settings
- **Grid Sizes**: 4×4, 6×6, or 8×8
- **Players**: 1 to 4 players
- **Visibility**: Public or Private games
- **Shareable Links**: Generate unique room codes for friends

### Scoring System
- Each player starts with **100 points**
- **Wrong match**: −4 points (deducted from current player)
- **Correct match**: No change in score
- Game ends when:
  - All cards are matched → **"You Won!"**
  - Any player reaches 0 points → **"Game Over"**

### Additional Features
- 48 unique Greek symbols (24 lowercase + 24 uppercase)
- Live score tracking with active player highlighting
- Beautiful pastel UI with animated gradient background
- Smooth animations and transitions
- Toast notifications for game events
- End-game modal with restart options
- Fully accessible (ARIA labels and keyboard navigation)
- Responsive design (works on all screen sizes)
- No external dependencies or frameworks

## 🎨 Design

The game features a modern, minimalist design inspired by contemporary web applications:
- **Gradient Background**: Dynamic multi-layer radial gradients with blur effects
- **Glass Morphism**: Semi-transparent panels with backdrop blur
- **Color Palette**: Soft pastels (purples, teals, pinks) on a light background
- **Typography**: Modern system fonts with careful weight and spacing
- **Animations**: Smooth card flips, hover effects, and state transitions

## 🚀 Getting Started

### Quick Start

1. **Clone or download** the repository
2. **Open** `index.html` in your browser
3. **Start playing!**

That's it! No build process, no dependencies to install.

### File Structure

```
GAME--main/
├── index.html      # Main HTML structure and layout
├── script.js       # Game logic and interactivity
├── style.css       # Styling and animations
└── README.md       # This file
```

## 🎮 How to Play

1. **Choose a Mode**: Select from Solo, Anybody, Friend, or Local multiplayer
2. **Customize Settings** (optional): Adjust grid size, number of players, and visibility
3. **Start the Game**: Click cards to flip them
4. **Find Matches**: 
   - Click two cards per turn
   - If they match, they stay revealed
   - If they don't match, you lose 4 points and they flip back
5. **Win the Game**: Match all pairs before any player reaches 0 points

## 🛠️ Technical Details

### Technologies Used
- **HTML5**: Semantic markup with proper accessibility
- **CSS3**: Modern layouts (Grid, Flexbox), custom properties, animations
- **Vanilla JavaScript**: No frameworks or libraries

### Key Features in Code

#### Configurable Game Settings
The game includes live-tweakable configuration that can be modified in the browser console:

```javascript
// In DevTools console:
MemoryMatchConfig.STARTING_POINTS = 120
MemoryMatchConfig.WRONG_MATCH_PENALTY = 6
// Then restart the game
```

#### Greek Symbol Library
48 unique symbols ensure enough pairs for even the largest 8×8 grid (32 pairs needed):
```javascript
const GREEK_SYMBOLS = [
  "α", "β", "γ", "δ", "ε", "ζ", "η", "θ", "ι", "κ", "λ", "μ",
  "ν", "ξ", "ο", "π", "ρ", "σ", "τ", "υ", "φ", "χ", "ψ", "ω",
  "Α", "Β", "Γ", "Δ", "Ε", "Ζ", "Η", "Θ", "Ι", "Κ", "Λ", "Μ",
  "Ν", "Ξ", "Ο", "Π", "Ρ", "Σ", "Τ", "Υ", "Φ", "Χ", "Ψ", "Ω"
]
```

#### Fisher-Yates Shuffle
Ensures true randomization of card positions:
```javascript
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}
```

### Browser Compatibility
- ✅ Modern browsers (Chrome, Firefox, Safari, Edge)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)
- ✅ Works offline (no external dependencies)
- ✅ Can be hosted on GitHub Pages, Netlify, or any static hosting

## 📁 Deployment

### GitHub Pages
1. Push the files to a GitHub repository
2. Go to Settings → Pages
3. Select the main branch
4. Your game will be live at `https://yourusername.github.io/repository-name/`

### Netlify
1. Drag and drop the folder to Netlify
2. Your game is instantly deployed!

### Local File
Simply open `index.html` directly in your browser - no server required!

## 🎯 Game Logic Highlights

### Card Flipping
- Maximum 2 cards can be flipped at once
- Input is locked while resolving a match/mismatch
- Matched cards are marked and remain revealed

### Turn System
- Players take turns in multiplayer mode
- Turn advances after each pair attempt
- Active player is highlighted in the score panel

### Win/Lose Conditions
- **Win**: All pairs matched with at least one player above 0 points
- **Lose**: Any player reaches 0 points before all pairs are matched

## 🔧 Customization

### Modify Starting Points
Edit in `script.js` or browser console:
```javascript
window.MemoryMatchConfig.STARTING_POINTS = 150;
```

### Change Penalty
```javascript
window.MemoryMatchConfig.WRONG_MATCH_PENALTY = 5;
```

### Adjust Colors
Modify CSS custom properties in `style.css`:
```css
:root {
  --primary: #6f7cff;
  --primary-2: #55d6c2;
  --danger: #ff5a7a;
  /* ... */
}
```

## 🌟 Highlights

- **Zero Dependencies**: Pure vanilla JS, HTML, and CSS
- **Production-Ready**: Clean, commented, maintainable code
- **Accessible**: Full ARIA support and keyboard navigation
- **Performant**: Optimized animations and efficient DOM updates
- **Beautiful UI**: Modern design with attention to detail
- **Flexible**: Easy to customize and extend

## 📝 Code Quality

- ✅ Strict mode enabled
- ✅ Comprehensive comments explaining logic
- ✅ Clear variable and function naming
- ✅ Modular code organization
- ✅ Event delegation for better performance
- ✅ Proper state management

## 🎓 Educational Value

This project demonstrates:
- Vanilla JavaScript SPA architecture
- State management without frameworks
- CSS Grid and Flexbox layouts
- CSS animations and transitions
- Accessibility best practices
- DOM manipulation techniques
- Event handling patterns
- Fisher-Yates shuffle algorithm
- Game logic implementation

## 📱 Responsive Design

The game automatically adapts to different screen sizes:
- Mobile phones: Compact grid, touch-optimized
- Tablets: Medium-sized layout
- Desktops: Full-sized with optimal spacing

## 🐛 Known Limitations

- "Play with Anybody" and "Play with Friend" modes are **UI demos only** - they run locally without real multiplayer networking
- No actual online matchmaking or room system implemented
- Shareable links show the same game locally (no backend)

## 🚀 Future Enhancements (Ideas)

- Real multiplayer using WebSockets or Firebase
- Leaderboard system
- Sound effects and music
- Theme customization
- Animation preferences
- Difficulty levels with time limits
- Statistics tracking
- More symbol sets (emojis, numbers, shapes)

## 📄 License

This project is open source. Feel free to use, modify, and distribute as needed.

## � Author

**OMKAR A TEMKAR**  
📧 Email: [omkartemkar24@gmail.com](mailto:omkartemkar24@gmail.com)

## �👏 Credits

- Built with ❤️ using vanilla web technologies
- Inspired by modern memory matching games
- Greek alphabet for unique and educational symbol set

---

**Enjoy the game! 🎮✨**
