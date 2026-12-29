// ==========================================================================
// Kanan Jain — Personal Portfolio (React + Tailwind CSS)
// Built with empathy, clarity, and craft. Zero emojis.
// ==========================================================================

const { useState, useEffect, useRef, useMemo } = React;

// Import Firebase config & live GitHub/LeetCode activity helpers
import { firebaseConfig, isFirebaseConfigured } from './firebase-config.js';
import {
  getInitialCodingState,
  fetchCodingActivity,
  groupDaysByMonth,
  formatReadableDate,
  GITHUB_PROFILE_URL,
  LEETCODE_PROFILE_URL
} from './coding-stats.js?v=2.6';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getFirestore, collection, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';

let db = null;
if (isFirebaseConfigured()) {
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch (err) {
    console.warn('Firebase notice:', err.message);
  }
}

// ==========================================================================
// Hero Particle Background (Petals in Light Mode, Snow in Dark Mode)
// ==========================================================================
function HeroParticles({ isDark }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resize = () => {
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = canvas.parentElement.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor(canvas, isDark) {
        this.canvas = canvas;
        this.reset(isDark, true);
      }

      reset(isDark, initial = false) {
        this.x = Math.random() * this.canvas.width;
        this.y = initial ? Math.random() * this.canvas.height : -20;
        this.isDark = isDark;

        if (isDark) {
          // Soft Snowfall
          this.size = Math.random() * 2.4 + 1.2;
          this.speedY = Math.random() * 0.8 + 0.35;
          this.speedX = Math.random() * 0.4 - 0.2;
          this.opacity = Math.random() * 0.55 + 0.25;
          this.wobble = Math.random() * Math.PI * 2;
          this.wobbleSpeed = Math.random() * 0.015 + 0.008;
        } else {
          // Delicate Falling Flower Petals
          this.size = Math.random() * 7 + 5;
          this.speedY = Math.random() * 1.1 + 0.55;
          this.speedX = Math.random() * 0.5 - 0.25;
          this.opacity = Math.random() * 0.45 + 0.35;
          this.angle = Math.random() * Math.PI * 2;
          this.angularSpeed = (Math.random() - 0.5) * 0.02;
          this.wobble = Math.random() * Math.PI * 2;
          this.wobbleSpeed = Math.random() * 0.02 + 0.01;
          const colors = [
            'rgba(246, 226, 233, ',
            'rgba(238, 206, 217, ',
            'rgba(242, 214, 223, ',
            'rgba(224, 195, 205, '
          ];
          this.colorBase = colors[Math.floor(Math.random() * colors.length)];
        }
      }

      update(isDark) {
        if (this.isDark !== isDark) {
          this.reset(isDark);
        }
        this.wobble += this.wobbleSpeed;
        this.x += this.speedX + Math.sin(this.wobble) * 0.6;
        this.y += this.speedY;

        if (!isDark) {
          this.angle += this.angularSpeed;
        }

        if (this.y > this.canvas.height + 25 || this.x < -25 || this.x > this.canvas.width + 25) {
          this.reset(isDark, false);
        }
      }

      draw(ctx, isDark) {
        ctx.save();
        if (isDark) {
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
          ctx.shadowBlur = 4;
          ctx.shadowColor = 'rgba(255, 255, 255, 0.4)';
          ctx.fill();
        } else {
          ctx.translate(this.x, this.y);
          ctx.rotate(this.angle);
          ctx.beginPath();
          ctx.ellipse(0, 0, this.size, this.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fillStyle = `${this.colorBase}${this.opacity})`;
          ctx.fill();
        }
        ctx.restore();
      }
    }

    const particleCount = 38;
    const particles = Array.from({ length: particleCount }, () => new Particle(canvas, isDark));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update(isDark);
        p.draw(ctx, isDark);
      });
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isDark]);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 pointer-events-none z-0 w-full h-full"
    />
  );
}

// ==========================================================================
// Top Announcement Strip (Primary Target: Software / AI Internships)
// ==========================================================================
function AnnouncementStrip() {
  return (
    <div className="bg-[#F6E2E9] dark:bg-[#1C251E] text-[#1C241E] dark:text-[#E8F0E7] border-b border-[#B8CFB3]/40 dark:border-[#2E3C30] py-2 px-4 text-xs font-medium transition-colors">
      <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#4D684B] dark:bg-[#A3C49D] animate-pulse"></span>
          <span>Open to Software / AI Internships</span>
        </div>
        <div className="flex items-center gap-2 text-[#4A564C] dark:text-[#A3B4A2]">
          <span>BCA Student at IITM</span>
          <span>&middot;</span>
          <span>Delhi, India</span>
        </div>
      </div>
    </div>
  );
}

