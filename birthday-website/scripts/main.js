/**
 * SARA'S BIRTHDAY WEBSITE - MAIN JAVASCRIPT
 * Core functionality and interactive features
 */

// Global state management
const AppState = {
    audioEnabled: false,
    musicEnabled: false,
    currentMessage: 1,
    totalMessages: 5,
    surpriseRevealed: false,
    konamiSequence: [],
    particles: [],
    isScrolling: false
};

// DOM elements cache
const DOM = {
    hero: null,
    musicToggle: null,
    soundToggle: null,
    messageCards: null,
    currentMessageEl: null,
    prevBtn: null,
    nextBtn: null,
    autoPlayToggle: null,
    messageDots: null,
    surpriseBox: null,
    surpriseReveal: null,
    celebrateBtn: null,
    canvas: null,
    ctx: null
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎉 Happy Birthday Sara! 🎉');
    console.log('This website was made with love just for you!');
    console.log('🎁 Easter egg hint: Try the Konami code! ↑↑↓↓←→←→BA');
    
    cacheDOMElements();
    initializeParticleSystem();
    initializeAnimations();
    initializeMessageGallery();
    initializeSurpriseBox();
    initializeAudioControls();
    initializeScrollEffects();
    initializeEasterEggs();
    initializeAccessibility();
    
    // Trigger confetti after page load
    setTimeout(() => {
        createConfettiBurst();
    }, 1500);
});

/**
 * Cache DOM elements for performance
 */
function cacheDOMElements() {
    DOM.hero = document.getElementById('hero');
    DOM.musicToggle = document.getElementById('music-toggle');
    DOM.soundToggle = document.getElementById('sound-toggle');
    DOM.messageCards = document.querySelectorAll('.message-card');
    DOM.currentMessageEl = document.getElementById('current-message');
    DOM.prevBtn = document.getElementById('prev-message');
    DOM.nextBtn = document.getElementById('next-message');
    DOM.autoPlayToggle = document.getElementById('auto-play-toggle');
    DOM.messageDots = document.getElementById('message-dots');
    DOM.surpriseBox = document.getElementById('surprise-box');
    DOM.surpriseReveal = document.getElementById('surprise-reveal');
    DOM.celebrateBtn = document.getElementById('celebrate-btn');
    DOM.canvas = document.getElementById('particles-canvas');
    DOM.ctx = DOM.canvas ? DOM.canvas.getContext('2d') : null;
}

/**
 * Initialize particle system for background animation
 */
function initializeParticleSystem() {
    if (!DOM.canvas || !DOM.ctx) return;
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Create initial particles
    for (let i = 0; i < 30; i++) {
        createParticle();
    }
    
    animateParticles();
}

function resizeCanvas() {
    if (!DOM.canvas) return;
    DOM.canvas.width = window.innerWidth;
    DOM.canvas.height = window.innerHeight;
}

function createParticle() {
    return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 3 + 1,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        opacity: Math.random() * 0.5 + 0.2,
        color: `hsl(${Math.random() * 360}, 70%, 60%)`
    };
}

function animateParticles() {
    if (!DOM.ctx || !DOM.canvas) return;
    
    DOM.ctx.clearRect(0, 0, DOM.canvas.width, DOM.canvas.height);
    
    // Update and draw particles
    AppState.particles.forEach((particle, index) => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;
        
        // Wrap around screen
        if (particle.x < 0) particle.x = DOM.canvas.width;
        if (particle.x > DOM.canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = DOM.canvas.height;
        if (particle.y > DOM.canvas.height) particle.y = 0;
        
        // Draw particle
        DOM.ctx.beginPath();
        DOM.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        DOM.ctx.fillStyle = particle.color + Math.floor(particle.opacity * 255).toString(16).padStart(2, '0');
        DOM.ctx.fill();
    });
    
    requestAnimationFrame(animateParticles);
}

// Initialize particles
if (DOM.canvas) {
    for (let i = 0; i < 30; i++) {
        AppState.particles.push(createParticle());
    }
}

