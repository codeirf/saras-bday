/**
 * SARA'S BIRTHDAY WEBSITE - ANIMATIONS CONTROLLER
 * Advanced animation system with performance optimization
 */

class AnimationController {
    constructor() {
        this.animations = new Map();
        this.observers = new Map();
        this.rafCallbacks = new Set();
        this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.performanceMode = this.detectPerformanceMode();
        
        this.init();
    }
    
    init() {
        this.setupIntersectionObserver();
        this.setupPerformanceOptimizations();
        this.initializePageAnimations();
        this.bindEvents();
        
        console.log(`🎨 Animation Controller initialized (Performance mode: ${this.performanceMode})`);
    }
    
    detectPerformanceMode() {
        // Simple performance detection based on device capabilities
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        const memory = navigator.deviceMemory || 4; // Default to 4GB if not available
        
        if (this.isReducedMotion) return 'minimal';
        if (memory < 2 || (connection && connection.effectiveType === 'slow-2g')) return 'low';
        if (memory >= 8 && !connection || connection.effectiveType === '4g') return 'high';
        return 'medium';
    }
    
    setupIntersectionObserver() {
        const options = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.triggerElementAnimation(entry.target);
                }
            });
        }, options);
        
        this.observers.set('main', observer);
        
        // Observe all animation targets
        this.observeAnimationTargets();
    }
    
    observeAnimationTargets() {
        const observer = this.observers.get('main');
        
        // Standard scroll animations
        document.querySelectorAll('[class*="fade-in"], [class*="slide-"], [class*="scale-in"]').forEach(el => {
            observer.observe(el);
        });
        
        // Section-specific animations
    document.querySelectorAll('.message-card, .photo-card, .countdown-item').forEach(el => {
            observer.observe(el);
        });
    }
    
    triggerElementAnimation(element) {
        const animationType = this.getAnimationType(element);
        
        if (this.isReducedMotion) {
            element.style.opacity = '1';
            element.style.transform = 'none';
            return;
        }
        
    // childhood-item animation removed
        switch (animationType) {
            case 'fade-in':
                this.animateFadeIn(element);
                break;
            case 'slide-left':
                this.animateSlideIn(element, 'left');
                break;
            case 'slide-right':
                this.animateSlideIn(element, 'right');
                break;
            case 'slide-up':
                this.animateSlideIn(element, 'up');
                break;
            case 'scale-in':
                this.animateScaleIn(element);
                break;
            case 'stagger':
                this.animateStagger(element);
                break;
            default:
                this.animateFadeIn(element);
        }
    }
    
    getAnimationType(element) {
        const classes = element.className;
        if (classes.includes('fade-in')) return 'fade-in';
        if (classes.includes('slide-left')) return 'slide-left';
        if (classes.includes('slide-right')) return 'slide-right';
        if (classes.includes('slide-up')) return 'slide-up';
        if (classes.includes('scale-in')) return 'scale-in';
        if (classes.includes('stagger')) return 'stagger';
        return 'fade-in';
    }
    
    animateFadeIn(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        
        this.requestAnimationFrame(() => {
            element.style.transition = 'opacity 0.8s ease-out, transform 0.8s ease-out';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        });
    }
    
    animateSlideIn(element, direction) {
        const transforms = {
            left: 'translateX(-50px)',
            right: 'translateX(50px)',
            up: 'translateY(50px)'
        };
        
        element.style.opacity = '0';
        element.style.transform = transforms[direction];
        
        this.requestAnimationFrame(() => {
            element.style.transition = 'opacity 0.8s ease-out, transform 0.8s ease-out';
            element.style.opacity = '1';
            element.style.transform = 'translate(0, 0)';
        });
    }
    
    animateScaleIn(element) {
        element.style.opacity = '0';
        element.style.transform = 'scale(0.8)';
        
        this.requestAnimationFrame(() => {
            element.style.transition = 'opacity 0.6s ease-out, transform 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            element.style.opacity = '1';
            element.style.transform = 'scale(1)';
        });
    }
    
    animateStagger(container) {
        const children = container.querySelectorAll('[class*="stagger-item"]');
        
        children.forEach((child, index) => {
            child.style.opacity = '0';
            child.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                child.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';
                child.style.opacity = '1';
                child.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }
    
    setupPerformanceOptimizations() {
        // Reduce animations based on performance mode
        if (this.performanceMode === 'low') {
            document.documentElement.style.setProperty('--timing-fast', '0.1s');
            document.documentElement.style.setProperty('--timing-medium', '0.2s');
            document.documentElement.style.setProperty('--timing-slow', '0.3s');
        }
        
        // Use will-change property strategically
        this.optimizeWillChange();
        
        // Setup RAF throttling for low-end devices
        if (this.performanceMode === 'low') {
            this.setupRAFThrottling();
        }
    }
    
    optimizeWillChange() {
        const animatedElements = document.querySelectorAll('.countdown-number, .message-card, .photo-card');
        
        animatedElements.forEach(element => {
            element.addEventListener('animationstart', () => {
                element.style.willChange = 'transform, opacity';
            });
            
            element.addEventListener('animationend', () => {
                element.style.willChange = 'auto';
            });
        });
    }
    
    setupRAFThrottling() {
        let rafThrottle = false;
        const originalRAF = window.requestAnimationFrame;
        
        window.requestAnimationFrame = (callback) => {
            if (rafThrottle) return;
            rafThrottle = true;
            
            originalRAF(() => {
                callback();
                setTimeout(() => {
                    rafThrottle = false;
                }, 16); // Limit to ~30fps instead of 60fps
            });
        };
    }
    
    initializePageAnimations() {
        // Hero section animations
        this.animateHeroSection();
        
        // Initialize floating elements
        this.initializeFloatingElements();
        
        // Setup mouse trail (high performance mode only)
        if (this.performanceMode === 'high') {
            this.initializeMouseTrail();
        }
        
        // Initialize parallax effects
        if (this.performanceMode !== 'low') {
            this.initializeParallax();
        }
    }
    
    animateHeroSection() {
        const heroElements = {
            title: document.querySelector('.hero-title'),
            subtitle: document.querySelector('.hero-subtitle'),
            balloons: document.querySelectorAll('.balloon'),
            scrollIndicator: document.querySelector('.scroll-indicator')
        };
        
        // Animate title words with stagger
        if (heroElements.title) {
            const words = heroElements.title.querySelectorAll('.word');
            words.forEach((word, index) => {
                const delay = parseInt(word.dataset.delay) || (index * 500);
                
                setTimeout(() => {
                    if (!this.isReducedMotion) {
                        word.style.animation = 'fadeInUp 1s cubic-bezier(0.4, 0, 0.2, 1) forwards';
                    } else {
                        word.style.opacity = '1';
                        word.style.transform = 'none';
                    }
                }, delay);
            });
        }
        
        // Animate subtitle
        if (heroElements.subtitle) {
            setTimeout(() => {
                if (!this.isReducedMotion) {
                    heroElements.subtitle.style.animation = 'fadeInUp 1s cubic-bezier(0.4, 0, 0.2, 1) forwards';
                } else {
                    heroElements.subtitle.style.opacity = '1';
                    heroElements.subtitle.style.transform = 'none';
                }
            }, 2000);
        }
        
        // Animate scroll indicator
        if (heroElements.scrollIndicator) {
            setTimeout(() => {
                if (!this.isReducedMotion) {
                    heroElements.scrollIndicator.style.animation = 'fadeInUp 1s cubic-bezier(0.4, 0, 0.2, 1) forwards';
                } else {
                    heroElements.scrollIndicator.style.opacity = '1';
                    heroElements.scrollIndicator.style.transform = 'none';
                }
            }, 3000);
        }
    }
    
    initializeFloatingElements() {
        if (this.isReducedMotion) return;
        
        const floatingElements = document.querySelectorAll('.balloon, .floating');
        
        floatingElements.forEach((element, index) => {
            const duration = 3 + Math.random() * 2; // 3-5 seconds
            const delay = index * 0.5; // Stagger the animations
            
            element.style.animation = `float ${duration}s ease-in-out infinite`;
            element.style.animationDelay = `${delay}s`;
        });
    }
    
    initializeMouseTrail() {
        const trail = [];
        const trailLength = 10;
        
        document.addEventListener('mousemove', (e) => {
            if (this.performanceMode !== 'high') return;
            
            // Throttle mouse trail for performance
            if (trail.length % 3 !== 0) return;
            
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                left: ${e.clientX}px;
                top: ${e.clientY}px;
                width: 4px;
                height: 4px;
                background: var(--primary-red);
                border-radius: 50%;
                pointer-events: none;
                z-index: 1000;
                opacity: 0.8;
                transition: opacity 0.5s ease-out;
            `;
            
            document.body.appendChild(particle);
            trail.push(particle);
            
            // Remove old particles
            if (trail.length > trailLength) {
                const oldParticle = trail.shift();
                oldParticle.style.opacity = '0';
                setTimeout(() => {
                    if (oldParticle.parentNode) {
                        oldParticle.parentNode.removeChild(oldParticle);
                    }
                }, 500);
            }
        });
    }
    
    initializeParallax() {
        const parallaxElements = document.querySelectorAll('[data-parallax]');
        
        if (parallaxElements.length === 0) return;
        
        const updateParallax = () => {
            const scrolled = window.pageYOffset;
            
            parallaxElements.forEach(element => {
                const speed = parseFloat(element.dataset.parallax) || 0.5;
                const yPos = scrolled * speed;
                element.style.transform = `translateY(${yPos}px)`;
            });
        };
        
        // Throttled scroll handler
        let ticking = false;
        const throttledParallax = () => {
            if (!ticking) {
                this.requestAnimationFrame(updateParallax);
                ticking = true;
            }
        };
        
        window.addEventListener('scroll', throttledParallax);
        this.rafCallbacks.add(updateParallax);
    }
    
    bindEvents() {
        // Handle window resize
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));
        
        // Handle visibility change
        document.addEventListener('visibilitychange', () => {
            this.handleVisibilityChange();
        });
        
        // Handle reduced motion preference changes
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        mediaQuery.addListener(() => {
            this.isReducedMotion = mediaQuery.matches;
            this.updateAnimationsForMotionPreference();
        });
    }
    
    handleResize() {
        // Recalculate parallax and other position-dependent animations
        if (this.performanceMode !== 'low') {
            this.initializeParallax();
        }
    }
    
    handleVisibilityChange() {
        if (document.hidden) {
            // Pause animations when tab is not visible
            this.pauseAnimations();
        } else {
            // Resume animations when tab becomes visible
            this.resumeAnimations();
        }
    }
    
    pauseAnimations() {
        document.querySelectorAll('*').forEach(element => {
            if (element.style.animationPlayState !== 'paused') {
                element.style.animationPlayState = 'paused';
                element.dataset.wasPlaying = 'true';
            }
        });
    }
    
    resumeAnimations() {
        document.querySelectorAll('*').forEach(element => {
            if (element.dataset.wasPlaying === 'true') {
                element.style.animationPlayState = 'running';
                delete element.dataset.wasPlaying;
            }
        });
    }
    
    updateAnimationsForMotionPreference() {
        if (this.isReducedMotion) {
            // Disable all animations
            document.querySelectorAll('*').forEach(element => {
                element.style.animation = 'none';
                element.style.transition = 'none';
            });
        }
    }
    
    // Public API methods
    createCustomAnimation(element, keyframes, options = {}) {
        if (this.isReducedMotion) {
            // Apply final state immediately
            const finalFrame = keyframes[keyframes.length - 1];
            Object.assign(element.style, finalFrame);
            return;
        }
        
        const animation = element.animate(keyframes, {
            duration: options.duration || 1000,
            easing: options.easing || 'ease-out',
            fill: options.fill || 'forwards',
            ...options
        });
        
        const animationId = `custom_${Date.now()}_${Math.random()}`;
        this.animations.set(animationId, animation);
        
        animation.addEventListener('finish', () => {
            this.animations.delete(animationId);
        });
        
        return animation;
    }
    
    morphElement(element, targetStyles, duration = 1000) {
        const currentStyles = window.getComputedStyle(element);
        const keyframes = [];
        
        // Create start keyframe
        const startFrame = {};
        Object.keys(targetStyles).forEach(prop => {
            startFrame[prop] = currentStyles[prop];
        });
        keyframes.push(startFrame);
        
        // Create end keyframe
        keyframes.push(targetStyles);
        
        return this.createCustomAnimation(element, keyframes, { duration });
    }
    
    pulseElement(element, intensity = 1.1, duration = 600) {
        const keyframes = [
            { transform: 'scale(1)' },
            { transform: `scale(${intensity})` },
            { transform: 'scale(1)' }
        ];
        
        return this.createCustomAnimation(element, keyframes, { duration });
    }
    
    shakeElement(element, intensity = 10, duration = 600) {
        const keyframes = [
            { transform: 'translateX(0)' },
            { transform: `translateX(-${intensity}px)` },
            { transform: `translateX(${intensity}px)` },
            { transform: `translateX(-${intensity}px)` },
            { transform: `translateX(${intensity}px)` },
            { transform: 'translateX(0)' }
        ];
        
        return this.createCustomAnimation(element, keyframes, { duration });
    }
    
    // Utility methods
    requestAnimationFrame(callback) {
        return window.requestAnimationFrame(callback);
    }
    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    // Cleanup method
    destroy() {
        // Clear all observers
        this.observers.forEach(observer => observer.disconnect());
        this.observers.clear();
        
        // Cancel all animations
        this.animations.forEach(animation => animation.cancel());
        this.animations.clear();
        
        // Clear RAF callbacks
        this.rafCallbacks.clear();
        
        console.log('🧹 Animation Controller destroyed');
    }
}

// Advanced animation helpers
class AnimationHelpers {
    static createSparkleEffect(element, duration = 2000) {
        const sparkles = [];
        const sparkleCount = 12;
        
        for (let i = 0; i < sparkleCount; i++) {
            const sparkle = document.createElement('div');
            sparkle.style.cssText = `
                position: absolute;
                width: 4px;
                height: 4px;
                background: var(--gold);
                border-radius: 50%;
                pointer-events: none;
                opacity: 0;
                z-index: 1000;
            `;
            
            const angle = (i / sparkleCount) * Math.PI * 2;
            const distance = 30 + Math.random() * 20;
            const x = Math.cos(angle) * distance;
            const y = Math.sin(angle) * distance;
            
            element.appendChild(sparkle);
            sparkles.push(sparkle);
            
            // Animate sparkle
            sparkle.animate([
                { 
                    opacity: 0, 
                    transform: `translate(0, 0) scale(0)` 
                },
                { 
                    opacity: 1, 
                    transform: `translate(${x}px, ${y}px) scale(1)`,
                    offset: 0.5 
                },
                { 
                    opacity: 0, 
                    transform: `translate(${x * 1.5}px, ${y * 1.5}px) scale(0)` 
                }
            ], {
                duration,
                easing: 'ease-out'
            }).addEventListener('finish', () => {
                if (sparkle.parentNode) {
                    sparkle.parentNode.removeChild(sparkle);
                }
            });
        }
    }
    
    static createTypewriterEffect(element, text, speed = 50) {
        element.textContent = '';
        let i = 0;
        
        const typeWriter = () => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, speed);
            }
        };
        
        typeWriter();
    }
    
    static createCountUpEffect(element, start, end, duration = 2000) {
        const range = end - start;
        const increment = range / (duration / 16);
        let current = start;
        
        const updateNumber = () => {
            current += increment;
            if (current >= end) {
                current = end;
                element.textContent = Math.round(current);
                return;
            }
            
            element.textContent = Math.round(current);
            requestAnimationFrame(updateNumber);
        };
        
        updateNumber();
    }
}

// Initialize animation controller when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.AnimationController = new AnimationController();
    window.AnimationHelpers = AnimationHelpers;
    
    console.log('🎭 Advanced animations system loaded');
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AnimationController, AnimationHelpers };
}
