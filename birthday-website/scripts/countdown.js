/**
 * Robust Tunisia Birthday Countdown
 * - Dynamically targets next Aug 20 00:00:00 Africa/Tunis (auto next year after date passes)
 * - Drift-corrected per-second scheduler (aligns to real second boundary)
 * - Test mode: ?testCountdown=0.1 (minutes) and Alt+B manual trigger
 */
class TunisianBirthdayCountdown {
    constructor(){
        this.timezone = 'Africa/Tunis';
        this.birthdayMonth = 7; // August (0-based)
        this.birthdayDay = 20;  // 20th
        this.elements = {
            days: document.getElementById('days'),
            hours: document.getElementById('hours'),
            minutes: document.getElementById('minutes'),
            seconds: document.getElementById('seconds'),
            daysTop: document.getElementById('days-top'),
            hoursTop: document.getElementById('hours-top'),
            minutesTop: document.getElementById('minutes-top'),
            secondsTop: document.getElementById('seconds-top'),
            progressFill: document.getElementById('progress-fill'),
            birthdayMessage: document.getElementById('birthday-message')
        };
        this.lastValues = { days:-1, hours:-1, minutes:-1, seconds:-1 };
        this.isBirthday = false;
        this._tickerHandle = null;
        this._testMode = false;
        this.targetDate = this.computeNextTarget();
        this.initTestMode();
        this.attachShortcuts();
        this.checkIfBirthday();
        if(!this.isBirthday) this.startCountdown();
        this.updateProgress();
        this.startProgressUpdater();
        this.displayTimezoneInfo();
    }
    
    // ---- Time helpers ----
    nowLocal(){ return new Date(new Date().toLocaleString('en-US',{ timeZone:this.timezone })); }

        computeNextTarget(){
            const localNow = this.nowLocal();
            const year = localNow.getFullYear();
            const startThisYearUTC = this.localMidnightUTC(year); // start of birthday (00:00) this year
            const startThisYear = new Date(startThisYearUTC);
            const endThisYear = new Date(startThisYearUTC + 24*3600*1000); // exclusive end (next midnight)

            // If we're still before the birthday starts this year, target is this year's start.
            if(localNow < startThisYear) {
                this.birthdayStart = startThisYear;
                this.birthdayEnd = endThisYear;
                return startThisYear;
            }
            // If we're on the birthday day (between start and end), we keep target at start (past) so diff<=0 triggers celebration.
            if(localNow >= startThisYear && localNow < endThisYear){
                this.birthdayStart = startThisYear;
                this.birthdayEnd = endThisYear;
                return startThisYear; // ensures immediate celebration state
            }
            // Otherwise birthday has fully passed; set next year's start as target.
            const nextYearStartUTC = this.localMidnightUTC(year+1);
            this.birthdayStart = new Date(nextYearStartUTC);
            this.birthdayEnd = new Date(nextYearStartUTC + 24*3600*1000);
            return this.birthdayStart;
        }