/**
 * Initialize page animations
 */
function initializeAnimations() {
    // Animate hero text on load
    animateHeroText();
    
    // Initialize scroll-triggered animations
    initializeIntersectionObserver();
    
    // Add scroll progress indicator
    createScrollProgress();
}

function animateHeroText() {
    const words = document.querySelectorAll('.hero-title .word');
    const subtitle = document.querySelector('.hero-subtitle');
    
    words.forEach((word, index) => {
        const delay = parseInt(word.dataset.delay) || (index * 500);
        setTimeout(() => {
            word.style.animation = 'fadeInUp 1s cubic-bezier(0.4, 0, 0.2, 1) forwards';
        }, delay);
    });
    
    // Animate subtitle
    if (subtitle) {
        setTimeout(() => {
            subtitle.style.animation = 'fadeInUp 1s cubic-bezier(0.4, 0, 0.2, 1) forwards';
        }, 2000);
    }
}

function initializeIntersectionObserver() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Stagger animation for multiple elements
                if (entry.target.classList.contains('stagger-animation')) {
                    const siblings = entry.target.parentElement.children;
                    Array.from(siblings).forEach((sibling, index) => {
                        if (sibling.classList.contains('stagger-animation')) {
                            setTimeout(() => {
                                sibling.classList.add('animate');
                            }, index * 100);
                        }
                    });
                }
            }
        });
    }, observerOptions);
    
    // Observe elements for scroll animations
    document.querySelectorAll('.fade-in-on-scroll, .slide-left-on-scroll, .slide-right-on-scroll, .scale-in-on-scroll').forEach(el => {
        observer.observe(el);
    });
}

function createScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.appendChild(progressBar);
    
    window.addEventListener('scroll', throttle(() => {
        const scrolled = window.pageYOffset;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrolled / maxScroll) * 100;
        progressBar.style.width = `${Math.min(progress, 100)}%`;
    }, 10));
}

/**
 * Initialize message gallery functionality
 */
function initializeMessageGallery() {
    if (!DOM.messageCards.length) return;
    // Force reset to first message regardless of any earlier state glitches
    AppState.currentMessage = 1;
    DOM.messageCards.forEach(card => {
        card.classList.remove('active','message-enter','message-exit');
        if (card.dataset.message === '1') card.classList.add('active');
    });
    updateMessageNavigation();
    console.log('[Messages] Initialized. Active card = 1');

    buildMessageDots();
    setupAutoplay();
    
    // Add event listeners
    if (DOM.prevBtn) {
        DOM.prevBtn.addEventListener('click', () => {
            if (AppState.currentMessage > 1) {
                changeMessage(AppState.currentMessage - 1);
                playClickSound();
            }
        });
    }
    
    if (DOM.nextBtn) {
        DOM.nextBtn.addEventListener('click', () => {
            if (AppState.currentMessage < AppState.totalMessages) {
                changeMessage(AppState.currentMessage + 1);
                playClickSound();
            }
        });
    }
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' && AppState.currentMessage > 1) {
            changeMessage(AppState.currentMessage - 1);
        } else if (e.key === 'ArrowRight' && AppState.currentMessage < AppState.totalMessages) {
            changeMessage(AppState.currentMessage + 1);
        }
    });
    
    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    
    DOM.messageCards.forEach(card => {
        card.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });
        
        card.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        });
    });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0 && AppState.currentMessage < AppState.totalMessages) {
                // Swipe left - next message
                changeMessage(AppState.currentMessage + 1);
            } else if (diff < 0 && AppState.currentMessage > 1) {
                // Swipe right - previous message
                changeMessage(AppState.currentMessage - 1);
            }
        }
    }
}

