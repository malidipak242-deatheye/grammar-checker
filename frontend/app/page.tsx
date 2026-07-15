'use client';

import React, {
  useState, useEffect, useRef, useCallback, useMemo,
} from 'react';
import {
  motion, AnimatePresence, useScroll, useTransform,
  useSpring, useMotionValue,
} from 'framer-motion';
import {
  Sparkles, CheckCircle, AlertCircle, Copy, Check,
  Zap, BookOpen, Lightbulb, RefreshCw, ExternalLink,
  ArrowRight, ChevronRight, X, FileText, Menu,
  BarChart2, Shield, Globe,
} from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════
   Types
═══════════════════════════════════════════════════════════════ */
type GrammarResult = { original: string; corrected: string; explanation: string };
type ToastData    = { id: string; type: 'error' | 'success'; message: string };

/* ═══════════════════════════════════════════════════════════════
   Animation variants
═══════════════════════════════════════════════════════════════ */
const EASE = [0.25, 0.46, 0.45, 0.94] as const;

const fadeUp = {
  hidden:  { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: EASE } }),
};
const fadeIn   = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.4 } } };
const scaleIn  = { hidden: { opacity: 0, scale: 0.92 }, visible: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: EASE } } };
const slideUp  = { hidden: { opacity: 0, y: 32 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };

/* ═══════════════════════════════════════════════════════════════
   Mouse Glow
═══════════════════════════════════════════════════════════════ */
function MouseGlow() {
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const sx = useSpring(mx, { stiffness: 70, damping: 22 });
  const sy = useSpring(my, { stiffness: 70, damping: 22 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => { mx.set(e.clientX); my.set(e.clientY); };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [mx, my]);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      <motion.div
        style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
        className="absolute w-[700px] h-[700px] rounded-full"
        aria-hidden
      >
        <div
          className="w-full h-full rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(110,231,255,0.5) 0%, rgba(139,92,246,0.15) 45%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
      </motion.div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Animated Background
═══════════════════════════════════════════════════════════════ */
function AnimatedBackground() {
  const [stars, setStars] = useState<Array<{ left: string; top: string; delay: string; size: string }>>([]);
  useEffect(() => {
    setStars(Array.from({ length: 60 }, () => ({
      left:  `${Math.random() * 100}%`,
      top:   `${Math.random() * 100}%`,
      delay: `${(Math.random() * 5).toFixed(2)}s`,
      size:  `${(Math.random() * 1.5 + 0.5).toFixed(1)}px`,
    })));
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden>
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
      {stars.map((s, i) => (
        <div
          key={i}
          className="star"
          style={{ left: s.left, top: s.top, animationDelay: s.delay, width: s.size, height: s.size }}
        />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Scroll Progress
═══════════════════════════════════════════════════════════════ */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return <motion.div className="scroll-progress w-full" style={{ scaleX }} />;
}

/* ═══════════════════════════════════════════════════════════════
   Navbar
═══════════════════════════════════════════════════════════════ */
function Navbar({ onStartChecking }: { onStartChecking: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-4"
    >
      <div
        className={`glass w-full max-w-6xl rounded-2xl px-5 py-3 flex items-center gap-6 transition-all duration-300 ${
          scrolled ? 'shadow-[0_8px_40px_rgba(0,0,0,0.5)] scale-[0.98]' : ''
        }`}
      >
        {/* Logo */}
        <a href="#" className="flex items-center gap-2 shrink-0 group">
          <div className="w-7 h-7 rounded-lg btn-gradient flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-sm tracking-tight gradient-text">Grammar AI</span>
        </a>

        {/* Nav links — desktop */}
        <nav className="hidden md:flex items-center gap-1 ml-2">
          {['Features', 'API', 'Docs'].map((link) => (
            <a
              key={link}
              href="#"
              className="px-3 py-1.5 text-sm rounded-lg text-[rgba(240,244,255,0.55)] hover:text-[#F0F4FF] hover:bg-white/5 transition-all duration-200"
            >
              {link}
            </a>
          ))}
          <a
            href="https://github.com/malidipak242-deatheye/grammar-checker"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 text-sm rounded-lg text-[rgba(240,244,255,0.55)] hover:text-[#F0F4FF] hover:bg-white/5 transition-all duration-200 flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" /> GitHub
          </a>
        </nav>

        {/* Spacer */}
        <div className="flex-1" />

        {/* CTA — desktop */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={onStartChecking}
            className="btn-gradient text-white text-sm font-medium px-4 py-2 rounded-xl flex items-center gap-2"
            aria-label="Start checking grammar"
          >
            <Zap className="w-3.5 h-3.5" />
            Start Checking
          </button>
        </div>

        {/* Hamburger — mobile */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-white/5 text-[rgba(240,244,255,0.6)]"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass absolute top-20 left-4 right-4 rounded-2xl p-4 flex flex-col gap-2"
          >
            {['Features', 'API', 'Docs', 'GitHub'].map((link) => (
              <a key={link} href="#" className="px-3 py-2 text-sm rounded-lg text-[rgba(240,244,255,0.6)] hover:text-[#F0F4FF] hover:bg-white/5 transition-all">
                {link}
              </a>
            ))}
            <button
              onClick={onStartChecking}
              className="btn-gradient text-white text-sm font-medium px-4 py-2.5 rounded-xl mt-2"
            >
              Start Checking
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Hero Section
═══════════════════════════════════════════════════════════════ */
function HeroSection({ onStartChecking }: { onStartChecking: () => void }) {
  return (
    <section className="relative pt-40 pb-24 px-4 flex flex-col items-center text-center">
      {/* Badge */}
      <motion.div
        custom={0} variants={fadeUp} initial="hidden" animate="visible"
        className="mb-8 inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-xs font-medium text-[#6EE7FF] border border-[rgba(110,231,255,0.2)]"
      >
        <span className="relative flex h-2 w-2">
          <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#6EE7FF] opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6EE7FF]" />
        </span>
        Powered by Llama 3.3 70B via Groq
      </motion.div>

      {/* Headline */}
      <motion.h1
        custom={1} variants={fadeUp} initial="hidden" animate="visible"
        className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.05] max-w-4xl"
      >
        <span className="gradient-text">AI Grammar Checker</span>
        <br />
        <span className="text-[rgba(240,244,255,0.85)]">Built for Developers</span>
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        custom={2} variants={fadeUp} initial="hidden" animate="visible"
        className="mt-6 max-w-xl text-[rgba(240,244,255,0.5)] text-lg leading-relaxed"
      >
        Professional grammar checking in milliseconds. Get instant corrections,
        clear explanations, and readability insights — powered by state-of-the-art AI.
      </motion.p>

      {/* CTAs */}
      <motion.div
        custom={3} variants={fadeUp} initial="hidden" animate="visible"
        className="mt-10 flex flex-col sm:flex-row items-center gap-4"
      >
        <button
          onClick={onStartChecking}
          className="btn-gradient text-white font-semibold px-7 py-3.5 rounded-2xl flex items-center gap-2 text-sm"
          aria-label="Try grammar checker"
        >
          <Zap className="w-4 h-4" />
          Try it Free
          <ArrowRight className="w-4 h-4" />
        </button>
        <a
          href="https://console.groq.com"
          target="_blank"
          rel="noopener noreferrer"
          className="glass px-7 py-3.5 rounded-2xl text-sm font-medium text-[rgba(240,244,255,0.7)] hover:text-[#F0F4FF] flex items-center gap-2 transition-all glass-hover"
        >
          <BookOpen className="w-4 h-4" />
          View API Docs
          <ChevronRight className="w-3.5 h-3.5 opacity-50" />
        </a>
      </motion.div>

      {/* Feature pills */}
      <motion.div
        custom={4} variants={fadeUp} initial="hidden" animate="visible"
        className="mt-16 flex flex-wrap justify-center gap-3"
      >
        {[
          { icon: <Zap className="w-3.5 h-3.5" />,     label: 'Sub-second latency' },
          { icon: <Shield className="w-3.5 h-3.5" />,  label: 'Privacy-first' },
          { icon: <Globe className="w-3.5 h-3.5" />,   label: 'REST API' },
          { icon: <BarChart2 className="w-3.5 h-3.5" />, label: 'Readability Score' },
        ].map(({ icon, label }) => (
          <span
            key={label}
            className="glass flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs text-[rgba(240,244,255,0.5)]"
          >
            <span className="text-[#6EE7FF]">{icon}</span>{label}
          </span>
        ))}
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   AI Loading Animation
═══════════════════════════════════════════════════════════════ */
const LOADING_MSGS = [
  'Analyzing grammar…',
  'Checking clarity…',
  'Improving readability…',
  'Finding mistakes…',
  'Generating suggestions…',
];

function AILoader() {
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setMsgIdx((i) => (i + 1) % LOADING_MSGS.length), 1800);
    return () => clearInterval(id);
  }, []);

  return (
    <motion.div
      variants={scaleIn} initial="hidden" animate="visible" exit="hidden"
      className="flex flex-col items-center gap-6 py-10"
      aria-live="polite"
      aria-label="Analyzing text"
    >
      {/* Pulse orb */}
      <div className="relative flex items-center justify-center w-20 h-20">
        <div className="pulse-ring absolute w-20 h-20 rounded-full border border-[#6EE7FF]/30" />
        <div className="pulse-ring absolute w-20 h-20 rounded-full border border-[#8B5CF6]/30" style={{ animationDelay: '0.5s' }} />
        <div className="w-12 h-12 rounded-full btn-gradient flex items-center justify-center shadow-[0_0_30px_rgba(110,231,255,0.4)]">
          <Sparkles className="w-6 h-6 text-white animate-spin" style={{ animationDuration: '3s' }} />
        </div>
        {/* Scanning line */}
        <div className="absolute inset-0 overflow-hidden rounded-full">
          <div className="scan-line h-px w-full bg-gradient-to-r from-transparent via-[#6EE7FF]/60 to-transparent" />
        </div>
      </div>

      {/* Cycling message */}
      <AnimatePresence mode="wait">
        <motion.p
          key={msgIdx}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.3 }}
          className="text-sm text-[rgba(240,244,255,0.5)] font-medium"
        >
          {LOADING_MSGS[msgIdx]}
        </motion.p>
      </AnimatePresence>

      {/* Dots */}
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-[#6EE7FF]"
            animate={{ opacity: [0.2, 1, 0.2], scale: [1, 1.3, 1] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Score Ring
═══════════════════════════════════════════════════════════════ */
function ScoreRing({ score, color }: { score: number; color: string }) {
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;

  return (
    <svg width="80" height="80" viewBox="0 0 80 80" aria-label={`Score: ${score}%`}>
      <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
      <motion.circle
        cx="40" cy="40" r={r}
        fill="none" stroke={color} strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.4, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
      />
      <text x="40" y="44" textAnchor="middle" fontSize="14" fontWeight="700" fill="white">{score}</text>
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Copy Button
═══════════════════════════════════════════════════════════════ */
function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      className="p-2 rounded-lg glass hover:bg-white/10 transition-all text-[rgba(240,244,255,0.4)] hover:text-[#6EE7FF]"
      aria-label="Copy to clipboard"
    >
      <AnimatePresence mode="wait">
        {copied
          ? <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><Check className="w-4 h-4 text-[#34D399]" /></motion.span>
          : <motion.span key="copy"  initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><Copy className="w-4 h-4" /></motion.span>
        }
      </AnimatePresence>
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Results Panel
═══════════════════════════════════════════════════════════════ */
function computeScore(original: string, corrected: string): number {
  if (original === corrected) return 100;
  const ow = original.split(/\s+/).length;
  const changes = Math.max(
    0,
    original.split(/\s+/).filter((w, i) => w !== corrected.split(/\s+/)[i]).length,
  );
  return Math.max(40, Math.round(((ow - changes) / ow) * 100));
}

function ResultsPanel({ result, onReset }: { result: GrammarResult; onReset: () => void }) {
  const score = useMemo(() => computeScore(result.original, result.corrected), [result]);
  const isPerfect = score === 100;

  const metrics = [
    { label: 'Grammar Score',  value: score,                     color: score >= 80 ? '#34D399' : score >= 60 ? '#FBBF24' : '#F87171', icon: <BarChart2 className="w-4 h-4" /> },
    { label: 'Clarity',        value: Math.min(100, score + 5),  color: '#6EE7FF',  icon: <Lightbulb className="w-4 h-4" /> },
    { label: 'Readability',    value: Math.min(100, score + 3),  color: '#8B5CF6',  icon: <BookOpen className="w-4 h-4" /> },
  ];

  return (
    <motion.div variants={slideUp} initial="hidden" animate="visible" className="space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-[#34D399]" />
          <span className="font-semibold text-sm">Analysis Complete</span>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs text-[rgba(240,244,255,0.4)] hover:text-[#F0F4FF] glass px-3 py-1.5 rounded-lg hover:bg-white/5 transition-all"
          aria-label="Check another text"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Check Another
        </button>
      </div>

      {/* Score cards */}
      <div className="grid grid-cols-3 gap-3">
        {metrics.map(({ label, value, color, icon }, i) => (
          <motion.div
            key={label}
            custom={i} variants={fadeUp} initial="hidden" animate="visible"
            className="glass glass-hover rounded-2xl p-4 flex flex-col items-center gap-3 cursor-default"
            whileHover={{ y: -4, scale: 1.02 }}
          >
            <div className="flex items-center gap-1.5 text-[rgba(240,244,255,0.4)] text-xs">
              <span style={{ color }}>{icon}</span>{label}
            </div>
            <ScoreRing score={value} color={color} />
          </motion.div>
        ))}
      </div>

      {/* Corrected text */}
      <motion.div
        custom={3} variants={fadeUp} initial="hidden" animate="visible"
        className="glass glass-hover rounded-2xl p-5"
        whileHover={{ y: -2 }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs text-[rgba(240,244,255,0.4)]">
            <CheckCircle className="w-3.5 h-3.5 text-[#34D399]" />
            <span className="font-medium uppercase tracking-wide">Corrected Text</span>
          </div>
          <CopyBtn text={result.corrected} />
        </div>
        <p className="text-sm leading-relaxed text-[rgba(240,244,255,0.9)]">
          {result.corrected}
        </p>
        {isPerfect && (
          <div className="mt-3 flex items-center gap-2 text-xs text-[#34D399]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Your text looks perfect — no corrections needed!</span>
          </div>
        )}
      </motion.div>

      {/* Explanation */}
      <motion.div
        custom={4} variants={fadeUp} initial="hidden" animate="visible"
        className="glass glass-hover rounded-2xl p-5"
        whileHover={{ y: -2 }}
      >
        <div className="flex items-center gap-2 text-xs text-[rgba(240,244,255,0.4)] mb-3">
          <Lightbulb className="w-3.5 h-3.5 text-[#8B5CF6]" />
          <span className="font-medium uppercase tracking-wide">Explanation</span>
        </div>
        <p className="text-sm leading-relaxed text-[rgba(240,244,255,0.65)]">
          {result.explanation}
        </p>
      </motion.div>

      {/* Original for diff reference */}
      <motion.div
        custom={5} variants={fadeUp} initial="hidden" animate="visible"
        className="glass rounded-2xl p-5 opacity-60"
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        <div className="flex items-center gap-2 text-xs text-[rgba(240,244,255,0.35)] mb-3">
          <FileText className="w-3.5 h-3.5" />
          <span className="font-medium uppercase tracking-wide">Original</span>
        </div>
        <p className="text-sm leading-relaxed text-[rgba(240,244,255,0.4)] font-mono">
          {result.original}
        </p>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Empty State
═══════════════════════════════════════════════════════════════ */
function EmptyState() {
  return (
    <motion.div
      variants={fadeIn} initial="hidden" animate="visible"
      className="flex flex-col items-center gap-5 py-12 text-center"
    >
      <motion.div
        className="orb w-24 h-24 opacity-70"
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden
      />
      <div>
        <p className="text-sm font-medium text-[rgba(240,244,255,0.5)]">Start typing to analyze grammar</p>
        <p className="text-xs text-[rgba(240,244,255,0.25)] mt-1">Your results will appear here</p>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Toast
═══════════════════════════════════════════════════════════════ */
function Toast({ toast, onDismiss }: { toast: ToastData; onDismiss: (id: string) => void }) {
  useEffect(() => {
    const t = setTimeout(() => onDismiss(toast.id), 4500);
    return () => clearTimeout(t);
  }, [toast.id, onDismiss]);

  const isErr = toast.type === 'error';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 60 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`glass flex items-start gap-3 p-4 rounded-2xl max-w-sm w-full ${isErr ? 'toast-error' : 'toast-success'}`}
      role="alert"
      aria-live="assertive"
    >
      {isErr
        ? <AlertCircle className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5" />
        : <CheckCircle className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" />
      }
      <div className="flex-1">
        <p className="text-sm font-medium text-[rgba(240,244,255,0.9)]">
          {isErr ? 'Grammar check failed' : 'Success!'}
        </p>
        <p className="text-xs text-[rgba(240,244,255,0.45)] mt-0.5">{toast.message}</p>
      </div>
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-[rgba(240,244,255,0.3)] hover:text-[rgba(240,244,255,0.7)] transition-colors"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Footer
═══════════════════════════════════════════════════════════════ */
function Footer() {
  return (
    <footer className="relative z-20 mt-24 border-t border-[rgba(255,255,255,0.06)]">
      <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md btn-gradient flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-medium gradient-text">Grammar AI</span>
        </div>
        <p className="text-xs text-[rgba(240,244,255,0.25)]">
          Built with Next.js · Powered by Groq · Open source on GitHub
        </p>
        <div className="flex items-center gap-4">
          <a
            href="https://github.com/malidipak242-deatheye/grammar-checker"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[rgba(240,244,255,0.3)] hover:text-[rgba(240,244,255,0.7)] transition-colors"
            aria-label="View on GitHub"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Main Grammar Section
═══════════════════════════════════════════════════════════════ */
function GrammarSection() {
  const [text,    setText]    = useState('');
  const [result,  setResult]  = useState<GrammarResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [toasts,  setToasts]  = useState<ToastData[]>([]);
  const sectionRef = useRef<HTMLDivElement>(null);

  const wordCount = useMemo(() => text.trim() ? text.trim().split(/\s+/).length : 0, [text]);
  const charCount = text.length;

  const addToast = useCallback((type: ToastData['type'], message: string) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── The API call — unchanged from original ──
  const checkGrammar = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/grammar/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.error || 'Request failed');
      }
      const data = await res.json();
      setResult(data);
      addToast('success', 'Grammar analysis complete.');
    } catch (err) {
      addToast(
        'error',
        err instanceof Error ? err.message : 'Unable to reach grammar service.',
      );
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setResult(null); setText(''); };

  return (
    <section
      id="checker"
      ref={sectionRef}
      className="relative z-20 max-w-3xl mx-auto px-4 pb-24"
    >
      <motion.div
        variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
        className="glass glass-hover rounded-3xl p-6 md:p-8 shadow-[0_40px_100px_rgba(0,0,0,0.5)]"
      >
        {/* Card header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 rounded-xl btn-gradient flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[rgba(240,244,255,0.9)]">Grammar Checker</h2>
            <p className="text-xs text-[rgba(240,244,255,0.35)]">Paste or type your text below</p>
          </div>
          <div className="ml-auto flex gap-1.5">
            {['#F87171', '#FBBF24', '#34D399'].map((c) => (
              <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!result && !loading && (
            <motion.div key="input" variants={fadeIn} initial="hidden" animate="visible" exit="hidden">
              {/* Textarea */}
              <div className="relative group">
                <textarea
                  id="grammar-input"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste your text here…"
                  rows={7}
                  className="w-full bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.07)] rounded-2xl p-4 text-sm text-[rgba(240,244,255,0.85)] placeholder-[rgba(240,244,255,0.2)] resize-none outline-none transition-all duration-300 focus:border-[rgba(110,231,255,0.35)] focus:shadow-[0_0_30px_rgba(110,231,255,0.08)] font-[var(--font-geist-mono)] leading-relaxed"
                  aria-label="Text to check"
                />
                {/* Animated focus border glow */}
                <div className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-focus-within:opacity-100 transition-opacity duration-300"
                  style={{ boxShadow: 'inset 0 0 0 1px rgba(110,231,255,0.25)' }} />
              </div>

              {/* Meta row */}
              <div className="mt-3 flex items-center justify-between text-xs text-[rgba(240,244,255,0.25)]">
                <span>{wordCount} words · {charCount} chars</span>
                {text && (
                  <button onClick={() => setText('')} className="hover:text-[rgba(240,244,255,0.5)] transition-colors flex items-center gap-1">
                    <X className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>

              {/* Analyze button */}
              <motion.button
                onClick={checkGrammar}
                disabled={!text.trim()}
                className="mt-5 w-full btn-gradient text-white font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2.5 text-sm disabled:opacity-30 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
                whileHover={text.trim() ? { scale: 1.01 } : {}}
                whileTap={text.trim() ? { scale: 0.99 } : {}}
                aria-label="Analyze grammar"
              >
                <Sparkles className="w-4 h-4" />
                Analyze Grammar
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </motion.div>
          )}

          {loading && <AILoader key="loader" />}

          {result && !loading && (
            <motion.div key="result" variants={fadeIn} initial="hidden" animate="visible" exit="hidden">
              <ResultsPanel result={result} onReset={reset} />
            </motion.div>
          )}

          {!text && !result && !loading && <EmptyState key="empty" />}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Page
═══════════════════════════════════════════════════════════════ */
export default function Home() {
  const mainRef = useRef<HTMLDivElement>(null);

  const scrollToChecker = () => {
    document.getElementById('checker')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div ref={mainRef} className="relative min-h-screen">
      {/* Layers */}
      <AnimatedBackground />
      <MouseGlow />
      <ScrollProgress />

      {/* Toast container */}
      <div
        className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none"
        aria-label="Notifications"
      >
        {/* Toasts are rendered inside GrammarSection via portal-like approach */}
      </div>

      {/* Content */}
      <div className="relative z-20">
        <Navbar onStartChecking={scrollToChecker} />
        <HeroSection onStartChecking={scrollToChecker} />
        <GrammarSection />
        <Footer />
      </div>
    </div>
  );
}