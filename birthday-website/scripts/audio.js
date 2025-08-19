/**
 * SARA'S BIRTHDAY WEBSITE - AUDIO CONTROLLER
 * Advanced audio system with Web Audio API
 */

class AudioController {
    constructor() {
        this.audioContext = null;
        this.audioSources = new Map();
        this.audioBuffers = new Map();
        this.currentMusic = null;
        this.soundEnabled = false;
        this.musicEnabled = false;
        this.volume = {
            master: 0.7,
            music: 0.5,
            effects: 0.8
        };
        this.isInitialized = false;
        this.fadeIntervals = new Map();
        
        this.init();
    }
    
    async init() {
        try {
            // Initialize Web Audio API (requires user interaction)
            this.setupAudioElements();
            this.bindEvents();
            this.preloadAudioFiles();
            
            console.log('🎵 Audio Controller initialized');
        } catch (error) {
            console.warn('Audio initialization failed:', error);
            this.fallbackToHTMLAudio();
        }
    }
    
    async initializeAudioContext() {
        if (this.audioContext && this.audioContext.state !== 'closed') {
            return;
        }
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
            
            this.isInitialized = true;
            console.log('🎼 Web Audio API context created');
        } catch (error) {
            console.warn('Web Audio API not available:', error);
            this.fallbackToHTMLAudio();
        }
    }
    
    setupAudioElements() {
        // Audio file configurations
        this.audioConfig = {
            music: {
                birthday: {
                    src: ['assets/audio/birthday-melody.mp3', 'assets/audio/birthday-melody.ogg'],
                    loop: true,
                    volume: 0.4
                }
            },
            effects: {
                click: {
                    src: ['assets/audio/click.mp3', 'assets/audio/click.wav'],
                    volume: 0.6
                },
                confetti: {
                    src: ['assets/audio/confetti.mp3', 'assets/audio/confetti.wav'],
                    volume: 0.8
                },
                celebration: {
                    src: ['assets/audio/celebration.mp3', 'assets/audio/celebration.wav'],
                    volume: 0.7
                },
                notification: {
                    src: ['assets/audio/notification.mp3', 'assets/audio/notification.wav'],
                    volume: 0.5
                }
            }
        };
        
        // Create HTML audio elements as fallback
        this.createFallbackAudioElements();
    }
    
    createFallbackAudioElements() {
        const audioContainer = document.createElement('div');
        audioContainer.id = 'audio-container';
        audioContainer.style.display = 'none';
        document.body.appendChild(audioContainer);
        
        // Create background music element
        const bgMusic = document.createElement('audio');
        bgMusic.id = 'bg-music-fallback';
        bgMusic.loop = true;
        bgMusic.volume = this.volume.music;
        
        // Add multiple source formats
        this.audioConfig.music.birthday.src.forEach(src => {
            const source = document.createElement('source');
            source.src = src;
            source.type = `audio/${src.split('.').pop()}`;
            bgMusic.appendChild(source);
        });
        
        audioContainer.appendChild(bgMusic);
        this.audioSources.set('bgMusic', bgMusic);
        
        // Create sound effect elements
        Object.entries(this.audioConfig.effects).forEach(([name, config]) => {
            const audio = document.createElement('audio');
            audio.id = `${name}-audio-fallback`;
            audio.volume = config.volume * this.volume.effects;
            
            config.src.forEach(src => {
                const source = document.createElement('source');
                source.src = src;
                source.type = `audio/${src.split('.').pop()}`;
                audio.appendChild(source);
            });
            
            audioContainer.appendChild(audio);
            this.audioSources.set(name, audio);
        });
    }
    
    async preloadAudioFiles() {
        if (!this.audioContext) return;
        
        const loadPromises = [];
        
        // Preload music
        Object.entries(this.audioConfig.music).forEach(([name, config]) => {
            loadPromises.push(this.loadAudioBuffer(name, config.src[0]));
        });
        
        // Preload effects
        Object.entries(this.audioConfig.effects).forEach(([name, config]) => {
            loadPromises.push(this.loadAudioBuffer(name, config.src[0]));
        });
        
        try {
            await Promise.all(loadPromises);
            console.log('🎶 Audio files preloaded');
        } catch (error) {
            console.warn('Some audio files failed to load:', error);
        }
    }
    
    async loadAudioBuffer(name, url) {
        try {
            const response = await fetch(url);
            const arrayBuffer = await response.arrayBuffer();
            const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
            this.audioBuffers.set(name, audioBuffer);
            return audioBuffer;
        } catch (error) {
            console.warn(`Failed to load audio: ${url}`, error);
            return null;
        }
    }
    
    bindEvents() {
        // User interaction required for audio
        const enableAudio = async () => {
            await this.initializeAudioContext();
            document.removeEventListener('click', enableAudio);
            document.removeEventListener('touchstart', enableAudio);
            document.removeEventListener('keydown', enableAudio);
        };
        
        document.addEventListener('click', enableAudio, { once: true });
        document.addEventListener('touchstart', enableAudio, { once: true });
        document.addEventListener('keydown', enableAudio, { once: true });
        
        // Visibility change handling
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseAllAudio();
            } else {
                this.resumeAudio();
            }
        });
        
        // Audio control buttons
        const musicToggle = document.getElementById('music-toggle');
        const soundToggle = document.getElementById('sound-toggle');
        
        if (musicToggle) {
            musicToggle.addEventListener('click', () => this.toggleMusic());
        }
        
        if (soundToggle) {
            soundToggle.addEventListener('click', () => this.toggleSounds());
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.altKey && e.key === 'm') {
                e.preventDefault();
                this.toggleMusic();
            } else if (e.altKey && e.key === 's') {
                e.preventDefault();
                this.toggleSounds();
            }
        });
    }
    
    // Public API methods
    async toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        
        const musicToggle = document.getElementById('music-toggle');
        if (musicToggle) {
            musicToggle.classList.toggle('active', this.musicEnabled);
            musicToggle.setAttribute('aria-pressed', this.musicEnabled);
        }
        
        if (this.musicEnabled) {
            await this.playBackgroundMusic();
        } else {
            this.stopBackgroundMusic();
        }
        
        this.showAudioFeedback(this.musicEnabled ? '🎵 Music On' : '🔇 Music Off');
        
        // Save preference
        localStorage.setItem('sara-birthday-music', this.musicEnabled);
    }
    
    toggleSounds() {
        this.soundEnabled = !this.soundEnabled;
        
        const soundToggle = document.getElementById('sound-toggle');
        if (soundToggle) {
            soundToggle.classList.toggle('active', this.soundEnabled);
            soundToggle.setAttribute('aria-pressed', this.soundEnabled);
        }
        
        this.showAudioFeedback(this.soundEnabled ? '🔊 Sounds On' : '🔇 Sounds Off');
        
        // Save preference
        localStorage.setItem('sara-birthday-sounds', this.soundEnabled);
    }
    
    async playBackgroundMusic(fadeIn = true) {
        if (!this.musicEnabled) return;
        
        try {
            if (this.audioContext && this.audioBuffers.has('birthday')) {
                await this.playWebAudioMusic(fadeIn);
            } else {
                await this.playFallbackMusic(fadeIn);
            }
        } catch (error) {
            console.warn('Failed to play background music:', error);
            await this.playFallbackMusic(fadeIn);
        }
    }
    
    async playWebAudioMusic(fadeIn = true) {
        if (this.currentMusic) {
            this.currentMusic.stop();
        }
        
        const buffer = this.audioBuffers.get('birthday');
        if (!buffer) return;
        
        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        
        source.buffer = buffer;
        source.loop = true;
        
        // Set initial volume
        gainNode.gain.setValueAtTime(fadeIn ? 0 : this.volume.music, this.audioContext.currentTime);
        
        // Connect nodes
        source.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Start playback
        source.start();
        this.currentMusic = source;
        
        // Fade in if requested
        if (fadeIn) {
            gainNode.gain.linearRampToValueAtTime(this.volume.music, this.audioContext.currentTime + 2);
        }
        
        console.log('🎼 Background music started (Web Audio)');
    }
    
    async playFallbackMusic(fadeIn = true) {
        const bgMusic = this.audioSources.get('bgMusic');
        if (!bgMusic) return;
        
        bgMusic.volume = fadeIn ? 0 : this.volume.music;
        
        try {
            await bgMusic.play();
            
            if (fadeIn) {
                this.fadeInAudio(bgMusic, this.volume.music, 2000);
            }
            
            console.log('🎼 Background music started (HTML Audio)');
        } catch (error) {
            console.warn('Failed to play fallback music:', error);
        }
    }
    
    stopBackgroundMusic(fadeOut = true) {
        if (this.currentMusic) {
            if (fadeOut && this.audioContext) {
                const gainNode = this.audioContext.createGain();
                gainNode.gain.setValueAtTime(this.volume.music, this.audioContext.currentTime);
                gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 1);
                
                setTimeout(() => {
                    if (this.currentMusic) {
                        this.currentMusic.stop();
                        this.currentMusic = null;
                    }
                }, 1000);
            } else {
                this.currentMusic.stop();
                this.currentMusic = null;
            }
        }
        
        const bgMusic = this.audioSources.get('bgMusic');
        if (bgMusic && !bgMusic.paused) {
            if (fadeOut) {
                this.fadeOutAudio(bgMusic, 1000, () => {
                    bgMusic.pause();
                    bgMusic.currentTime = 0;
                });
            } else {
                bgMusic.pause();
                bgMusic.currentTime = 0;
            }
        }
    }
    
    async playSound(soundName, options = {}) {
        if (!this.soundEnabled) return;
        
        try {
            if (this.audioContext && this.audioBuffers.has(soundName)) {
                await this.playWebAudioSound(soundName, options);
            } else {
                await this.playFallbackSound(soundName, options);
            }
        } catch (error) {
            console.warn(`Failed to play sound ${soundName}:`, error);
            await this.playFallbackSound(soundName, options);
        }
    }
    
    async playWebAudioSound(soundName, options = {}) {
        const buffer = this.audioBuffers.get(soundName);
        if (!buffer) return;
        
        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        
        source.buffer = buffer;
        
        // Apply options
        const volume = (options.volume || 1) * this.volume.effects;
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        
        if (options.playbackRate) {
            source.playbackRate.setValueAtTime(options.playbackRate, this.audioContext.currentTime);
        }
        
        // Connect and play
        source.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        source.start();
        
        // Auto-cleanup
        source.addEventListener('ended', () => {
            source.disconnect();
            gainNode.disconnect();
        });
    }
    
    async playFallbackSound(soundName, options = {}) {
        const audio = this.audioSources.get(soundName);
        if (!audio) return;
        
        // Clone audio element for overlapping sounds
        const audioClone = audio.cloneNode();
        audioClone.volume = (options.volume || 1) * this.volume.effects;
        
        if (options.playbackRate) {
            audioClone.playbackRate = options.playbackRate;
        }
        
        try {
            await audioClone.play();
            
            // Cleanup after playback
            audioClone.addEventListener('ended', () => {
                audioClone.remove();
            });
        } catch (error) {
            console.warn(`Failed to play fallback sound ${soundName}:`, error);
        }
    }
    
    // Convenience methods for common sounds
    async playClickSound() {
        await this.playSound('click');
    }
    
    async playConfettiSound() {
        await this.playSound('confetti', { volume: 0.8 });
    }
    
    async playCelebrationSound() {
        await this.playSound('celebration', { volume: 0.9 });
    }
    
    async playNotificationSound() {
        await this.playSound('notification', { volume: 0.6 });
    }
    
    // Audio effects
    fadeInAudio(audioElement, targetVolume, duration) {
        const steps = 30;
        const stepTime = duration / steps;
        const volumeStep = targetVolume / steps;
        let currentStep = 0;
        
        const fadeInterval = setInterval(() => {
            currentStep++;
            audioElement.volume = Math.min(volumeStep * currentStep, targetVolume);
            
            if (currentStep >= steps) {
                clearInterval(fadeInterval);
                this.fadeIntervals.delete(audioElement);
            }
        }, stepTime);
        
        this.fadeIntervals.set(audioElement, fadeInterval);
    }
    
    fadeOutAudio(audioElement, duration, callback) {
        const startVolume = audioElement.volume;
        const steps = 30;
        const stepTime = duration / steps;
        const volumeStep = startVolume / steps;
        let currentStep = 0;
        
        const fadeInterval = setInterval(() => {
            currentStep++;
            audioElement.volume = Math.max(startVolume - (volumeStep * currentStep), 0);
            
            if (currentStep >= steps) {
                clearInterval(fadeInterval);
                this.fadeIntervals.delete(audioElement);
                if (callback) callback();
            }
        }, stepTime);
        
        this.fadeIntervals.set(audioElement, fadeInterval);
    }
    
    crossfade(fromAudio, toAudio, duration) {
        this.fadeOutAudio(fromAudio, duration);
        setTimeout(() => {
            toAudio.play();
            this.fadeInAudio(toAudio, this.volume.music, duration);
        }, duration / 2);
    }
    
    // Volume controls
    setMasterVolume(volume) {
        this.volume.master = Math.max(0, Math.min(1, volume));
        this.updateAllVolumes();
    }
    
    setMusicVolume(volume) {
        this.volume.music = Math.max(0, Math.min(1, volume));
        
        if (this.currentMusic && this.audioContext) {
            // Update Web Audio volume
            // Note: This would require keeping a reference to the gain node
        }
        
        const bgMusic = this.audioSources.get('bgMusic');
        if (bgMusic) {
            bgMusic.volume = this.volume.music * this.volume.master;
        }
    }
    
    setSoundEffectsVolume(volume) {
        this.volume.effects = Math.max(0, Math.min(1, volume));
        this.updateAllVolumes();
    }
    
    updateAllVolumes() {
        this.audioSources.forEach((audio, name) => {
            if (name === 'bgMusic') {
                audio.volume = this.volume.music * this.volume.master;
            } else {
                const config = this.audioConfig.effects[name];
                if (config) {
                    audio.volume = config.volume * this.volume.effects * this.volume.master;
                }
            }
        });
    }
    
    // State management
    pauseAllAudio() {
        if (this.currentMusic) {
            this.currentMusic.stop();
        }
        
        this.audioSources.forEach(audio => {
            if (!audio.paused) {
                audio.pause();
                audio.dataset.wasPlaying = 'true';
            }
        });
    }
    
    resumeAudio() {
        if (this.musicEnabled) {
            this.playBackgroundMusic(false);
        }
        
        this.audioSources.forEach(audio => {
            if (audio.dataset.wasPlaying === 'true') {
                audio.play().catch(e => console.warn('Resume audio failed:', e));
                delete audio.dataset.wasPlaying;
            }
        });
    }
    
    // User feedback
    showAudioFeedback(message) {
        if (window.AppUtils && window.AppUtils.showToast) {
            window.AppUtils.showToast(message);
        }
        
        // Announce to screen readers
        if (window.announceToScreenReader) {
            window.announceToScreenReader(message);
        }
    }
    
    // Fallback for older browsers
    fallbackToHTMLAudio() {
        console.log('🔄 Falling back to HTML Audio API');
        this.isInitialized = true;
    }
    
    // Load user preferences
    loadPreferences() {
        const savedMusic = localStorage.getItem('sara-birthday-music');
        const savedSounds = localStorage.getItem('sara-birthday-sounds');
        
        if (savedMusic !== null) {
            this.musicEnabled = savedMusic === 'true';
        }
        
        if (savedSounds !== null) {
            this.soundEnabled = savedSounds === 'true';
        }
        
        // Update UI
        const musicToggle = document.getElementById('music-toggle');
        const soundToggle = document.getElementById('sound-toggle');
        
        if (musicToggle) {
            musicToggle.classList.toggle('active', this.musicEnabled);
        }
        
        if (soundToggle) {
            soundToggle.classList.toggle('active', this.soundEnabled);
        }
    }
    
    // Cleanup
    destroy() {
        // Stop all audio
        this.stopBackgroundMusic(false);
        
        // Clear intervals
        this.fadeIntervals.forEach(interval => clearInterval(interval));
        this.fadeIntervals.clear();
        
        // Close audio context
        if (this.audioContext) {
            this.audioContext.close();
        }
        
        // Remove audio elements
        const audioContainer = document.getElementById('audio-container');
        if (audioContainer) {
            audioContainer.remove();
        }
        
        console.log('🧹 Audio Controller destroyed');
    }
}

// Initialize audio controller
document.addEventListener('DOMContentLoaded', () => {
    window.AudioController = new AudioController();
    
    // Load user preferences after initialization
    setTimeout(() => {
        window.AudioController.loadPreferences();
    }, 100);
    
    // Make audio methods available globally
    window.playClickSound = () => window.AudioController.playClickSound();
    window.playConfettiSound = () => window.AudioController.playConfettiSound();
    window.playCelebrationSound = () => window.AudioController.playCelebrationSound();
    window.playNotificationSound = () => window.AudioController.playNotificationSound();
    
    console.log('🎵 Audio system initialized');
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AudioController };
}