function changeMessage(newMessage) {
    if (newMessage === AppState.currentMessage) return;
    const currentCard = document.querySelector(`[data-message="${AppState.currentMessage}"]`);
    const newCard = document.querySelector(`[data-message="${newMessage}"]`);
    if (!currentCard || !newCard) return;

    // Clean previous animations to avoid glitch stacking
    currentCard.classList.remove('message-enter');
    currentCard.classList.add('message-exit');

    // After exit animation, swap active
    setTimeout(() => {
        currentCard.classList.remove('active','message-exit');
        newCard.classList.add('active','message-enter');
        AppState.currentMessage = newMessage;
        updateMessageNavigation();
        // Remove enter class after animation end
        setTimeout(() => newCard.classList.remove('message-enter'), 650);
    }, 280);
}

function showMessage(messageNumber) {
    DOM.messageCards.forEach(card => card.classList.remove('active'));
    const targetCard = document.querySelector(`[data-message="${messageNumber}"]`);
    if (targetCard) {
        targetCard.classList.add('active');
    }
}

function updateMessageNavigation() {
    if (DOM.currentMessageEl) {
        DOM.currentMessageEl.textContent = AppState.currentMessage;
    }
    
    if (DOM.prevBtn) {
        DOM.prevBtn.disabled = AppState.currentMessage === 1;
    }
    
    if (DOM.nextBtn) {
        DOM.nextBtn.disabled = AppState.currentMessage === AppState.totalMessages;
    }

    // Update dots state
    if (DOM.messageDots) {
        DOM.messageDots.querySelectorAll('button').forEach(btn => {
            btn.setAttribute('aria-selected', btn.dataset.message === String(AppState.currentMessage));
        });
    }
}

function buildMessageDots(){
    if(!DOM.messageDots) return;
    DOM.messageDots.innerHTML = '';
    for(let i=1;i<=AppState.totalMessages;i++){
        const b=document.createElement('button');
        b.type='button';
        b.dataset.message=String(i);
        b.setAttribute('role','tab');
        b.setAttribute('aria-label',`Show message ${i}`);
        b.addEventListener('click',()=>{ changeMessage(i); playClickSound(); });
        DOM.messageDots.appendChild(b);
    }
    updateMessageNavigation();
}

let autoPlayTimer=null;
function setupAutoplay(){
    if(!DOM.autoPlayToggle) return;
    DOM.autoPlayToggle.addEventListener('click',()=>{
        const active = DOM.autoPlayToggle.getAttribute('aria-pressed')==='true';
        if(active){ stopAutoplay(); } else { startAutoplay(); }
    });
}
function startAutoplay(){
    if(!DOM.autoPlayToggle) return;
    DOM.autoPlayToggle.setAttribute('aria-pressed','true');
    DOM.autoPlayToggle.textContent='Auto ⏸';
    autoPlayTimer = setInterval(()=>{
        if(AppState.currentMessage < AppState.totalMessages){
            changeMessage(AppState.currentMessage+1);
        } else {
            changeMessage(1);
        }
    }, 5000);
}
function stopAutoplay(){
    if(!DOM.autoPlayToggle) return;
    DOM.autoPlayToggle.setAttribute('aria-pressed','false');
    DOM.autoPlayToggle.textContent='Auto ▶';
    if(autoPlayTimer){ clearInterval(autoPlayTimer); autoPlayTimer=null; }
}

/**
 * Initialize surprise box functionality
 */
function initializeSurpriseBox() {
    if (!DOM.surpriseBox) return;
    
    DOM.surpriseBox.addEventListener('click', revealSurprise);
    DOM.surpriseBox.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            revealSurprise();
        }
    });
    
    if (DOM.celebrateBtn) {
        DOM.celebrateBtn.addEventListener('click', () => {
            createConfettiBurst();
            playClickSound();
            showToast('🎉 Celebration time! 🎉');
        });
    }
}

function revealSurprise() {
    if (AppState.surpriseRevealed) return;
    
    AppState.surpriseRevealed = true;
    DOM.surpriseBox.classList.add('opened');
    playClickSound();
    
    setTimeout(() => {
        if (DOM.surpriseReveal) {
            DOM.surpriseReveal.classList.add('show');
        }
        createConfettiBurst();
    }, 800);
}

