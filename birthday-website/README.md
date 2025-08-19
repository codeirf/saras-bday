# 🎉 Happy Birthday Sara! 

A beautiful, personalized birthday website crafted with love for Sara from Tunisia. This website features stunning animations, a countdown timer to her birthday (August 20, 2025), personalized messages, interactive elements, and surprise features.

## ✨ Features

### 🎨 Design & Visual
- **Tunisia-inspired color palette** (red, white, gold accents)
- **Responsive design** optimized for all devices
- **Smooth animations** with performance optimization
- **Particle background system**
- **Floating balloons and confetti effects**
- **Beautiful typography** (Playfair Display + Open Sans)

### ⏰ Interactive Elements
- **Real-time countdown** to Tunisia timezone (UTC+1)
- **Personal message gallery** with smooth transitions
- **Interactive photo timeline** (placeholder for your photos)
- **Surprise box** with hidden message
- **Audio controls** for background music and sound effects
- **Easter eggs** including Konami code surprise

### 🎵 Audio Features
- **Background music** support
- **Sound effects** for interactions
- **Audio controls** with user preferences
- **Web Audio API** with HTML5 fallback

### ♿ Accessibility
- **Screen reader support**
- **Keyboard navigation**
- **Reduced motion preferences**
- **High contrast support**
- **Focus management**

## 🚀 Quick Start

### Local Development

1. **Download the project**
   ```bash
   # If you have the project as a zip file, extract it
   # Or clone if it's in a repository
   ```

2. **Open the website**
   ```bash
   # Simply open index.html in your browser
   # Or use a local server for best experience:
   
   # Using Python 3
   python -m http.server 8000
   
   # Using Node.js (if you have live-server installed)
   npx live-server
   
   # Using PHP
   php -S localhost:8000
   ```

3. **View the website**
   - Open your browser and navigate to `http://localhost:8000`
   - The website should load with all animations and features

### 📁 Project Structure

```
birthday-website/
├── index.html                 # Main webpage
├── styles/
│   ├── main.css              # Core styles & design system
│   ├── animations.css        # Animation definitions
│   └── responsive.css        # Mobile-responsive styles
├── scripts/
│   ├── main.js              # Core functionality
│   ├── countdown.js         # Tunisia timezone countdown
│   ├── animations.js        # Animation controllers
│   └── audio.js            # Audio system
├── assets/
│   ├── images/             # Photos and graphics (add your photos here)
│   └── audio/              # Background music and sound effects
└── README.md               # This file
```

## 🌐 Deployment Options

### Option 1: Netlify (Recommended)