// ==========================================================================
// Simplified, Approachable Navigation Bar
// ==========================================================================
function Navbar({ isDark, setIsDark }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-[#FEFAF3]/90 dark:bg-[#141A15]/90 border-b border-[#B8CFB3]/30 dark:border-[#273529] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
        
        {/* Brand */}
        <a href="#hero" className="flex items-center gap-2 text-[#1C241E] dark:text-[#F2F6F2] group">
          <span className="font-serif italic text-2xl font-semibold text-[#4D684B] dark:text-[#A3C49D]">KJ</span>
          <span className="text-sm font-semibold tracking-tight">Kanan Jain</span>
        </a>

        {/* Desktop Links (Simple & Human) */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-[#4A564C] dark:text-[#A8BBA7]">
          <a href="#about" className="hover:text-[#4D684B] dark:hover:text-[#F2F6F2] transition-colors">About</a>
          <a href="#projects" className="hover:text-[#4D684B] dark:hover:text-[#F2F6F2] transition-colors">Projects</a>
          <a href="#skills" className="hover:text-[#4D684B] dark:hover:text-[#F2F6F2] transition-colors">Skills</a>
          <a href="#activity" className="hover:text-[#4D684B] dark:hover:text-[#F2F6F2] transition-colors">Activity</a>
          <a href="#experience" className="hover:text-[#4D684B] dark:hover:text-[#F2F6F2] transition-colors">Experience</a>
          <a href="#education" className="hover:text-[#4D684B] dark:hover:text-[#F2F6F2] transition-colors">Education</a>
          <a href="#contact" className="hover:text-[#4D684B] dark:hover:text-[#F2F6F2] transition-colors">Contact</a>
        </nav>

        {/* Actions & Theme Toggle */}
        <div className="hidden md:flex items-center gap-3">
          {/* Theme Toggle Button */}
          <button 
            onClick={() => setIsDark(!isDark)}
            aria-label="Toggle Theme"
            className="p-2 rounded-full border border-[#B8CFB3]/50 dark:border-[#2E3C30] text-[#4A564C] dark:text-[#F2F6F2] hover:bg-[#F6E2E9]/60 dark:hover:bg-[#1E281F] transition-all"
            title={isDark ? "Switch to Light Theme (Flower Petals)" : "Switch to Dark Theme (Snowfall)"}
          >
            <i className={`fas ${isDark ? 'fa-sun text-amber-300' : 'fa-moon text-[#4D684B]'}`}></i>
          </button>

          {/* Resume PDF */}
          <a 
            href="assets/Kanan_Jain_Resume_v2.pdf" 
            target="_blank" 
            download="Kanan_Jain_Resume_v2.pdf"
            className="px-4 py-2 rounded-full border border-[#84A282] text-xs font-semibold text-[#1C241E] dark:text-[#F2F6F2] hover:bg-[#B8CFB3]/30 dark:hover:bg-[#1E281F] transition-all flex items-center gap-2"
          >
            <i className="fas fa-file-pdf"></i>
            <span>Resume</span>
          </a>

          {/* Contact Button */}
          <a 
            href="#contact"
            className="px-4 py-2 rounded-full bg-[#4D684B] dark:bg-[#84A282] text-white text-xs font-semibold hover:bg-[#3B5139] dark:hover:bg-[#6E8B6C] transition-all shadow-sm"
          >
            Get in Touch
          </a>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <button 
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-full border border-[#B8CFB3]/50 dark:border-[#2E3C30] text-[#1C241E] dark:text-[#F2F6F2]"
          >
            <i className={`fas ${isDark ? 'fa-sun text-amber-300' : 'fa-moon text-[#4D684B]'}`}></i>
          </button>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#1C241E] dark:text-[#F2F6F2]"
            aria-label="Toggle Menu"
          >
            <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'} text-lg`}></i>
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FEFAF3] dark:bg-[#141A15] border-b border-[#B8CFB3]/40 dark:border-[#273529] px-6 py-6 flex flex-col gap-4 text-base font-medium text-[#1C241E] dark:text-[#F2F6F2]">
          <a href="#about" onClick={() => setMobileMenuOpen(false)}>About</a>
          <a href="#projects" onClick={() => setMobileMenuOpen(false)}>Projects</a>
          <a href="#skills" onClick={() => setMobileMenuOpen(false)}>Skills</a>
          <a href="#activity" onClick={() => setMobileMenuOpen(false)}>Activity</a>
          <a href="#experience" onClick={() => setMobileMenuOpen(false)}>Experience</a>
          <a href="#education" onClick={() => setMobileMenuOpen(false)}>Education</a>
          <a href="#certifications" onClick={() => setMobileMenuOpen(false)}>Certifications</a>
          <a href="#contact" onClick={() => setMobileMenuOpen(false)}>Contact</a>
          <div className="pt-2 flex flex-col gap-2">
            <a 
              href="assets/Kanan_Jain_Resume_v2.pdf" 
              target="_blank" 
              download="Kanan_Jain_Resume_v2.pdf"
              className="w-full text-center py-2.5 rounded-full border border-[#84A282] text-xs font-semibold"
            >
              <i className="fas fa-file-pdf mr-2"></i>Download Resume
            </a>
            <a 
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2.5 rounded-full bg-[#4D684B] text-white text-xs font-semibold"
            >
              Get in Touch
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

// ==========================================================================
// Hero Section with Canvas Background Particles
// ==========================================================================
function Hero({ isDark }) {
  return (
    <section id="hero" className="relative overflow-hidden py-6 sm:py-10 md:py-16 border-b border-[#B8CFB3]/25 dark:border-[#273529] transition-colors">
      
      {/* Particle background in Hero: Petals in light, Snow in dark */}
      <HeroParticles isDark={isDark} />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-center">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 flex flex-col items-start">
            
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F6E2E9] dark:bg-[#202C21] border border-[#F6E2E9] dark:border-[#2B3A2C] text-xs font-semibold text-[#4D684B] dark:text-[#A3C49D] uppercase tracking-wider mb-2.5 sm:mb-4">
              <span>Practical AI &middot; Accessible Web &amp; Mobile Apps</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.25rem] text-[#1C241E] dark:text-[#F2F6F2] font-normal leading-tight tracking-tight mb-2.5 sm:mb-4">
              BCA Student &amp; Developer building practical AI and accessible web/mobile apps.
            </h1>

            <p className="text-sm sm:text-base text-[#4A564C] dark:text-[#A8BBA7] leading-relaxed mb-4 sm:mb-6 max-w-xl">
              BCA student and developer building practical AI and accessible web/mobile applications in Python, JavaScript, React and Flutter, focusing on offline-first tools for low-connectivity users. Led Team BitVerse 404 on ORCA-Intel (Smart India Hackathon 2026 Nominee, ISRO challenge); Top 6 at Dextrix, Top 15 at Nexhack. Built LegalMind AI on the CUAD dataset (510 contracts, 41 clause categories). Seeking a software / AI internship.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 mb-4 sm:mb-6">
              <a 
                href="#projects" 
                className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-[#84A282] text-white font-medium text-xs sm:text-sm hover:bg-[#6F8E6D] transition-all shadow-md flex items-center gap-2"
              >
                <span>See My Projects</span>
                <i className="fas fa-arrow-down text-xs"></i>
              </a>
              <a 
                href="assets/Kanan_Jain_Resume_v2.pdf" 
                target="_blank" 
                download="Kanan_Jain_Resume_v2.pdf"
                className="px-4 py-2.5 sm:px-5 sm:py-3 rounded-full border border-[#B8CFB3] dark:border-[#354637] text-[#1C241E] dark:text-[#F2F6F2] font-medium text-xs sm:text-sm hover:bg-[#FEFAF3] dark:hover:bg-[#1A231C] transition-all flex items-center gap-2"
              >
                <i className="fas fa-file-pdf text-xs"></i>
                <span>Resume (PDF)</span>
              </a>
              <a 
                href="https://github.com/kananjn45" 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-3 py-2 text-[#4A564C] dark:text-[#A8BBA7] hover:text-[#1C241E] dark:hover:text-[#F2F6F2] text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5"
              >
                <i className="fab fa-github"></i>
                <span>GitHub</span>
              </a>
            </div>

            {/* 3 Flowing Value Highlights */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 pt-3 sm:pt-5 border-t border-[#B8CFB3]/30 dark:border-[#273529]">
              <div>
                <span className="font-mono text-xs font-semibold text-[#84A282] dark:text-[#A3C49D]">01</span>
                <strong className="block text-sm font-semibold text-[#1C241E] dark:text-[#F2F6F2] mt-0.5">Thoughtful Design</strong>
                <span className="text-xs text-[#526054] dark:text-[#8E9F90] mt-0.5 block">Accessible, calm interfaces that feel effortless.</span>
              </div>
              <div>
                <span className="font-mono text-xs font-semibold text-[#84A282] dark:text-[#A3C49D]">02</span>
                <strong className="block text-sm font-semibold text-[#1C241E] dark:text-[#F2F6F2] mt-0.5">Practical Solutions</strong>
                <span className="text-xs text-[#526054] dark:text-[#8E9F90] mt-0.5 block">Solving real human friction with technology.</span>
              </div>
              <div>
                <span className="font-mono text-xs font-semibold text-[#84A282] dark:text-[#A3C49D]">03</span>
                <strong className="block text-sm font-semibold text-[#1C241E] dark:text-[#F2F6F2] mt-0.5">Dependable Code</strong>
                <span className="text-xs text-[#526054] dark:text-[#8E9F90] mt-0.5 block">Fast, reliable software written with care and pride.</span>
              </div>
            </div>

          </div>

          {/* Right Portrait Column */}
          <div className="lg:col-span-5 flex justify-center mt-4 sm:mt-6 lg:mt-0">
            <div className="relative max-w-[260px] sm:max-w-sm w-full">
              
              {/* Photo Frame */}
              <div className="rounded-3xl overflow-hidden bg-[#F6E2E9]/70 dark:bg-[#1C261E] border border-[#B8CFB3]/60 dark:border-[#2E3C30] shadow-xl aspect-[4/4.8]">
                <img 
                  src="assets/profile.png" 
                  alt="Kanan Jain" 
                  className="w-full h-full object-cover object-top hover:scale-[1.02] transition-transform duration-500"
                />
              </div>

              {/* Approachable Floating Card */}
              <div className="absolute -bottom-3 left-2 right-2 sm:-bottom-4 sm:left-4 sm:right-4 bg-white/95 dark:bg-[#18221A]/95 backdrop-blur-sm border border-[#B8CFB3]/40 dark:border-[#2D3C2F] rounded-2xl p-2.5 sm:p-4 shadow-lg flex items-center gap-2.5 sm:gap-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#F6E2E9] dark:bg-[#253327] flex items-center justify-center text-[#4D684B] dark:text-[#A3C49D] text-sm sm:text-base shrink-0">
                  <i className="fas fa-heart"></i>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#1C241E] dark:text-[#F2F6F2] truncate">Woman in Tech & Builder</div>
                  <div className="text-[11px] text-[#526054] dark:text-[#95A796] truncate">Passionate about inclusive, real-world solutions</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

// ==========================================================================
// About Me Section (Authentic & Personal)
// ==========================================================================
function About() {
  return (
    <section id="about" className="py-6 sm:py-10 md:py-16 bg-white/50 dark:bg-[#161D17]/50 border-b border-[#B8CFB3]/25 dark:border-[#273529] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-start">
          
          <div className="lg:col-span-7">
            <span className="font-mono text-xs uppercase tracking-widest text-[#4D684B] dark:text-[#A3C49D] font-semibold">About Me</span>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#1C241E] dark:text-[#F2F6F2] font-normal mt-1 mb-3 sm:mb-5">
              A developer who cares about people, clarity, and genuine impact.
            </h2>
            <div className="space-y-3 text-[#4A564C] dark:text-[#A8BBA7] text-sm sm:text-base leading-relaxed">
              <p>
                My path into technology started with a simple belief: good software should make everyday life easier, not more complicated. As a BCA student at IITM Delhi, I enjoy working at the intersection of clean frontend interfaces, responsive web/mobile applications, and practical AI and data pipelines.
              </p>
              <p>
                From leading Team BitVerse 404 on ORCA-Intel (Smart India Hackathon 2026 Nominee for ISRO&apos;s coastal-safety challenge) to building offline tools that run with zero internet, I focus on understanding real human constraints first and shipping software that works reliably in low-connectivity environments.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 mt-4 sm:mt-6">
              <span className="px-3 py-1.5 rounded-full bg-[#FEFAF3] dark:bg-[#1E281F] border border-[#B8CFB3]/40 dark:border-[#2D3C2F] text-xs font-medium text-[#1C241E] dark:text-[#E8F0E7] flex items-center gap-1.5">
                <i className="fas fa-award text-[#84A282]"></i>
                <span>SIH 2026 Nominee &middot; Team Leader, BitVerse 404</span>
              </span>
              <span className="px-3 py-1.5 rounded-full bg-[#FEFAF3] dark:bg-[#1E281F] border border-[#B8CFB3]/40 dark:border-[#2D3C2F] text-xs font-medium text-[#1C241E] dark:text-[#E8F0E7] flex items-center gap-1.5">
                <i className="fas fa-trophy text-[#84A282]"></i>
                <span>Top 6 Dextrix & Top 15 Nexhack</span>
              </span>
              <span className="px-3 py-1.5 rounded-full bg-[#FEFAF3] dark:bg-[#1E281F] border border-[#B8CFB3]/40 dark:border-[#2D3C2F] text-xs font-medium text-[#1C241E] dark:text-[#E8F0E7] flex items-center gap-1.5">
                <i className="fas fa-graduation-cap text-[#84A282]"></i>
                <span>Class Representative, IITM Delhi</span>
              </span>
              <span className="px-3 py-1.5 rounded-full bg-[#FEFAF3] dark:bg-[#1E281F] border border-[#B8CFB3]/40 dark:border-[#2D3C2F] text-xs font-medium text-[#1C241E] dark:text-[#E8F0E7] flex items-center gap-1.5">
                <i className="fas fa-microphone text-[#84A282]"></i>
                <span>Lafz Literary & Debate Society</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FEFAF3] dark:bg-[#1A231B] border border-[#B8CFB3]/35 dark:border-[#2D3C2F] rounded-2xl p-4 sm:p-6 shadow-sm">
            <h3 className="font-serif text-lg sm:text-xl text-[#1C241E] dark:text-[#F2F6F2] font-semibold mb-3 sm:mb-4">What Drives My Work</h3>
            
            <div className="space-y-3 sm:space-y-4">
              <div className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-[#84A282] dark:bg-[#A3C49D] mt-1.5 shrink-0"></div>
                <div>
                  <strong className="block text-xs sm:text-sm font-semibold text-[#1C241E] dark:text-[#F2F6F2]">Accessibility by Default</strong>
                  <p className="text-xs text-[#526054] dark:text-[#95A796] mt-0.5 leading-relaxed">
                    Building tools that everyone can comfortably use, including sign language speakers and users in low-connectivity areas.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-[#84A282] dark:bg-[#A3C49D] mt-1.5 shrink-0"></div>
                <div>
                  <strong className="block text-xs sm:text-sm font-semibold text-[#1C241E] dark:text-[#F2F6F2]">Empathy in Engineering</strong>
                  <p className="text-xs text-[#526054] dark:text-[#95A796] mt-0.5 leading-relaxed">
                    Listening to real human friction before designing complex technical architectures.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-[#84A282] dark:bg-[#A3C49D] mt-1.5 shrink-0"></div>
                <div>
                  <strong className="block text-xs sm:text-sm font-semibold text-[#1C241E] dark:text-[#F2F6F2]">Community & Continuous Learning</strong>
                  <p className="text-xs text-[#526054] dark:text-[#95A796] mt-0.5 leading-relaxed">
                    Supporting peers, welcoming diverse ideas, and embracing new challenges with curiosity.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

// ==========================================================================
// Projects Section — Exact Six Projects Ordered to Match Resume
// ==========================================================================
function Projects() {
  const primaryProjects = [
    {
      id: "orca",
      title: "ORCA-Intel — Safe Sea Navigation for Fishermen",
      badge: "Smart India Hackathon 2026 Nominee (ISRO)",
      category: "Lead Project & Maritime Safety",
      lead: "Led the 6-student team BitVerse 404 on ISRO's coastal-safety challenge (SIH 2026 Nominee). ORCA-Intel runs 100% offline on an Android phone, guiding fishermen toward fishing zones and delivering a proactive 15-minute advance alert before approaching boundary waters.",
      highlights: [
        { label: "100% Works Without Internet", text: "Maps, sirens and spoken alerts run from a 5.8 MB harbour-downloaded pack with zero cellular data needed at sea." },
        { label: "Spoken Local Languages", text: "Speaks clear audio alerts in Hindi, Tamil, and Telugu so boat skippers stay focused." }
      ],
      metrics: [
        { num: "15 Mins", label: "Early Border Warning" },
        { num: "20–30%", label: "Designed to save 20–30% fuel" },
        { num: "Offline", label: "Zero Cellular Data Required" }
      ],
      tags: ["Flutter", "Python", "FastAPI", "SQLite", "Bhashini Voice AI"],
      github: "https://github.com/kananjn45/Orca-Intel"
    },
    {
      id: "legalmind",
      title: "LegalMind AI — Legal Contract Intelligence & Clause Risk Analysis",
      badge: "CUAD Dataset Capstone",
      category: "Applied AI & NLP",
      lead: "Clause classifier for 41 contractual categories on the CUAD dataset (510 contracts) using TF-IDF with Logistic Regression, plus a rule-based JSON risk engine flagging uncapped damages and one-sided termination clauses. Benchmarked a Keras ANN against classical models; shipped an interactive Streamlit app and a 4-page Power BI dashboard with DAX measures for clause distribution and risk heatmaps.",
      highlights: [
        { label: "Rule-Based JSON Risk Engine", text: "Flags uncapped damages and one-sided termination clauses automatically across commercial agreements." },
        { label: "Streamlit & 4-Page Power BI", text: "Shipped an interactive Streamlit app alongside a 4-page Power BI dashboard with DAX measures for clause distribution and risk heatmaps." }
      ],
      metrics: [
        { num: "510", label: "Contracts (CUAD Dataset)" },
        { num: "41", label: "Clause Categories" },
        { num: "TF-IDF + Keras ANN", label: "Classifier & Benchmark" }
      ],
      tags: ["Python", "Scikit-learn", "Keras", "Streamlit", "Power BI"],
      github: "https://github.com/kananjn45/LegalMindAI"
    },
    {
      id: "awaaz",
      title: "Awaaz Mobile — Real-Time Sign Language Translator",
      badge: "Top 6 Finalist, Dextrix Hackathon (Feb 2026)",
      category: "Mobile & Accessibility",
      lead: "Built during Dextrix Hackathon (Feb 2026) to bridge communication for deaf and hard-of-hearing individuals. Awaaz Mobile converts Indian Sign Language gestures directly from the phone camera into spoken voice and on-screen text in real time, running completely on-device without needing internet.",
      highlights: [
        { label: "Real-Time Hand Tracking", text: "Tracks 21 hand landmarks with MediaPipe to translate signs with zero cloud lag." },
        { label: "Completely Offline", text: "Runs a lightweight on-device neural network fully offline without any internet connection." }
      ],
      metrics: [
        { num: "Top 6", label: "Dextrix Hackathon (Feb 2026)" },
        { num: "21 Points", label: "MediaPipe Hand Tracking" },
        { num: "Zero Lag", label: "On-Device Offline Inference" }
      ],
      tags: ["Flutter", "MediaPipe", "TensorFlow Lite", "Python", "Chaquopy"],
      github: null
    }
  ];

  const secondaryProjects = [
    {
      id: "raksha",
      title: "Raksha — Zero-Internet Emergency Mesh Network",
      badge: "Top 15 Finalist, Nexhack (Sep 2026)",
      category: "Emergency & Safety",
      desc: "Built for disaster areas and cellular dead-zones. Uses Bluetooth Low Energy (BLE 5.0) and Wi-Fi Direct to relay encrypted 1-tap SOS distress signals device-to-device in a chain without mobile networks.",
      metrics: "BLE 5.0 + Wi-Fi Direct · AES-256 encrypted mesh",
      tags: ["Android", "BLE 5.0", "Wi-Fi Direct", "AES-256", "Offline Mesh"],
      github: null
    },
    {
      id: "setu",
      title: "SETU — Smart Soundbox Assistant for Retailers",
      badge: "Paytm Build for India Hackathon",
      category: "Retail Voice Assistant",
      desc: "Retailer voice assistant verifying QR payments aloud in Hindi, Tamil, and Telugu in under 3 seconds, with fake-screenshot detection and bank record checks for fast dispute resolution.",
      metrics: "< 45s resolution · < 3s voice reply · 3 languages",
      tags: ["Python", "Sarvam Voice AI", "FastAPI", "LangGraph", "Vision OCR"],
      github: "https://github.com/kananjn45/Setu-AI-Autonomous"
    },
    {
      id: "climate",
      title: "Climate Change ML & Data Analysis",
      badge: "Regression & Classification Pipelines",
      category: "Data Science & ML",
      desc: "Dual regression and classification pipelines on 25 years of Indian climate data (10 states, 3,120 records).",
      metrics: "R² ≈ 0.933 (regression) · 78.2% drought-classification accuracy",
      tags: ["Python", "Pandas", "Scikit-learn", "Seaborn", "Matplotlib"],
      github: "https://github.com/kananjn45/Climate-Change-ML-DA"
    }
  ];

  return (
    <section id="projects" className="scroll-mt-16 sm:scroll-mt-20 py-6 sm:py-10 md:py-16 border-b border-[#B8CFB3]/25 dark:border-[#273529] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        <div className="max-w-2xl mb-4 sm:mb-8">
          <span className="font-mono text-xs uppercase tracking-widest text-[#4D684B] dark:text-[#A3C49D] font-semibold">Featured Work</span>
          <h2 className="font-serif text-2xl sm:text-4xl text-[#1C241E] dark:text-[#F2F6F2] font-normal mt-1 mb-2">
            Projects Built with Purpose
          </h2>
          <p className="text-xs sm:text-base text-[#4A564C] dark:text-[#A8BBA7]">
            Selected engineering and AI projects combining offline reliability, accessibility, and data-driven pipelines.
          </p>
        </div>

        {/* Featured Full Project Cards (1: ORCA-Intel, 2: LegalMind AI, 3: Awaaz Mobile) */}
        <div className="space-y-4 sm:space-y-6 md:space-y-8 mb-5 sm:mb-8">
          {primaryProjects.map((p) => (
            <article 
              key={p.id}
              className="bg-white dark:bg-[#182119] border border-[#B8CFB3]/35 dark:border-[#2B3A2C] rounded-2xl sm:rounded-3xl p-4 sm:p-7 md:p-8 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-[#B8CFB3]/25 dark:border-[#273529] mb-3 sm:mb-5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[11px] sm:text-xs font-semibold uppercase text-[#4D684B] dark:text-[#A3C49D]">{p.category}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F6E2E9] dark:bg-[#223023] text-[11px] sm:text-xs font-medium text-[#1C241E] dark:text-[#DCE8DB]">{p.badge}</span>
                </div>
                {p.github && (
                  <a 
                    href={p.github} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#FEFAF3] dark:bg-[#1E281F] border border-[#B8CFB3]/40 dark:border-[#324334] text-[#4A564C] dark:text-[#DCE8DB] hover:text-[#1C241E] transition-colors"
                  >
                    <i className="fab fa-github"></i>
                    <span>GitHub</span>
                  </a>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
                
                <div className="lg:col-span-8">
                  <h3 className="font-serif text-lg sm:text-2xl lg:text-3xl text-[#1C241E] dark:text-[#F2F6F2] font-medium mb-2">
                    {p.title}
                  </h3>
                  <p className="text-xs sm:text-base text-[#4A564C] dark:text-[#A8BBA7] leading-relaxed mb-3 sm:mb-5">
                    {p.lead}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#243226] mb-3 sm:mb-5">
                    {p.highlights.map((h, i) => (
                      <div key={i}>
                        <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#4D684B] dark:text-[#A3C49D] mb-0.5">{h.label}</h4>
                        <p className="text-xs text-[#526054] dark:text-[#95A796] leading-relaxed">{h.text}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {p.tags.map((t, i) => (
                      <span key={i} className="font-mono text-[11px] sm:text-xs px-2.5 py-0.5 sm:py-1 rounded-md bg-[#FEFAF3] dark:bg-[#1A231B] border border-[#B8CFB3]/40 dark:border-[#2A392C] text-[#526054] dark:text-[#9FB2A1]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4 bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/40 dark:border-[#273529] rounded-xl sm:rounded-2xl p-3.5 sm:p-5 flex flex-row lg:flex-col justify-around lg:justify-start gap-2.5 sm:gap-4">
                  {p.metrics.map((m, i) => (
                    <div key={i} className="pb-0 lg:pb-2.5 border-b-0 lg:border-b border-[#B8CFB3]/25 dark:border-[#253227] last:border-b-0 last:pb-0 text-center lg:text-left">
                      <div className="font-serif text-base sm:text-xl font-bold text-[#4D684B] dark:text-[#A3C49D]">{m.num}</div>
                      <div className="text-[10px] sm:text-xs font-semibold text-[#526054] dark:text-[#8E9F90]">{m.label}</div>
                    </div>
                  ))}
                </div>

              </div>
            </article>
          ))}
        </div>

        {/* 3 Secondary Cards (4: Raksha, 5: SETU, 6: Climate Change ML & Data Analysis) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
          {secondaryProjects.map((sp) => (
            <div 
              key={sp.id}
              className="bg-white dark:bg-[#182119] border border-[#B8CFB3]/35 dark:border-[#2B3A2C] rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-sm hover:shadow transition-shadow"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[11px] font-semibold uppercase text-[#4D684B] dark:text-[#A3C49D]">{sp.category}</span>
                  {sp.github && (
                    <a
                      href={sp.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${sp.title} on GitHub`}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4D684B] dark:text-[#A3C49D] hover:underline"
                    >
                      <i className="fab fa-github"></i>
                      <span>GitHub</span>
                    </a>
                  )}
                </div>
                <div className="text-[11px] text-[#4D684B] dark:text-[#A3C49D] font-medium mb-1">{sp.badge}</div>
                <h4 className="font-serif text-base sm:text-lg font-medium text-[#1C241E] dark:text-[#F2F6F2] mb-1">{sp.title}</h4>
                <p className="text-xs text-[#526054] dark:text-[#95A796] leading-relaxed mb-2">{sp.desc}</p>
                {sp.metrics && (
                  <p className="font-mono text-[11px] font-medium text-[#4D684B] dark:text-[#A3C49D] mb-3">{sp.metrics}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-1 pt-2.5 border-t border-[#B8CFB3]/20 dark:border-[#243226]">
                {sp.tags.map((t, i) => (
                  <span key={i} className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#273529] text-[#526054] dark:text-[#95A796]">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

// ==========================================================================
// Skills Section (Concise Paired Tech Stack Synced with Resume)
// ==========================================================================
function Skills() {
  const groups = [
    { title: "Languages", items: ["Python", "JavaScript (ES6+)", "Dart", "SQL", "HTML5 & CSS3"] },
    { title: "Frontend & Mobile", items: ["React.js & Vite", "Flutter (Mobile)", "Tailwind CSS", "Bootstrap 5", "Responsive Design & WCAG"] },
    { title: "AI & Data", items: ["Scikit-learn & TF-IDF", "TensorFlow & Keras", "OpenCV & MediaPipe", "Pandas & NumPy", "Seaborn & Matplotlib", "Power BI & DAX"] },
    { title: "Backend & Tools", items: ["FastAPI & Streamlit", "Node.js & Express", "Firebase", "Socket.IO", "Git & GitHub", "Vercel & Netlify"] }
  ];

  return (
    <section id="skills" className="py-6 sm:py-10 md:py-16 bg-white/40 dark:bg-[#161D17]/40 border-b border-[#B8CFB3]/25 dark:border-[#273529] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        <div className="max-w-2xl mb-4 sm:mb-8">
          <span className="font-mono text-xs uppercase tracking-widest text-[#4D684B] dark:text-[#A3C49D] font-semibold">Toolkit</span>
          <h2 className="font-serif text-2xl sm:text-4xl text-[#1C241E] dark:text-[#F2F6F2] font-normal mt-1 mb-2">
            Technologies & Tools
          </h2>
          <p className="text-xs sm:text-base text-[#4A564C] dark:text-[#A8BBA7]">
            The languages, frameworks, and tools I use to bring ideas to life.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {groups.map((g, idx) => (
            <div 
              key={idx}
              className="bg-white dark:bg-[#182119] border border-[#B8CFB3]/35 dark:border-[#2B3A2C] rounded-2xl p-4 sm:p-5 shadow-sm"
            >
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#4D684B] dark:text-[#A3C49D] pb-2 border-b border-[#B8CFB3]/25 dark:border-[#273529] mb-2.5">
                {g.title}
              </h3>
              <ul className="space-y-1.5 sm:space-y-2">
                {g.items.map((item, i) => (
                  <li key={i} className="text-xs sm:text-sm text-[#4A564C] dark:text-[#A8BBA7] flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#84A282] shrink-0"></span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

// ==========================================================================
// GitHub & LeetCode Coding Activity Section (Light & Dark + Responsive)
// ==========================================================================
function LeetCodeMark({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M16.102 17.93l-2.697 2.607c-.466.467-1.111.662-1.823.662s-1.357-.195-1.824-.662l-4.332-4.363c-.467-.467-.702-1.15-.702-1.863s.235-1.357.702-1.824l4.319-4.38c.467-.467 1.125-.645 1.837-.645s1.357.195 1.823.662l2.697 2.606c.514.515 1.365.497 1.9-.038.535-.536.553-1.387.039-1.901l-2.609-2.636a5.055 5.055 0 0 0-2.445-1.337l2.467-2.503c.516-.514.498-1.366-.037-1.901-.535-.535-1.387-.552-1.902-.038l-10.1 10.101c-.981.982-1.494 2.337-1.494 3.835 0 1.498.513 2.895 1.494 3.875l4.347 4.361c.981.979 2.337 1.452 3.834 1.452s2.853-.512 3.835-1.494l2.609-2.637c.514-.514.496-1.365-.039-1.9s-1.386-.553-1.899-.039z"
        fill="currentColor"
      />
      <path
        d="M20.811 13.01H10.666c-.702 0-1.27.604-1.27 1.346s.568 1.346 1.27 1.346h10.145c.701 0 1.27-.604 1.27-1.346s-.569-1.346-1.27-1.346z"
        fill="#D97706"
      />
    </svg>
  );
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function LeetCodeSolvedWidget({ leetcode, isDark }) {
  const [hoveredDiff, setHoveredDiff] = useState(null);

  const hasCatalogTotals = Boolean(
    leetcode.totalQuestions && leetcode.totalEasy && leetcode.totalMedium && leetcode.totalHard
  );
  const totalQ = hasCatalogTotals ? leetcode.totalQuestions : 100;
  const totalGapDeg = 98; // Generous open bottom mouth so "0 Attempting" never touches arc tips
  const segGapDeg = 7;
  const totalSweep = 360 - totalGapDeg; // 262 deg
  const drawableSweep = totalSweep - segGapDeg * 2; // 248 deg

  const easyShare = (hasCatalogTotals ? leetcode.totalEasy : 25) / totalQ;
  const medShare = (hasCatalogTotals ? leetcode.totalMedium : 50) / totalQ;
  const hardShare = (hasCatalogTotals ? leetcode.totalHard : 25) / totalQ;

  const startDeg = 90 + totalGapDeg / 2; // 139 deg (bottom-left)
  const easyStart = startDeg;
  const easyEnd = easyStart + easyShare * drawableSweep;
  const medStart = easyEnd + segGapDeg;
  const medEnd = medStart + medShare * drawableSweep;
  const hardStart = medEnd + segGapDeg;
  const hardEnd = hardStart + hardShare * drawableSweep;

  const segments = [
    {
      key: 'easy',
      label: 'Easy',
      solved: leetcode.easySolved,
      total: leetcode.totalEasy,
      start: easyStart,
      end: easyEnd,
      color: isDark ? '#2DD4BF' : '#0D9488',
      trackColor: isDark ? 'rgba(45, 212, 191, 0.22)' : 'rgba(13, 148, 136, 0.16)',
      textClass: 'text-[#0D9488] dark:text-[#2DD4BF]'
    },
    {
      key: 'medium',
      label: 'Med.',
      solved: leetcode.mediumSolved,
      total: leetcode.totalMedium,
      start: medStart,
      end: medEnd,
      color: isDark ? '#FBBF24' : '#D97706',
      trackColor: isDark ? 'rgba(251, 191, 36, 0.22)' : 'rgba(217, 119, 6, 0.16)',
      textClass: 'text-[#D97706] dark:text-[#FBBF24]'
    },
    {
      key: 'hard',
      label: 'Hard',
      solved: leetcode.hardSolved,
      total: leetcode.totalHard,
      start: hardStart,
      end: hardEnd,
      color: isDark ? '#FB7185' : '#E11D48',
      trackColor: isDark ? 'rgba(251, 113, 133, 0.22)' : 'rgba(225, 29, 72, 0.16)',
      textClass: 'text-[#E11D48] dark:text-[#FB7185]'
    }
  ];

  const activeSegment = segments.find(s => s.key === hoveredDiff) || null;
  const centerValue = activeSegment ? activeSegment.solved : leetcode.totalSolved;
  const centerTotal = activeSegment ? activeSegment.total : leetcode.totalQuestions;
  const centerPercent = activeSegment && activeSegment.total
    ? `${((activeSegment.solved / activeSegment.total) * 100).toFixed(1)}%`
    : null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-5 my-auto py-1">
      {/* Multi-Segment Circular Gauge */}
      <div className="relative w-[160px] h-[160px] shrink-0 flex items-center justify-center">
        <svg
          viewBox="0 0 160 160"
          className="w-full h-full overflow-visible"
          role="img"
          aria-label={`LeetCode solved: ${leetcode.totalSolved}${leetcode.totalQuestions ? ` out of ${leetcode.totalQuestions}` : ''}`}
        >
          {segments.map(seg => {
            const span = seg.end - seg.start;
            const ratio = seg.total
              ? Math.min(1, Math.max(0, seg.solved / seg.total))
              : Math.min(1, Math.max(0, seg.solved / Math.max(1, leetcode.totalSolved || 1)));
            const activeSpan = seg.solved > 0 ? Math.max(0.6, ratio * span) : 0;
            const isDimmed = hoveredDiff && hoveredDiff !== seg.key;

            return (
              <g
                key={seg.key}
                className="cursor-pointer transition-opacity duration-200"
                style={{ opacity: isDimmed ? 0.35 : 1 }}
                onMouseEnter={() => setHoveredDiff(seg.key)}
                onMouseLeave={() => setHoveredDiff(null)}
              >
                <path
                  d={describeArc(80, 80, 65, seg.start, seg.end)}
                  fill="none"
                  stroke={seg.trackColor}
                  strokeWidth={hoveredDiff === seg.key ? 8 : 6.5}
                  strokeLinecap="round"
                />
                {activeSpan > 0 && (
                  <path
                    d={describeArc(80, 80, 65, seg.start, Math.min(seg.end, seg.start + activeSpan))}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={hoveredDiff === seg.key ? 8.5 : 7}
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none pb-2">
          <div className="flex items-baseline gap-0.5 leading-none">
            <span className="font-serif text-3xl font-semibold text-[#1C241E] dark:text-[#F2F6F2]">
              {centerValue}
            </span>
            {centerTotal ? (
              <span className="font-mono text-xs text-[#526054] dark:text-[#8E9F90]">
                /{centerTotal}
              </span>
            ) : null}
          </div>
          <div className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#4A564C] dark:text-[#A8BBA7]">
            {activeSegment ? (
              <span className={`font-semibold ${activeSegment.textClass}`}>
                {activeSegment.label}{centerPercent ? ` (${centerPercent})` : ''}
              </span>
            ) : (
              <>
                <i className="fas fa-check text-[#0D9488] dark:text-[#2DD4BF] text-[10px]"></i>
                <span>Solved</span>
              </>
            )}
          </div>
        </div>

        <div className="absolute bottom-2 inset-x-0 text-center pointer-events-none select-none font-mono text-[10px] text-[#526054] dark:text-[#8E9F90]">
          {leetcode.attempting ?? 0} Attempting
        </div>
      </div>

      {/* Stacked Easy / Med. / Hard Cards */}
      <div className="w-full sm:flex-1 flex flex-col gap-2.5">
        {segments.map(seg => {
          const isHovered = hoveredDiff === seg.key;
          const barPct = seg.total
            ? Math.max(2.5, (seg.solved / seg.total) * 100)
            : Math.max(6, (seg.solved / Math.max(1, leetcode.totalSolved || 1)) * 100);
          return (
            <div
              key={seg.key}
              onMouseEnter={() => setHoveredDiff(seg.key)}
              onMouseLeave={() => setHoveredDiff(null)}
              onClick={() => setHoveredDiff(hoveredDiff === seg.key ? null : seg.key)}
              className={`cursor-pointer rounded-xl px-3.5 py-2.5 bg-[#FEFAF3] dark:bg-[#131A14] border transition-all ${
                isHovered
                  ? 'border-[#84A282] dark:border-[#A3C49D] shadow-sm'
                  : 'border-[#B8CFB3]/30 dark:border-[#243226]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className={`text-xs font-semibold ${seg.textClass}`}>{seg.label}</span>
                <div className="font-mono text-xs sm:text-sm font-semibold text-[#1C241E] dark:text-[#F2F6F2]">
                  {seg.solved}
                  {seg.total ? (
                    <span className="text-[11px] font-normal text-[#526054] dark:text-[#8E9F90]">/{seg.total}</span>
                  ) : null}
                </div>
              </div>
              <div className="mt-1.5 h-1 w-full rounded-full bg-[#E7ECE4] dark:bg-[#222E24] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: seg.solved > 0 ? `${barPct}%` : '0%',
                    backgroundColor: seg.color
                  }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ActivityHeatmap({
  platformLabel,
  totalCount,
  unitSingular,
  unitPlural,
  activeDays,
  maxStreak,
  streakLabel,
  days,
  isDark
}) {
  const scrollRef = useRef(null);
  const [selectedCell, setSelectedCell] = useState(null);
  const months = useMemo(() => groupDaysByMonth(days), [days]);

  // On mobile/tablet, scroll smoothly to the latest months (rightmost end) initially
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (window.innerWidth < 1024) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [months.length]);

  const levelPalette = isDark
    ? ['#222E24', '#235A31', '#2F8544', '#3BB158', '#4FE071']
    : ['#E7ECE4', '#C4DEC0', '#8BB387', '#5B8258', '#385736'];

  const formatCellTooltip = (cell) => {
    const unit = cell.count === 1 ? unitSingular : unitPlural;
    const prefix = cell.count === 0 ? `No ${unitPlural}` : `${cell.count} ${unit}`;
    return `${prefix} on ${formatReadableDate(cell.date)}`;
  };

  return (
    <div>
      {/* Header Stats Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center flex-wrap gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#F6E2E9] dark:bg-[#223023] text-[#4D684B] dark:text-[#A3C49D]">
            {platformLabel}
          </span>
          <div className="text-sm sm:text-base text-[#1C241E] dark:text-[#F2F6F2]">
            <strong className="font-serif text-lg sm:text-xl font-semibold">{totalCount}</strong>{' '}
            <span className="text-xs sm:text-sm text-[#4A564C] dark:text-[#A8BBA7]">
              {totalCount === 1 ? unitSingular : unitPlural} in the past year
            </span>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-[#526054] dark:text-[#8E9F90]">
          <span>
            Total active days:{' '}
            <strong className="font-semibold text-[#1C241E] dark:text-[#F2F6F2]">{activeDays}</strong>
          </span>
          <span>
            {streakLabel}:{' '}
            <strong className="font-semibold text-[#1C241E] dark:text-[#F2F6F2]">{maxStreak}</strong>
          </span>
        </div>
      </div>

      {/* 12-Month Calendar Container */}
      <div className="rounded-xl sm:rounded-2xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#243226] p-3 sm:p-4">
        <div
          ref={scrollRef}
          className="overflow-x-auto pb-2"
          style={{ scrollbarWidth: 'thin' }}
        >
          <div className="inline-flex lg:flex items-start lg:justify-between gap-[5px] lg:gap-[6px] min-w-max lg:min-w-0 lg:w-full">
            {months.map((month) => (
              <div key={month.key} className="flex flex-col items-center shrink-0">
                <div className="flex gap-[2px]">
                  {month.weeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-[2px]">
                      {week.map((day, dIdx) => {
                        if (!day) {
                          return (
                            <span
                              key={dIdx}
                              className="w-[10px] h-[10px] lg:w-[11px] lg:h-[11px] rounded-[2px] bg-transparent pointer-events-none"
                              aria-hidden="true"
                            />
                          );
                        }
                        const isSelected = selectedCell?.date === day.date;
                        const bgColor = levelPalette[day.level] || levelPalette[0];
                        return (
                          <button
                            key={day.date}
                            type="button"
                            onMouseEnter={() => setSelectedCell(day)}
                            onMouseLeave={() => setSelectedCell(null)}
                            onFocus={() => setSelectedCell(day)}
                            onBlur={() => setSelectedCell(null)}
                            onClick={() => setSelectedCell(isSelected ? null : day)}
                            title={formatCellTooltip(day)}
                            aria-label={formatCellTooltip(day)}
                            className={`w-[10px] h-[10px] lg:w-[11px] lg:h-[11px] rounded-[2.5px] transition-transform duration-150 focus:outline-none ${
                              isSelected ? 'ring-1 ring-[#1C241E] dark:ring-[#F2F6F2] scale-125 z-10' : 'hover:scale-110'
                            }`}
                            style={{ backgroundColor: bgColor }}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
                <span className="mt-2 font-mono text-[10px] text-[#526054] dark:text-[#8E9F90] h-3.5 leading-none select-none">
                  {month.showLabel ? month.label : ''}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Readout + Intensity Legend */}
        <div className="mt-2.5 pt-2 border-t border-[#B8CFB3]/20 dark:border-[#243226] flex items-center justify-between flex-wrap gap-2 text-[11px] text-[#526054] dark:text-[#8E9F90]">
          <span className="font-mono truncate">
            {selectedCell ? formatCellTooltip(selectedCell) : 'Hover or tap any day for details'}
          </span>

          <div className="flex items-center gap-1.5 ml-auto">
            <span>Less</span>
            {levelPalette.map((color, idx) => (
              <span
                key={idx}
                className="w-2.5 h-2.5 rounded-[2px] inline-block"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CodingActivity({ isDark }) {
  const [activity, setActivity] = useState(() => getInitialCodingState());
  const [syncing, setSyncing] = useState(() => !getInitialCodingState().isFreshCache);

  useEffect(() => {
    if (activity.isFreshCache) {
      setSyncing(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const fresh = await fetchCodingActivity();
        if (!cancelled) {
          setActivity(fresh);
        }
      } catch {
        // Leave live states null so stale numbers are never displayed
      } finally {
        if (!cancelled) setSyncing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { github, leetcode, isLive } = activity;
  const showHeatmaps = Boolean(
    (github && github.contributions && github.contributions.length > 0) ||
    (leetcode && leetcode.days && leetcode.days.length > 0)
  );

  return (
    <section id="activity" className="scroll-mt-16 sm:scroll-mt-20 py-6 sm:py-10 md:py-16 border-b border-[#B8CFB3]/25 dark:border-[#273529] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5 sm:mb-8">
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-widest text-[#4D684B] dark:text-[#A3C49D] font-semibold">
              Code &amp; Consistency
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#1C241E] dark:text-[#F2F6F2] font-normal mt-1 mb-2">
              GitHub &amp; LeetCode Activity
            </h2>
            <p className="text-xs sm:text-base text-[#4A564C] dark:text-[#A8BBA7]">
              Live open-source contributions, repositories, and algorithmic problem-solving progress.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#182119] border border-[#B8CFB3]/40 dark:border-[#2B3A2C] text-[11px] font-mono text-[#4A564C] dark:text-[#A8BBA7]">
              <span className={`w-2 h-2 rounded-full ${syncing ? 'bg-amber-400 animate-pulse' : isLive ? 'bg-[#4D684B] dark:bg-[#4FE071]' : 'bg-[#84A282]'}`}></span>
              <span>{syncing ? 'Syncing live stats...' : isLive ? 'Live API synced' : 'Direct profile links'}</span>
            </span>
          </div>
        </div>

        {/* Row 1: Paired GitHub + LeetCode Summary Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 mb-4 sm:mb-6">

          {/* GitHub Card */}
          <div className="lg:col-span-6 bg-white dark:bg-[#182119] border border-[#B8CFB3]/35 dark:border-[#2B3A2C] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#B8CFB3]/25 dark:border-[#273529] mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/40 dark:border-[#2D3C2F] flex items-center justify-center text-[#1C241E] dark:text-[#F2F6F2] shrink-0">
                    <i className="fab fa-github text-lg"></i>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg sm:text-xl font-medium text-[#1C241E] dark:text-[#F2F6F2] leading-tight">
                      GitHub
                    </h3>
                    <span className="font-mono text-xs text-[#526054] dark:text-[#8E9F90] block truncate">
                      @kananjn45
                    </span>
                  </div>
                </div>

                <a
                  href={GITHUB_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/40 dark:border-[#2D3C2F] text-[#4A564C] dark:text-[#DCE8DB] hover:border-[#84A282] hover:text-[#1C241E] dark:hover:text-white transition-colors shrink-0"
                >
                  <span>Profile</span>
                  <i className="fas fa-arrow-up-right-from-square text-[10px]"></i>
                </a>
              </div>

              {github ? (
                <>
                  {/* 4 Key Live GitHub Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
                    {github.totalContributions !== null && (
                      <div className="rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#243226] px-3 py-2.5">
                        <div className="font-serif text-xl font-semibold text-[#4D684B] dark:text-[#A3C49D]">
                          {github.totalContributions}
                        </div>
                        <div className="text-[11px] font-medium leading-tight text-[#526054] dark:text-[#8E9F90]">Contributions in the past year</div>
                      </div>
                    )}
                    {github.publicRepos !== null && (
                      <div className="rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#243226] px-3 py-2.5">
                        <div className="font-serif text-xl font-semibold text-[#1C241E] dark:text-[#F2F6F2]">
                          {github.publicRepos}
                        </div>
                        <div className="text-[11px] font-medium text-[#526054] dark:text-[#8E9F90]">Public Repos</div>
                      </div>
                    )}
                    {github.totalStars !== null && (
                      <div className="rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#243226] px-3 py-2.5">
                        <div className="font-serif text-xl font-semibold text-[#1C241E] dark:text-[#F2F6F2]">
                          {github.totalStars}
                        </div>
                        <div className="text-[11px] font-medium text-[#526054] dark:text-[#8E9F90]">Total Stars</div>
                      </div>
                    )}
                    {github.activeDays !== null && (
                      <div className="rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#243226] px-3 py-2.5">
                        <div className="font-serif text-xl font-semibold text-[#1C241E] dark:text-[#F2F6F2]">
                          {github.activeDays}
                        </div>
                        <div className="text-[11px] font-medium text-[#526054] dark:text-[#8E9F90]">Active Days</div>
                      </div>
                    )}
                  </div>

                  {/* Language Mix Bar — lists all repository languages summing to 100% */}
                  {github.languages && github.languages.length > 0 && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#4D684B] dark:text-[#A3C49D]">
                          Repository Languages
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full overflow-hidden flex gap-[2px] bg-[#E7ECE4] dark:bg-[#222E24] mb-2">
                        {github.languages.map((lang) => (
                          <div
                            key={lang.name}
                            title={`${lang.name}: ${lang.percent}%`}
                            style={{ width: `${lang.exactPercent ?? lang.percent}%`, backgroundColor: lang.color }}
                            className="h-full first:rounded-l-full last:rounded-r-full"
                          />
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1">
                        {github.languages.map((lang) => (
                          <span key={lang.name} className="inline-flex items-center gap-1.5 text-[11px] text-[#4A564C] dark:text-[#A8BBA7]">
                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: lang.color }}></span>
                            <span>{lang.name}</span>
                            <span className="font-mono text-[10px] text-[#526054] dark:text-[#8E9F90]">{lang.percent}%</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : syncing ? (
                <div className="space-y-3 py-4 animate-pulse" aria-label="Loading live GitHub statistics">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[0, 1, 2, 3].map(i => (
                      <div key={i} className="h-16 rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#243226]"></div>
                    ))}
                  </div>
                  <div className="h-12 rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#243226]"></div>
                </div>
              ) : (
                <div className="rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#243226] p-4 text-xs text-[#526054] dark:text-[#8E9F90] my-2">
                  Live GitHub statistics could not be loaded right now. View repositories and contribution activity directly on{' '}
                  <a href={GITHUB_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#4D684B] dark:text-[#A3C49D] underline">
                    github.com/kananjn45
                  </a>.
                </div>
              )}
            </div>

            {/* Recently Active Repositories Footer */}
            {github && github.recentRepos && github.recentRepos.length > 0 && (
              <div className="pt-3 border-t border-[#B8CFB3]/25 dark:border-[#273529]">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#526054] dark:text-[#8E9F90] block mb-2">
                  Recently Active Repositories
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {github.recentRepos.map((repo) => (
                    <a
                      key={repo.name}
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/35 dark:border-[#273529] hover:border-[#84A282] text-xs text-[#1C241E] dark:text-[#E8F0E7] transition-colors"
                    >
                      <i className="fas fa-code-branch text-[10px] text-[#4D684B] dark:text-[#A3C49D]"></i>
                      <span className="font-medium">{repo.name}</span>
                      {repo.language && (
                        <span className="font-mono text-[10px] text-[#526054] dark:text-[#8E9F90]">&middot; {repo.language}</span>
                      )}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* LeetCode Card (Live Solved Gauge + Easy/Med/Hard, Badges Excluded) */}
          <div className="lg:col-span-6 bg-white dark:bg-[#182119] border border-[#B8CFB3]/35 dark:border-[#2B3A2C] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#B8CFB3]/25 dark:border-[#273529] mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/40 dark:border-[#2D3C2F] flex items-center justify-center text-[#1C241E] dark:text-[#F2F6F2] shrink-0">
                    <LeetCodeMark className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg sm:text-xl font-medium text-[#1C241E] dark:text-[#F2F6F2] leading-tight">
                      LeetCode
                    </h3>
                    <span className="font-mono text-xs text-[#526054] dark:text-[#8E9F90] block truncate">
                      @05737hK6SI
                    </span>
                  </div>
                </div>

                <a
                  href={LEETCODE_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/40 dark:border-[#2D3C2F] text-[#4A564C] dark:text-[#DCE8DB] hover:border-[#84A282] hover:text-[#1C241E] dark:hover:text-white transition-colors shrink-0"
                >
                  <span>Profile</span>
                  <i className="fas fa-arrow-up-right-from-square text-[10px]"></i>
                </a>
              </div>

              {leetcode ? (
                <LeetCodeSolvedWidget leetcode={leetcode} isDark={isDark} />
              ) : syncing ? (
                <div className="flex flex-col sm:flex-row items-center gap-4 py-2 animate-pulse" aria-label="Loading live LeetCode statistics">
                  <div className="w-[152px] h-[152px] rounded-full bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#243226] shrink-0"></div>
                  <div className="w-full flex-1 space-y-2.5">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="h-12 rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#243226]"></div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/30 dark:border-[#243226] p-4 text-xs text-[#526054] dark:text-[#8E9F90] my-2">
                  Live LeetCode statistics could not be loaded right now. View solved problems and submission activity directly on{' '}
                  <a href={LEETCODE_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#4D684B] dark:text-[#A3C49D] underline">
                    leetcode.com/u/05737hK6SI
                  </a>.
                </div>
              )}
            </div>

            {/* Subtle Footer: Primary Language & Latest Accepted */}
            {leetcode && (leetcode.primaryLanguage || (leetcode.recentAccepted && leetcode.recentAccepted.length > 0)) && (
              <div className="pt-3 mt-4 border-t border-[#B8CFB3]/25 dark:border-[#273529] flex items-center justify-between flex-wrap gap-2 text-xs text-[#526054] dark:text-[#8E9F90]">
                {leetcode.primaryLanguage && (
                  <span className="inline-flex items-center gap-1.5">
                    <i className="fas fa-terminal text-[10px] text-[#4D684B] dark:text-[#A3C49D]"></i>
                    <span>Primary: <strong className="font-semibold text-[#1C241E] dark:text-[#F2F6F2]">{leetcode.primaryLanguage}</strong></span>
                  </span>
                )}

                {leetcode.recentAccepted && leetcode.recentAccepted.length > 0 && (
                  <a
                    href={`https://leetcode.com/problems/${leetcode.recentAccepted[0].slug}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#4D684B] dark:hover:text-[#A3C49D] transition-colors truncate max-w-full"
                  >
                    <i className="fas fa-circle-check text-[10px] text-[#0D9488] dark:text-[#2DD4BF]"></i>
                    <span className="truncate">Latest: {leetcode.recentAccepted[0].title}</span>
                  </a>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Row 2: Live Yearly Heatmaps */}
        {showHeatmaps && (
          <div className="bg-white dark:bg-[#182119] border border-[#B8CFB3]/35 dark:border-[#2B3A2C] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm space-y-6">
            {github && github.contributions && github.contributions.length > 0 && (
              <ActivityHeatmap
                platformLabel="GitHub"
                totalCount={github.totalContributions}
                unitSingular="contribution"
                unitPlural="contributions"
                activeDays={github.activeDays}
                maxStreak={github.maxStreak}
                streakLabel="All-time max streak"
                days={github.contributions}
                isDark={isDark}
              />
            )}

            {github && github.contributions.length > 0 && leetcode && leetcode.days && leetcode.days.length > 0 && (
              <div className="border-t border-[#B8CFB3]/25 dark:border-[#273529]"></div>
            )}

            {leetcode && leetcode.days && leetcode.days.length > 0 && (
              <ActivityHeatmap
                platformLabel="LeetCode"
                totalCount={leetcode.totalSubmissions}
                unitSingular="submission"
                unitPlural="submissions"
                activeDays={leetcode.activeDays}
                maxStreak={leetcode.maxStreak}
                streakLabel="All-time max streak"
                days={leetcode.days}
                isDark={isDark}
              />
            )}
          </div>
        )}

      </div>
    </section>
  );
}

// ==========================================================================
// Experience & Journey Timeline (Newest First, Aligned with Resume)
// ==========================================================================
function Experience() {
  const entries = [
    {
      year: "Sep 2026",
      badge: "Top 15 Finalist",
      title: "Nexhack Hackathon — Built Raksha",
      org: "National Collegiate Hackathon",
      desc: "Ranked in the Top 15 for building Raksha, a zero-internet peer-to-peer phone mesh system that relays encrypted emergency distress signals across cellular dead-zones."
    },
    {
      year: "Jun 2026 – Aug 2026",
      badge: "Summer Trainee",
      title: "Summer Trainee, AI Using Python — ShapeMySkills by DUCAT, Delhi (Jun 2026 – Aug 2026)",
      org: "Applied AI & Machine Learning Training",
      desc: "Engineered the capstone LegalMind AI on the CUAD dataset (510 contracts, 41 clause categories), combining a TF-IDF and Logistic Regression classifier with a rule-based JSON risk engine. Built deep learning benchmarks using a Keras MLP, shipped an interactive Streamlit application, authored an IEEE SRS-style specification, and delivered a 4-page Power BI executive dashboard."
    },
    {
      year: "2026",
      badge: "SIH 2026 Nominee",
      title: "Team Leader, BitVerse 404 — ORCA-Intel (Smart India Hackathon 2026 Nominee)",
      org: "Nominated by Institute of Information Technology and Management (IITM)",
      desc: "Led a 6-student team on ISRO's coastal-safety challenge (Smart India Hackathon 2026 Nominee), building ORCA-Intel — a 100% offline Android app guiding fishermen toward fishing zones with proactive 15-minute border alerts."
    },
    {
      year: "Feb 2026",
      badge: "Top 6 Finalist",
      title: "Dextrix Hackathon — Built Awaaz Mobile",
      org: "36-Hour Engineering Sprint",
      desc: "Awarded Top 6 Finalist for creating Awaaz Mobile, an offline real-time Indian Sign Language translator turning gestures into text and speech on-device."
    },
    {
      year: "2025 – Present",
      badge: "Campus Leadership",
      title: "Class Representative & Lafz Literary & Debate Society",
      org: "IITM Delhi (GGSIP University)",
      desc: "Class Representative, IITM Delhi; Lafz Literary & Debate Society member (speaker, event coordinator)."
    }
  ];

  return (
    <section id="experience" className="scroll-mt-16 sm:scroll-mt-20 py-6 sm:py-10 md:py-16 bg-white/40 dark:bg-[#161D17]/40 border-b border-[#B8CFB3]/25 dark:border-[#273529] transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        <div className="mb-4 sm:mb-8">
          <span className="font-mono text-xs uppercase tracking-widest text-[#4D684B] dark:text-[#A3C49D] font-semibold">Journey</span>
          <h2 className="font-serif text-2xl sm:text-4xl text-[#1C241E] dark:text-[#F2F6F2] font-normal mt-1 mb-2">
            Experience &amp; Milestones
          </h2>
          <p className="text-xs sm:text-base text-[#4A564C] dark:text-[#A8BBA7]">
            Milestones from hackathons, technical training, and campus leadership.
          </p>
        </div>

        <div className="space-y-4 sm:space-y-6">
          {entries.map((item, idx) => (
            <div 
              key={idx}
              className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 pb-4 sm:pb-6 border-b border-[#B8CFB3]/25 dark:border-[#273529] last:border-b-0 last:pb-0"
            >
              <div className="md:col-span-4">
                <span className="font-mono text-xs font-semibold text-[#1C241E] dark:text-[#F2F6F2]">{item.year}</span>
                <span className="block mt-1 text-[11px] font-semibold text-[#4D684B] dark:text-[#A3C49D] px-2 py-0.5 rounded bg-[#F6E2E9] dark:bg-[#1E281F] w-fit">
                  {item.badge}
                </span>
              </div>
              <div className="md:col-span-8">
                <h3 className="font-serif text-base sm:text-lg font-medium text-[#1C241E] dark:text-[#F2F6F2] mb-0.5">{item.title}</h3>
                <div className="text-xs italic text-[#4D684B] dark:text-[#A3C49D] mb-1">{item.org}</div>
                <p className="text-xs sm:text-sm text-[#4A564C] dark:text-[#A8BBA7] leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

// ==========================================================================
// Education Section (Dedicated Section Matching Resume)
// ==========================================================================
function Education() {
  const coursework = [
    "Data Structures & Algorithms",
    "Database Systems (SQL)",
    "OOP",
    "Web Technologies",
    "Software Engineering"
  ];

  return (
    <section id="education" className="scroll-mt-16 sm:scroll-mt-20 py-6 sm:py-10 md:py-16 border-b border-[#B8CFB3]/25 dark:border-[#273529] transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="mb-4 sm:mb-8">
          <span className="font-mono text-xs uppercase tracking-widest text-[#4D684B] dark:text-[#A3C49D] font-semibold">Academics</span>
          <h2 className="font-serif text-2xl sm:text-4xl text-[#1C241E] dark:text-[#F2F6F2] font-normal mt-1 mb-2">
            Education
          </h2>
        </div>

        <div className="bg-white dark:bg-[#182119] border border-[#B8CFB3]/35 dark:border-[#2B3A2C] rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-7 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-4 border-b border-[#B8CFB3]/25 dark:border-[#273529] mb-4">
            <div>
              <h3 className="font-serif text-lg sm:text-2xl font-medium text-[#1C241E] dark:text-[#F2F6F2]">
                Bachelor of Computer Applications (BCA)
              </h3>
              <div className="text-xs sm:text-sm font-medium text-[#4D684B] dark:text-[#A3C49D] mt-1">
                Institute of Information Technology and Management (IITM), Delhi
              </div>
              <div className="text-xs italic text-[#526054] dark:text-[#8E9F90] mt-0.5">
                Affiliated with Guru Gobind Singh Indraprastha University
              </div>
            </div>
            <span className="font-mono text-xs font-semibold px-3 py-1 rounded-full bg-[#F6E2E9] dark:bg-[#223023] text-[#4D684B] dark:text-[#A3C49D] w-fit shrink-0">
              2025–2028
            </span>
          </div>

          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#526054] dark:text-[#8E9F90] block mb-2">
              Relevant Coursework
            </span>
            <div className="flex flex-wrap gap-2">
              {coursework.map((course) => (
                <span
                  key={course}
                  className="font-mono text-xs px-3 py-1 rounded-lg bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/40 dark:border-[#273529] text-[#1C241E] dark:text-[#E8F0E7]"
                >
                  {course}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ==========================================================================
// Certifications Section (Cisco Networking Academy Only)
// ==========================================================================
function Certifications() {
  return (
    <section id="certifications" className="scroll-mt-16 sm:scroll-mt-20 py-6 sm:py-10 md:py-14 bg-white/40 dark:bg-[#161D17]/40 border-b border-[#B8CFB3]/25 dark:border-[#273529] transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="mb-4 sm:mb-6">
          <span className="font-mono text-xs uppercase tracking-widest text-[#4D684B] dark:text-[#A3C49D] font-semibold">Credentials</span>
          <h2 className="font-serif text-2xl sm:text-4xl text-[#1C241E] dark:text-[#F2F6F2] font-normal mt-1">
            Certifications
          </h2>
        </div>

        <div className="bg-white dark:bg-[#182119] border border-[#B8CFB3]/35 dark:border-[#2B3A2C] rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#F6E2E9] dark:bg-[#223023] flex items-center justify-center text-[#4D684B] dark:text-[#A3C49D] shrink-0">
              <i className="fas fa-certificate"></i>
            </div>
            <div>
              <h3 className="font-serif text-base sm:text-lg font-medium text-[#1C241E] dark:text-[#F2F6F2]">
                Data Science Essentials with Python
              </h3>
              <p className="text-xs sm:text-sm text-[#4A564C] dark:text-[#A8BBA7]">
                Cisco Networking Academy
              </p>
            </div>
          </div>
          <span className="font-mono text-xs font-semibold px-3 py-1 rounded-full bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/40 dark:border-[#273529] text-[#4D684B] dark:text-[#A3C49D] w-fit shrink-0">
            Dec 2025
          </span>
        </div>
      </div>
    </section>
  );
}

// ==========================================================================
// Contact Section with Direct Gmail & Email Integration
// ==========================================================================
function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('kananjn45@gmail.com');
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = 'kananjn45@gmail.com';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    }
  };

  const handleCopyMessage = async (bodyText) => {
    try {
      await navigator.clipboard.writeText(bodyText);
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 2500);
    } catch {
      // ignore
    }
  };

  const buildEmailData = () => {
    const name = formData.name.trim();
    const email = formData.email.trim();
    const subject = formData.subject.trim() || `Portfolio Inquiry from ${name}`;
    const message = formData.message.trim();

    const body = `Hi Kanan,\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}\n\n—\nSent via Portfolio Contact Form`;
    const subjectEncoded = encodeURIComponent(subject);
    const bodyEncoded = encodeURIComponent(body);

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=kananjn45@gmail.com&su=${subjectEncoded}&body=${bodyEncoded}`;
    const mailtoUrl = `mailto:kananjn45@gmail.com?subject=${subjectEncoded}&body=${bodyEncoded}`;

    return { name, email, subject, message, body, gmailUrl, mailtoUrl };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus({ type: 'error', message: 'Please fill out your name, email, and message.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setStatus({ type: 'error', message: 'Please provide a valid email address.' });
      return;
    }

    const { body, gmailUrl, mailtoUrl } = buildEmailData();

    // If live Firestore is configured, write a background backup
    if (db) {
      try {
        await addDoc(collection(db, 'inquiries'), {
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
          clientTimestamp: new Date().toISOString(),
          serverTimestamp: serverTimestamp()
        });
      } catch (err) {
        console.warn('Backup Firestore write notice:', err);
      }
    }

    // Launch Gmail compose in a new tab
    window.open(gmailUrl, '_blank');

    setStatus({
      type: 'success',
      message: 'Opening Gmail with your message prepared for kananjn45@gmail.com! Review and click Send in Gmail.',
      gmailUrl,
      mailtoUrl,
      body
    });
  };

  const handleSendMailto = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus({ type: 'error', message: 'Please fill out your name, email, and message first.' });
      return;
    }

    const { body, gmailUrl, mailtoUrl } = buildEmailData();
    window.location.href = mailtoUrl;

    setStatus({
      type: 'success',
      message: 'Launching your default email app with your message addressed to kananjn45@gmail.com.',
      gmailUrl,
      mailtoUrl,
      body
    });
  };

  return (
    <section id="contact" className="py-6 sm:py-10 md:py-16 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        <div className="bg-white dark:bg-[#182119] border border-[#B8CFB3]/40 dark:border-[#2D3C2F] rounded-2xl sm:rounded-3xl p-4 sm:p-7 md:p-10 shadow-sm">
          
          <div className="max-w-xl mb-4 sm:mb-8">
            <span className="font-mono text-xs uppercase tracking-widest text-[#4D684B] dark:text-[#A3C49D] font-semibold">Let's Connect</span>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#1C241E] dark:text-[#F2F6F2] font-normal mt-1 mb-2">
              Start a Conversation
            </h2>
            <p className="text-xs sm:text-base text-[#4A564C] dark:text-[#A8BBA7]">
              Seeking a Software / AI internship, and open to select projects. Feel free to reach out anytime!
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10">
            
            {/* Direct Info */}
            <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-6 lg:border-r border-[#B8CFB3]/30 dark:border-[#273529] lg:pr-8">
              <div>
                <span className="font-mono text-xs text-[#526054] dark:text-[#8E9F90] uppercase block mb-1">Email Directly</span>
                <a 
                  href="mailto:kananjn45@gmail.com" 
                  className="text-sm font-semibold text-[#1C241E] dark:text-[#F2F6F2] hover:text-[#4D684B] transition-colors"
                >
                  kananjn45@gmail.com
                </a>

                {/* Direct Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                  <a 
                    href="https://mail.google.com/mail/?view=cm&fs=1&to=kananjn45@gmail.com&su=Project%20Inquiry%20%E2%80%94%20Kanan%20Jain" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#84A282]/15 dark:bg-[#84A282]/25 hover:bg-[#84A282]/30 text-[#2D452B] dark:text-[#C5DDC3] text-xs font-semibold transition-all border border-[#84A282]/30"
                    title="Open Gmail compose in a new tab"
                  >
                    <i className="fa-brands fa-google text-xs"></i>
                    <span>Open in Gmail</span>
                    <i className="fas fa-arrow-up-right-from-square text-[10px] opacity-70"></i>
                  </a>

                  <button 
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FEFAF3] dark:bg-[#131A14] hover:border-[#84A282] text-xs font-semibold text-[#1C241E] dark:text-[#F2F6F2] transition-all border border-[#B8CFB3]/40 dark:border-[#273529]"
                    title="Copy email to clipboard"
                  >
                    <i className={`fas ${copiedEmail ? 'fa-check text-emerald-600 dark:text-emerald-400' : 'fa-copy text-[#526054] dark:text-[#8E9F90]'}`}></i>
                    <span>{copiedEmail ? 'Copied!' : 'Copy Email'}</span>
                  </button>
                </div>
              </div>

              <div>
                <span className="font-mono text-xs text-[#526054] dark:text-[#8E9F90] uppercase block">Phone</span>
                <a href="tel:+918860828246" className="text-sm font-semibold text-[#1C241E] dark:text-[#F2F6F2] hover:text-[#4D684B] transition-colors">
                  +91-8860828246
                </a>
              </div>

              <div>
                <span className="font-mono text-xs text-[#526054] dark:text-[#8E9F90] uppercase block">Location</span>
                <span className="text-sm font-semibold text-[#1C241E] dark:text-[#F2F6F2]">Delhi, India</span>
              </div>

              <div className="pt-1">
                <span className="font-mono text-xs text-[#526054] dark:text-[#8E9F90] uppercase block mb-2">Profiles</span>
                <div className="flex flex-wrap gap-2">
                  <a 
                    href="https://linkedin.com/in/kanan-jain-762785298" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-full bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/40 dark:border-[#273529] text-xs font-semibold text-[#1C241E] dark:text-[#F2F6F2] hover:border-[#84A282] transition-colors flex items-center gap-1.5"
                  >
                    <i className="fab fa-linkedin text-[#0A66C2]"></i>
                    <span>LinkedIn</span>
                  </a>
                  <a 
                    href="https://github.com/kananjn45" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-full bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/40 dark:border-[#273529] text-xs font-semibold text-[#1C241E] dark:text-[#F2F6F2] hover:border-[#84A282] transition-colors flex items-center gap-1.5"
                  >
                    <i className="fab fa-github"></i>
                    <span>GitHub</span>
                  </a>
                  <a 
                    href="https://leetcode.com/u/05737hK6SI/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-full bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/40 dark:border-[#273529] text-xs font-semibold text-[#1C241E] dark:text-[#F2F6F2] hover:border-[#84A282] transition-colors flex items-center gap-1.5"
                  >
                    <LeetCodeMark className="w-3.5 h-3.5" />
                    <span>LeetCode</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-7">
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#1C241E] dark:text-[#F2F6F2] mb-1">Your Name *</label>
                    <input 
                      type="text" 
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Priya Sharma"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/50 dark:border-[#273529] text-sm text-[#1C241E] dark:text-[#F2F6F2] focus:outline-none focus:border-[#84A282] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1C241E] dark:text-[#F2F6F2] mb-1">Email Address *</label>
                    <input 
                      type="email" 
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="priya@domain.com"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/50 dark:border-[#273529] text-sm text-[#1C241E] dark:text-[#F2F6F2] focus:outline-none focus:border-[#84A282] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C241E] dark:text-[#F2F6F2] mb-1">Subject</label>
                  <input 
                    type="text" 
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Project Inquiry / Opportunity"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/50 dark:border-[#273529] text-sm text-[#1C241E] dark:text-[#F2F6F2] focus:outline-none focus:border-[#84A282] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C241E] dark:text-[#F2F6F2] mb-1">Message *</label>
                  <textarea 
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tell me a bit about what you have in mind..."
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] border border-[#B8CFB3]/50 dark:border-[#273529] text-sm text-[#1C241E] dark:text-[#F2F6F2] focus:outline-none focus:border-[#84A282] transition-colors"
                  ></textarea>
                </div>

                {/* Submit Buttons */}
                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button 
                    type="submit"
                    className="flex-1 py-3 px-4 rounded-xl bg-[#84A282] hover:bg-[#6F8E6D] text-white text-xs font-semibold transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    <i className="fa-brands fa-google text-xs"></i>
                    <span>Send via Gmail</span>
                    <i className="fas fa-arrow-up-right-from-square text-[10px] opacity-80"></i>
                  </button>

                  <button 
                    type="button"
                    onClick={handleSendMailto}
                    className="py-3 px-4 rounded-xl bg-[#FEFAF3] dark:bg-[#131A14] hover:bg-[#B8CFB3]/20 dark:hover:bg-[#273529] border border-[#B8CFB3]/50 dark:border-[#273529] text-xs font-semibold text-[#1C241E] dark:text-[#F2F6F2] transition-colors flex items-center justify-center gap-2"
                    title="Open device default email application"
                  >
                    <i className="fas fa-envelope text-xs text-[#526054] dark:text-[#8E9F90]"></i>
                    <span>Default Mail App</span>
                  </button>
                </div>

                {status && (
                  <div className={`p-4 rounded-xl text-xs space-y-2.5 ${status.type === 'success' ? 'bg-[#B8CFB3]/30 text-[#243A22] dark:text-[#C5DDC3] border border-[#84A282]/40' : 'bg-rose-100 text-rose-800 border border-rose-200'}`}>
                    <div className="flex items-start gap-2">
                      <i className={`fas ${status.type === 'success' ? 'fa-circle-check text-[#4D684B] dark:text-[#A3C49D]' : 'fa-triangle-exclamation text-rose-600'} mt-0.5`}></i>
                      <span className="font-medium leading-relaxed">{status.message}</span>
                    </div>

                    {status.type === 'success' && status.gmailUrl && (
                      <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-[#84A282]/20">
                        <a 
                          href={status.gmailUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4D684B] text-white hover:bg-[#3B5139] text-xs font-medium transition-colors shadow-xs"
                        >
                          <i className="fa-brands fa-google text-[11px]"></i>
                          <span>Open Gmail Tab</span>
                          <i className="fas fa-arrow-up-right-from-square text-[9px] opacity-80"></i>
                        </a>
                        <a 
                          href={status.mailtoUrl}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/70 dark:bg-black/30 hover:bg-white dark:hover:bg-black/50 text-[#1C241E] dark:text-[#F2F6F2] text-xs font-medium transition-colors border border-[#84A282]/30"
                        >
                          <i className="fas fa-envelope text-[11px]"></i>
                          <span>Default Mail App</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(status.body)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/70 dark:bg-black/30 hover:bg-white dark:hover:bg-black/50 text-[#1C241E] dark:text-[#F2F6F2] text-xs font-medium transition-colors border border-[#84A282]/30"
                        >
                          <i className={`fas ${copiedDraft ? 'fa-check text-emerald-600' : 'fa-copy text-[11px]'}`}></i>
                          <span>{copiedDraft ? 'Message Copied!' : 'Copy Message Text'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </form>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

// ==========================================================================
// Footer
// ==========================================================================
function Footer() {
  return (
    <footer className="py-5 sm:py-7 border-t border-[#B8CFB3]/30 dark:border-[#273529] text-xs text-[#526054] dark:text-[#8E9F90] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between flex-wrap gap-2.5">
        <div>
          <span className="font-semibold text-[#1C241E] dark:text-[#F2F6F2]">Kanan Jain</span> &copy; 2026. Designed with craft, warmth, and code.
        </div>
        <a href="#hero" className="hover:text-[#1C241E] dark:hover:text-[#F2F6F2] flex items-center gap-1.5 font-medium transition-colors">
          <span>Back to Top</span>
          <i className="fas fa-arrow-up text-[10px]"></i>
        </a>
      </div>
    </footer>
  );
}

// ==========================================================================
// Main App Component with Persistent Theme Management
// ==========================================================================
function App() {
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('kanan_theme') === 'dark';
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('kanan_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('kanan_theme', 'light');
    }
  }, [isDark]);

  return (
    <div className="min-h-screen bg-[#FEFAF3] dark:bg-[#141A15] text-[#1C241E] dark:text-[#F2F6F2] font-sans transition-colors duration-300">
      <AnnouncementStrip />
      <Navbar isDark={isDark} setIsDark={setIsDark} />
      <main>
        <Hero isDark={isDark} />
        <About />
        <Projects />
        <Skills />
        <CodingActivity isDark={isDark} />
        <Experience />
        <Education />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

// Mount the React Application
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