/**
 * Audio controls functionality
 */
function initializeAudioControls() {
    if (DOM.musicToggle) {
        DOM.musicToggle.addEventListener('click', toggleMusic);
    }
    
    if (DOM.soundToggle) {
        DOM.soundToggle.addEventListener('click', toggleSounds);
    }
}

function toggleMusic() {
    AppState.musicEnabled = !AppState.musicEnabled;
    DOM.musicToggle.classList.toggle('active', AppState.musicEnabled);
    
    const bgMusic = document.getElementById('bg-music');
    if (bgMusic) {
        if (AppState.musicEnabled) {
            bgMusic.play().catch(e => console.log('Audio play failed:', e));
        } else {
            bgMusic.pause();
        }
    }
    
    showToast(AppState.musicEnabled ? '🎵 Music On' : '🔇 Music Off');
}

function toggleSounds() {
    AppState.audioEnabled = !AppState.audioEnabled;
    DOM.soundToggle.classList.toggle('active', AppState.audioEnabled);
    showToast(AppState.audioEnabled ? '🔊 Sounds On' : '🔇 Sounds Off');
}

function playClickSound() {
    if (!AppState.audioEnabled) return;
    
    const clickSound = document.getElementById('click-sound');
    if (clickSound) {
        clickSound.currentTime = 0;
        clickSound.play().catch(e => console.log('Sound play failed:', e));
    }
}

/**
 * Scroll effects and interactions
 */
function initializeScrollEffects() {
    // Parallax effect for hero section
    window.addEventListener('scroll', throttle(() => {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.parallax-element');
        
        parallaxElements.forEach(element => {
            const speed = element.dataset.speed || 0.5;
            element.style.transform = `translateY(${scrolled * speed}px)`;
        });
        
        // Hide/show audio controls based on scroll
        const audioControls = document.querySelector('.audio-controls');
        if (audioControls) {
            audioControls.style.opacity = scrolled > 100 ? '0.8' : '1';
        }
    }, 16));
}

/**
 * Easter eggs and special interactions
 */
function initializeEasterEggs() {
    const konamiCode = [
        'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
        'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
        'KeyB', 'KeyA'
    ];
    
    document.addEventListener('keydown', (e) => {
        AppState.konamiSequence.push(e.code);
        
        // Keep only last 10 keys
        if (AppState.konamiSequence.length > 10) {
            AppState.konamiSequence.shift();
        }
        
        // Check if konami code matches
        if (AppState.konamiSequence.join(',') === konamiCode.join(',')) {
            triggerKonamiEasterEgg();
            AppState.konamiSequence = [];
        }
    });
    
    // Hidden click counter
    let clickCount = 0;
    document.addEventListener('click', () => {
        clickCount++;
        if (clickCount === 50) {
            showToast('🎉 Wow! 50 clicks! You really love this website! 🎉');
        } else if (clickCount === 100) {
            showToast('🤯 100 clicks?! Sara must be REALLY special to you! 💖');
        }
    });
    
    // Time-based messages
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) {
        console.log('🌅 Good morning! Perfect time for birthday wishes!');
    } else if (hour >= 12 && hour < 18) {
        console.log('☀️ Good afternoon! Hope Sara is having a wonderful day!');
    } else if (hour >= 18 && hour < 22) {
        console.log('🌆 Good evening! Time to celebrate!');
    } else {
        console.log('🌙 Up late making sure everything is perfect for Sara? Sweet!');
    }
}

function triggerKonamiEasterEgg() {
    const easterEgg = document.createElement('div');
    easterEgg.className = 'easter-egg-surprise';
    easterEgg.innerHTML = `
        <h3>🎉 KONAMI CODE ACTIVATED! 🎉</h3>
        <p>You found the secret! Sara, you're not just beautiful, you're also curious and playful! 💖</p>
        <button onclick="this.parentElement.remove(); createMegaConfetti();" style="margin-top: 1rem; padding: 0.5rem 1rem; background: var(--gradient-primary); color: white; border: none; border-radius: 8px; cursor: pointer;">Amazing! 🚀</button>
    `;
    
    document.body.appendChild(easterEgg);
    
    // Make the entire page rainbow for 3 seconds
    document.body.style.animation = 'rainbow 0.5s linear infinite';
    setTimeout(() => {
        document.body.style.animation = '';
    }, 3000);
    
    playClickSound();
}