1. **Create a Netlify account** at [netlify.com](https://netlify.com)

2. **Deploy via drag & drop:**
   - Zip the entire `birthday-website` folder
   - Go to [netlify.com/drop](https://netlify.com/drop)
   - Drag and drop your zip file
   - Your site will be live instantly!

3. **Custom domain (optional):**
   - In Netlify dashboard: Site settings → Domain management
   - Add your custom domain
   - Follow DNS configuration instructions

4. **Advanced deployment (via Git):**
   ```bash
   # If using Git
   git init
   git add .
   git commit -m "Sara's Birthday Website"
   git remote add origin [your-repo-url]
   git push -u origin main
   
   # Then connect repository in Netlify dashboard
   ```

### Option 2: Vercel

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   cd birthday-website
   vercel
   ```

3. **Follow the prompts** and your site will be live!

### Option 3: GitHub Pages

1. **Create a GitHub repository**
2. **Upload all files** to the repository
3. **Go to Settings → Pages**
4. **Select source:** Deploy from a branch
5. **Select branch:** main
6. **Your site will be available at:** `https://[username].github.io/[repository-name]`

### Option 4: Firebase Hosting

1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Initialize and deploy**
   ```bash
   firebase login
   firebase init hosting
   firebase deploy
   ```

## 🖼️ Adding Personal Photos

To add your actual photos to replace the placeholders:

1. **Add photos to the `assets/images/` folder**
2. **Update the HTML in `index.html`:**

```html
<!-- Replace the photo-placeholder divs with actual images -->
<div class="photo-card" data-caption="Friendship Goals">
    <img src="assets/images/friendship-photo.jpg" alt="Sara and friend" />
    <div class="photo-caption">
        <h4>Friendship Goals</h4>
        <p>Those moments when friendship feels like magic</p>
    </div>
</div>
```

3. **Image optimization tips:**
   - Use WebP format for better performance
   - Resize images to max 800px width for web
   - Compress images to reduce loading time

## 🎵 Adding Audio Files

To add background music and sound effects:

1. **Add audio files to `assets/audio/` folder:**
   - `birthday-melody.mp3` - Background music
   - `confetti.mp3` - Confetti sound effect
   - `click.mp3` - Button click sound
   - `celebration.mp3` - Celebration sound

2. **Supported formats:** MP3, WAV, OGG
3. **Keep files small** (under 5MB each) for fast loading

## ⚙️ Customization

### 🎨 Colors
Edit CSS custom properties in `styles/main.css`:
```css
:root {
  --primary-red: #E31E24;      /* Tunisia red */
  --gold: #FFD700;             /* Accent gold */
  --soft-pink: #FFE4E8;        /* Background tint */
  /* Add your custom colors */
}
```

### 📝 Messages
Edit the message content in `index.html`:
```html
<div class="card-content">
    <h3>Your Custom Title</h3>
    <p>Your personalized message here...</p>
</div>
```

### ⏰ Countdown Date
The countdown is set for **August 20, 2025, Tunisia time**. To change:
1. Edit `scripts/countdown.js`
2. Update the `targetDate` variable:
```javascript
this.targetDate = new Date('2025-08-20T00:00:00+01:00'); // Tunisia timezone
```

## 🐛 Troubleshooting

### Audio Not Playing
- **Cause:** Browsers require user interaction for audio
- **Solution:** Click anywhere on the page first, then try audio controls

### Animations Not Smooth
- **Cause:** Low-end device or slow connection
- **Solution:** The site automatically detects and reduces animations

### Countdown Not Accurate
- **Cause:** Browser timezone settings
- **Solution:** The countdown uses Tunisia timezone automatically

### Images Not Loading
- **Cause:** Incorrect file paths
- **Solution:** Ensure images are in `assets/images/` and paths are correct

## 📱 Browser Support

- ✅ **Chrome 70+**
- ✅ **Firefox 65+**
- ✅ **Safari 12+**
- ✅ **Edge 79+**
- ✅ **Mobile browsers** (iOS Safari, Chrome Mobile)

## 🔧 Performance Features

- **Lazy loading** for images
- **Intersection Observer** for animations
- **Reduced motion** support
- **Performance mode** detection
- **Audio preloading**
- **CSS Grid & Flexbox** for layout
- **GPU acceleration** for animations

## 🎁 Easter Eggs

The website includes several hidden surprises:

1. **Konami Code:** ↑↑↓↓←→←→BA for special animation
2. **Click Counter:** Special messages after 50 and 100 clicks
3. **Developer Console:** Hidden birthday messages
4. **Time-based Messages:** Different console messages based on time of day
5. **Keyboard Shortcuts:**
   - `Alt + M` - Toggle music
   - `Alt + S` - Toggle sounds
   - `Alt + T` - Show time remaining

## 💖 Personal Touches

This website was designed specifically for Sara with:

- **Tunisia-inspired design** honoring her heritage
- **Countdown to Tunisia timezone** showing attention to detail
- **Personal message structure** for heartfelt communication
- **Photo timeline** for shared memories
- **Surprise elements** to create memorable moments

## 📞 Support

If you encounter any issues:

1. **Check the browser console** for error messages
2. **Try a different browser** to isolate issues
3. **Disable browser extensions** that might interfere
4. **Use incognito/private mode** to test
5. **Check network connection** for loading issues

## 🚀 Advanced Features

For developers who want to extend the website:

### Adding New Animations
```javascript
// Use the global AnimationController
window.AnimationController.createCustomAnimation(element, keyframes, options);
```

### Custom Audio Effects
```javascript
// Use the global AudioController
window.AudioController.playSound('soundName', { volume: 0.8 });
```

### New Message Cards
Add HTML structure and the JavaScript will automatically handle navigation.

## 📄 License

This project is created with love for Sara's birthday celebration. Feel free to use the code structure for your own projects, but please create your own personal content.

---

## 🎂 Final Notes

This website represents more than just code - it's a digital celebration of friendship, thoughtfulness, and the joy of making someone feel special. Every animation, every color choice, and every interactive element was crafted to bring a smile to Sara's face.

**Happy Birthday, Sara! May your special day be filled with as much joy and beauty as you bring to others.** 🎉💖

---

*Made with 💖 for Sara's Birthday - August 20, 2025*