    localMidnightUTC(year){
        // Build UTC instant for (year, month, day) 00:00 local via brute-force near typical offset.
        const guess = Date.UTC(year, this.birthdayMonth, this.birthdayDay-1, 23,0,0,0); // assume UTC+1
        const matches = (ms)=>{
            const parts = new Date(ms).toLocaleString('en-GB',{timeZone:this.timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).split(/[^0-9]/).filter(Boolean);
            return parseInt(parts[0])===year && parseInt(parts[1])===this.birthdayMonth+1 && parseInt(parts[2])===this.birthdayDay && parseInt(parts[3])===0;
        };
        if(matches(guess)) return guess;
        for(let h=-6; h<=6; h++){ const t = guess + h*3600*1000; if(matches(t)) return t; }
        return guess; // fallback
    }

    initTestMode(){
        try{ const p=new URLSearchParams(location.search); if(p.has('testCountdown')){ let m=parseFloat(p.get('testCountdown')); if(isNaN(m)||m<=0)m=0.2; this.targetDate=new Date(Date.now()+m*60000); this._testMode=true; console.log(`[TEST] target +${m}m =>`, this.targetDate); } }catch(e){ console.warn(e); }
    }

    attachShortcuts(){ document.addEventListener('keydown',e=>{ if(e.altKey && (e.key==='b'||e.key==='B')){ if(confirm('Trigger birthday now?')) this.triggerBirthday(); }}); }

        checkIfBirthday(){
            const now = this.nowLocal();
            if(this._testMode){
                if(now >= this.targetDate){ this.showBirthdayMessage(); this.isBirthday=true; }
                return;
            }
            // Use birthdayStart / End if present
            if(this.birthdayStart && this.birthdayEnd){
                if(now >= this.birthdayStart && now < this.birthdayEnd){
                    this.showBirthdayMessage();
                    this.isBirthday = true;
                    return;
                }
            }
            if(now >= this.targetDate){ // fallback (should only happen if structures not set yet)
                this.showBirthdayMessage();
                this.isBirthday = true;
            }
        }
    
        updateCountdown(){
            const now = this.nowLocal();
            // Birthday day logic (non-test mode)
            if(!this._testMode && this.birthdayStart && this.birthdayEnd){
                if(now >= this.birthdayStart && now < this.birthdayEnd){
                    if(!this.isBirthday){ this.showBirthdayMessage(); this.isBirthday=true; }
                    return;
                }
                // If we have passed end-of-day and previously showed birthday, roll over to next year automatically
                if(this.isBirthday && now >= this.birthdayEnd){
                    // set next year's target
                    const nextYearStartUTC = this.localMidnightUTC(now.getFullYear()+ (now.getMonth()>this.birthdayMonth || (now.getMonth()==this.birthdayMonth && now.getDate()>this.birthdayDay) ? 1 : 0));
                    this.targetDate = new Date(nextYearStartUTC);
                    this.birthdayStart = this.targetDate;
                    this.birthdayEnd = new Date(nextYearStartUTC + 24*3600*1000);
                    this.isBirthday = false; // resume countdown
                }
            }
            if(this.isBirthday) return; // after possible rollover
            const diff = this.targetDate.getTime() - now.getTime();
            if(diff <= 0){
                // Only treat as birthday for test mode or if inside day window setup failed
                if(this._testMode || !this.birthdayStart){ this.showBirthdayMessage(); this.isBirthday=true; }
                return;
            }
            const units = this.calculateTimeUnits(diff); this.displayTimeUnits(units); this.animateChanges(units);
        }
    
    calculateTimeUnits(timeLeft) {
        const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
        
        return { days, hours, minutes, seconds };
    }
    
    displayTimeUnits({ days, hours, minutes, seconds }) {
        this.updateFlip('days', days);
        this.updateFlip('hours', hours);
        this.updateFlip('minutes', minutes);
        this.updateFlip('seconds', seconds);
    }

    updateFlip(unit, value) {
        const bottom = this.elements[unit];
        const top = this.elements[unit + 'Top'];
        if (!bottom || !top) return;
        const newVal = this.formatNumber(value);
        if (bottom.textContent === newVal) return; // no change

        // Prepare animation: set top to old value, bottom will animate to new.
        top.textContent = bottom.textContent; // current shown becomes top half
        bottom.textContent = newVal; // target value in bottom
        const flipWrapper = bottom.parentElement;
        if (flipWrapper) {
            flipWrapper.classList.remove('animate');
            // trigger reflow
            void flipWrapper.offsetWidth;
            flipWrapper.classList.add('animate');
        }
    }
    
    animateChanges({ days, hours, minutes, seconds }) {
        // Animate number changes with flip effect
        this.animateNumberChange('days', days, this.lastValues.days);
        this.animateNumberChange('hours', hours, this.lastValues.hours);
        this.animateNumberChange('minutes', minutes, this.lastValues.minutes);
        this.animateNumberChange('seconds', seconds, this.lastValues.seconds);
        
        // Update last values
        this.lastValues = { days, hours, minutes, seconds };
        
        // Special animations for milestones
        this.checkMilestones({ days, hours, minutes, seconds });
    }
    
    animateNumberChange(unit, newValue, oldValue) {
        if (newValue !== oldValue && oldValue !== -1) {
            const element = this.elements[unit];
            if (element) {
                element.classList.add('changing');
                setTimeout(() => {
                    element.classList.remove('changing');
                }, 500);
                
                // Play sound effect for seconds
                if (unit === 'seconds' && window.AppUtils) {
                    window.AppUtils.playClickSound();
                }
            }
        }
    }
    
    checkMilestones({ days, hours, minutes, seconds }) {
        // Special celebrations for milestones
        if (days === 1 && hours === 0 && minutes === 0 && seconds === 0) {
            this.celebrateMilestone('🎉 Only 1 day left! 🎉');
            if (window.AppUtils) {
                window.AppUtils.createConfettiBurst();
            }
        } else if (days === 0 && hours === 1 && minutes === 0 && seconds === 0) {
            this.celebrateMilestone('⏰ Final countdown! Just 1 hour to go! ⏰');
            if (window.AppUtils) {
                window.AppUtils.createConfettiBurst();
            }
        } else if (days === 0 && hours === 0 && minutes === 10 && seconds === 0) {
            this.celebrateMilestone('🔥 10 minutes until Sara\'s birthday! 🔥');
        } else if (days === 0 && hours === 0 && minutes === 1 && seconds === 0) {
            this.celebrateMilestone('💖 1 minute left! Get ready to celebrate! 💖');
        } else if (days === 0 && hours === 0 && minutes === 0 && seconds === 10) {
            this.celebrateMilestone('⚡ 10 seconds! ⚡');
            this.startFinalCountdown();
        }
    }
    
    startFinalCountdown() {
        // Extra exciting animation for final 10 seconds
        document.body.classList.add('final-countdown');
        
        // Remove class after 10 seconds
        setTimeout(() => {
            document.body.classList.remove('final-countdown');
        }, 10000);
    }
    
    celebrateMilestone(message) {
        if (window.AppUtils) {
            window.AppUtils.showToast(message);
        }
        
        // Announce to screen readers
        if (window.announceToScreenReader) {
            window.announceToScreenReader(message);
        }
        
        console.log(`🎂 Milestone: ${message}`);
    }
    
    updateProgress(){
        if(!this.elements.progressFill || this._testMode) return;
        const prevDayStart = new Date(this.targetDate.getTime() - 24*3600*1000);
        const total = this.targetDate.getTime() - prevDayStart.getTime();
        const elapsed = this.nowLocal().getTime() - prevDayStart.getTime();
        const pct = Math.max(0, Math.min(100, (elapsed/total)*100));
        this.elements.progressFill.style.width = pct + '%';
    }
    startProgressUpdater(){ setInterval(()=>{ if(!this.isBirthday) this.updateProgress(); }, 60000); }

    startCountdown(){
        const tick = () => {
            this.updateCountdown();
            if(!this.isBirthday){
                const now = Date.now();
                const delay = 1000 - (now % 1000) + 5;
                this._tickerHandle = setTimeout(tick, delay);
            }
        };
        tick();
    }
    
    showBirthdayMessage() {
        if (this.elements.birthdayMessage) {
            this.elements.birthdayMessage.classList.remove('hidden');
            this.elements.birthdayMessage.classList.add('success-animation');
        }
        
        // Hide countdown display
        const countdownDisplay = document.querySelector('.countdown-display');
        if (countdownDisplay) {
            countdownDisplay.style.opacity = '0.3';
        }
        
        // Fill progress bar completely
        if (this.elements.progressFill) {
            this.elements.progressFill.style.width = '100%';
        }
        
        // Celebrate!
        setTimeout(() => {
            if (window.AppUtils) {
                window.AppUtils.createConfettiBurst();
                window.AppUtils.showToast('🎉 HAPPY BIRTHDAY SARA! 🎉');
            }
        }, 1000);
        
    if(this._tickerHandle) clearTimeout(this._tickerHandle);
        
        // Announce birthday
        if (window.announceToScreenReader) {
            window.announceToScreenReader('Happy Birthday Sara! Today is your special day!');
        }
        
        console.log('🎂🎉 HAPPY BIRTHDAY SARA! 🎉🎂');
    }
    
    formatNumber(num) {
        return num.toString().padStart(2, '0');
    }
    
    displayTimezoneInfo(){
        const tzEl = document.querySelector('.timezone-info');
        if(!tzEl) return;
        const opts = { timeZone:this.timezone, year:'numeric', month:'long', day:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit', timeZoneName:'short' };
        const render=()=>{ const now=this.nowLocal(); tzEl.innerHTML=`Tunisia Time<br><small style="opacity:.8;">${now.toLocaleString('en-US',opts)}</small>`; };
        render(); setInterval(render,1000);
    }
    
    // Public method to get time remaining (useful for other scripts)
    getTimeRemaining(){ const diff=this.targetDate.getTime()-this.nowLocal().getTime(); if(diff<=0) return {days:0,hours:0,minutes:0,seconds:0,isBirthday:true}; return {...this.calculateTimeUnits(diff),isBirthday:false}; }
    triggerBirthday(){ console.log('🎂 Manual trigger'); this.showBirthdayMessage(); this.isBirthday=true; }
}

// Advanced countdown features
class CountdownEffects {
    constructor(countdown) {
        this.countdown = countdown;
        this.init();
    }
    
    init() {
        this.addHoverEffects();
        this.addClickEffects();
        this.addKeyboardShortcuts();
    }
    
    addHoverEffects() {
        const countdownItems = document.querySelectorAll('.countdown-item');
        countdownItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                item.style.transform = 'translateY(-5px) scale(1.05)';
                item.style.boxShadow = '0 12px 40px rgba(227, 30, 36, 0.2)';
            });
            
            item.addEventListener('mouseleave', () => {
                item.style.transform = 'translateY(0) scale(1)';
                item.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.1)';
            });
        });
    }
    
    addClickEffects() {
        const countdownItems = document.querySelectorAll('.countdown-item');
        countdownItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                const units = ['days', 'hours', 'minutes', 'seconds'];
                const unit = units[index];
                const remaining = this.countdown.getTimeRemaining();
                
                if (remaining[unit] !== undefined) {
                    const messages = {
                        days: `${remaining.days} day(s) until Sara's birthday! 📅`,
                        hours: `${remaining.hours} hour(s) to go! ⏰`,
                        minutes: `${remaining.minutes} minute(s) remaining! ⏱️`,
                        seconds: `${remaining.seconds} second(s) left! ⚡`
                    };
                    
                    if (window.AppUtils) {
                        window.AppUtils.showToast(messages[unit]);
                        window.AppUtils.playClickSound();
                    }
                }
                
                // Add click animation
                item.style.animation = 'pulse 0.6s ease-in-out';
                setTimeout(() => {
                    item.style.animation = '';
                }, 600);
            });
        });
    }
    
    addKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.altKey && e.key === 't') {
                // Alt+T: Show time remaining
                const remaining = this.countdown.getTimeRemaining();
                if (!remaining.isBirthday) {
                    const message = `Time until Sara's birthday: ${remaining.days}d ${remaining.hours}h ${remaining.minutes}m ${remaining.seconds}s`;
                    if (window.AppUtils) {
                        window.AppUtils.showToast(message);
                    }
                    console.log(message);
                }
            } else if (e.altKey && e.key === 'b') {
                // Alt+B: Test birthday trigger (for development)
                if (confirm('Trigger birthday celebration? (This is for testing only)')) {
                    this.countdown.triggerBirthday();
                }
            }
        });
    }
}

// Initialize countdown when DOM is loaded
document.addEventListener('DOMContentLoaded',()=>{ if(document.getElementById('days')){ const c=new TunisianBirthdayCountdown(); const e=new CountdownEffects(c); window.TunisianCountdown=c; const r=c.getTimeRemaining(); console.log('🕐 Countdown init. Target (Tunisia local):', c.targetDate.toLocaleString('en-US',{timeZone:c.timezone})); if(!r.isBirthday) console.log(`⏳ Remaining: ${r.days}d ${r.hours}h ${r.minutes}m ${r.seconds}s`); }});

// Export for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TunisianBirthdayCountdown, CountdownEffects };
}