function createMegaConfetti() {
    for (let i = 0; i < 5; i++) {
        setTimeout(() => createConfettiBurst(), i * 300);
    }
}

/**
 * Confetti animation system
 */
function createConfettiBurst() {
    const container = document.getElementById('confetti-container');
    if (!container) return;
    
    const colors = ['#E31E24', '#FFD700', '#FF6B6B', '#E8B4B8', '#FFE4E8'];
    const shapes = ['circle', 'square', 'triangle'];
    
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            createConfettiPiece(container, colors, shapes);
        }, i * 20);
    }
    
    // Play confetti sound
    if (AppState.audioEnabled) {
        const confettiSound = document.getElementById('confetti-sound');
        if (confettiSound) {
            confettiSound.currentTime = 0;
            confettiSound.play().catch(e => console.log('Confetti sound failed:', e));
        }
    }
}

function createConfettiPiece(container, colors, shapes) {
    const piece = document.createElement('div');
    const color = colors[Math.floor(Math.random() * colors.length)];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    const size = Math.random() * 10 + 5;
    
    piece.style.cssText = `
        position: absolute;
        left: ${Math.random() * 100}vw;
        top: -10px;
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        pointer-events: none;
        z-index: 1000;
        animation: confettiFall ${Math.random() * 2 + 2}s linear forwards;
    `;
    
    if (shape === 'circle') {
        piece.style.borderRadius = '50%';
    } else if (shape === 'triangle') {
        piece.style.width = '0';
        piece.style.height = '0';
        piece.style.borderLeft = `${size/2}px solid transparent`;
        piece.style.borderRight = `${size/2}px solid transparent`;
        piece.style.borderBottom = `${size}px solid ${color}`;
        piece.style.background = 'transparent';
    }
    
    container.appendChild(piece);
    
    // Remove after animation
    setTimeout(() => {
        if (piece.parentNode) {
            piece.parentNode.removeChild(piece);
        }
    }, 4000);
}

/**
 * Accessibility features
 */
function initializeAccessibility() {
    // Skip to content link
    const skipLink = document.createElement('a');
    skipLink.href = '#hero';
    skipLink.textContent = 'Skip to content';
    skipLink.className = 'skip-link';
    skipLink.style.cssText = `
        position: absolute;
        top: -40px;
        left: 6px;
        background: var(--primary-red);
        color: white;
        padding: 8px;
        text-decoration: none;
        border-radius: 4px;
        z-index: 10000;
        transition: top 0.2s;
    `;
    
    skipLink.addEventListener('focus', () => {
        skipLink.style.top = '6px';
    });
    
    skipLink.addEventListener('blur', () => {
        skipLink.style.top = '-40px';
    });
    
    document.body.insertBefore(skipLink, document.body.firstChild);
    
    // Announce dynamic content changes
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    announcer.style.cssText = 'position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden;';
    document.body.appendChild(announcer);
    
    // Global announcer function
    window.announceToScreenReader = function(message) {
        announcer.textContent = message;
        setTimeout(() => {
            announcer.textContent = '';
        }, 1000);
    };
}

/**
 * Utility functions
 */
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--dark-gray);
        color: white;
        padding: 12px 24px;
        border-radius: 25px;
        z-index: 10000;
        font-size: 14px;
        font-weight: 600;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    // Animate in
    requestAnimationFrame(() => {
        toast.style.opacity = '1';
    });
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

// Export utilities for other scripts
window.AppUtils = {
    playClickSound,
    showToast,
    createConfettiBurst,
    announceToScreenReader: window.announceToScreenReader
};
