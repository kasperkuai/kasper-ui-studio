import { useId, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Home,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  Search,
  ShoppingBag,
  SkipBack,
  SkipForward,
  Star,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import type { IconStyleMode, UIIconDefinition } from '../types/icon';
import { IconRenderer } from './IconRenderer';

interface LiveSpecimenProps {
  icon: UIIconDefinition;
  ambientMotion: boolean;
  styleMode?: IconStyleMode;
  strokeWidth?: number;
  scale?: number;
}

const SPRING_SNAPPY = { type: 'spring' as const, stiffness: 460, damping: 32 };
const SPRING_BOUNCY = { type: 'spring' as const, stiffness: 360, damping: 18 };

export function LiveSpecimen({
  icon,
  ambientMotion,
  styleMode = 'duotone',
  strokeWidth = 1.75,
  scale = 1,
}: LiveSpecimenProps) {
  const uid = useId();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(128);
  const [segmentIdx, setSegmentIdx] = useState(2);
  const [switchDark, setSwitchDark] = useState(true);
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [uploaded, setUploaded] = useState(true);
  const [stars, setStars] = useState(4);
  const [playing, setPlaying] = useState(true);
  const [coverIdx, setCoverIdx] = useState(1);
  const [toastOpen, setToastOpen] = useState(true);
  const [swiped, setSwiped] = useState(false);
  const [cartCount, setCartCount] = useState(3);
  const [volumeLevel, setVolumeLevel] = useState(62);
  const [stepIdx, setStepIdx] = useState(1);
  const [notchIdx, setNotchIdx] = useState(3);
  const [qty, setQty] = useState(4);
  const [planIdx, setPlanIdx] = useState(1);
  const [cordTick, setCordTick] = useState(0);
  const [cordLit, setCordLit] = useState(true);
  const [elasticVal, setElasticVal] = useState(72);
  const [alignIdx, setAlignIdx] = useState(1);
  const [burstTick, setBurstTick] = useState(0);

  // Motion springs for Magnetic CTA
  const magXRaw = useMotionValue(0);
  const magYRaw = useMotionValue(0);
  const magX = useSpring(magXRaw, { stiffness: 300, damping: 18 });
  const magY = useSpring(magYRaw, { stiffness: 300, damping: 18 });

  // Motion springs for 3D Tilt Card
  const tiltRxRaw = useMotionValue(-4);
  const tiltRyRaw = useMotionValue(8);
  const tiltRx = useSpring(tiltRxRaw, { stiffness: 260, damping: 22 });
  const tiltRy = useSpring(tiltRyRaw, { stiffness: 260, damping: 22 });

  const renderWidget = () => {
    switch (icon.id) {
      case 'breath-rings':
        return (
          <div
            onClick={() => setBurstTick((t) => t + 1)}
            className="relative w-16 h-16 flex items-center justify-center cursor-pointer"
          >
            <span
              className={`absolute w-14 h-14 rounded-full border border-zinc-400/35 dark:border-white/25 ${
                ambientMotion ? 'animate-kui-ring-pulse' : ''
              }`}
            />
            <span
              className={`absolute w-10 h-10 rounded-full border border-zinc-400/50 dark:border-white/40 ${
                ambientMotion ? 'animate-kui-breath' : ''
              }`}
            />
            <motion.span
              key={burstTick}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={SPRING_BOUNCY}
              className="w-4 h-4 rounded-full bg-zinc-900 dark:bg-white shadow-[0_0_20px_rgba(255,255,255,0.55)]"
            />
          </div>
        );

      case 'like-counter':
        return (
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={(e) => {
              e.stopPropagation();
              setLiked((v) => {
                setLikeCount((c) => (v ? c - 1 : c + 1));
                return !v;
              });
            }}
            className="relative inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full border border-zinc-200 dark:border-white/15 bg-zinc-100/80 dark:bg-white/[0.04] hover:border-zinc-400 dark:hover:border-white/30 transition-colors cursor-pointer"
          >
            <AnimatePresence>
              {liked && (
                <motion.span
                  key={`burst-${likeCount}`}
                  initial={{ scale: 0.5, opacity: 0.85 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.42, ease: 'easeOut' }}
                  className="absolute left-3.5 w-4 h-4 rounded-full border border-rose-400/80 pointer-events-none"
                />
              )}
            </AnimatePresence>
            <motion.span
              key={liked ? 'liked' : 'idle'}
              initial={{ scale: 0.75 }}
              animate={{ scale: 1 }}
              transition={SPRING_BOUNCY}
            >
              <Heart
                className={`w-4 h-4 transition-colors ${
                  liked
                    ? 'fill-rose-500 text-rose-500'
                    : 'text-zinc-600 dark:text-zinc-300'
                }`}
              />
            </motion.span>
            <span className="text-xs font-mono font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
              {likeCount}
            </span>
          </motion.button>
        );

      case 'segmented-control': {
        const items = ['Day', 'Week', 'Month'];
        return (
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative grid grid-cols-3 p-1 rounded-lg bg-zinc-200/70 dark:bg-white/[0.06] border border-zinc-300/60 dark:border-white/10 w-[138px]"
          >
            {items.map((label, idx) => {
              const active = segmentIdx === idx;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSegmentIdx(idx)}
                  className={`relative py-1 text-[10px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'text-zinc-950'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`seg-thumb-${uid}`}
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-md bg-white shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        );
      }

      case 'theme-switch':
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSwitchDark((d) => !d);
            }}
            aria-label="Toggle switch specimen"
            className={`relative w-16 h-9 rounded-full p-1 transition-colors duration-200 border cursor-pointer flex items-center ${
              switchDark
                ? 'bg-zinc-200 border-white/25 justify-end'
                : 'bg-zinc-800 border-white/10 justify-start'
            }`}
          >
            <motion.span
              layout
              transition={SPRING_SNAPPY}
              className={`w-7 h-7 rounded-full flex items-center justify-center shadow-xs ${
                switchDark ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-950'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {switchDark ? (
                  <motion.span
                    key="moon"
                    initial={{ rotate: -60, opacity: 0, scale: 0.6 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 60, opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Moon className="w-3.5 h-3.5" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="sun"
                    initial={{ rotate: 60, opacity: 0, scale: 0.6 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -60, opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Sun className="w-3.5 h-3.5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.span>
          </button>
        );

      case 'tab-bar': {
        const tabs = [Home, Search, Heart, User];
        return (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 p-1.5 rounded-full bg-zinc-200/70 dark:bg-white/[0.06] border border-zinc-300/60 dark:border-white/10"
          >
            {tabs.map((IconComp, idx) => {
              const active = activeTabIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveTabIdx(idx)}
                  className={`relative w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    active
                      ? 'text-zinc-950'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`tabbar-pill-${uid}`}
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-white shadow-xs"
                    />
                  )}
                  <IconComp className="relative z-10 w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>
        );
      }

      case 'arc-breath':
        return (
          <svg
            viewBox="0 0 36 36"
            className={`w-11 h-11 text-zinc-900 dark:text-zinc-100 ${
              ambientMotion ? 'animate-kui-arc' : ''
            }`}
          >
            <circle
              cx="18"
              cy="18"
              r="13"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.14"
              strokeWidth="2.5"
            />
            <circle
              cx="18"
              cy="18"
              r="13"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="52 34"
            />
          </svg>
        );

      case 'upload-confirm':
        return (
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.stopPropagation();
              setUploaded(false);
              setTimeout(() => setUploaded(true), 460);
            }}
            className="relative w-12 h-12 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center shadow-[0_0_24px_rgba(255,255,255,0.18)] cursor-pointer"
          >
            <AnimatePresence mode="wait">
              {uploaded ? (
                <motion.span
                  key="check"
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={SPRING_BOUNCY}
                >
                  <Check className="w-5 h-5" strokeWidth={2.5} />
                </motion.span>
              ) : (
                <motion.span
                  key="spin"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-5 h-5 rounded-full border-2 border-current border-t-transparent animate-spin"
                />
              )}
            </AnimatePresence>
          </motion.button>
        );

      case 'star-rating':
        return (
          <div onClick={(e) => e.stopPropagation()} className="flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <motion.button
                  key={n}
                  type="button"
                  whileHover={{ scale: 1.25 }}
                  whileTap={{ scale: 0.85 }}
                  transition={SPRING_BOUNCY}
                  onClick={() => setStars(n)}
                  className="p-0.5 cursor-pointer"
                >
                  <Star
                    className={`w-3.5 h-3.5 transition-colors ${
                      n <= stars
                        ? 'fill-zinc-900 text-zinc-900 dark:fill-white dark:text-white'
                        : 'text-zinc-300 dark:text-zinc-700'
                    }`}
                  />
                </motion.button>
              ))}
            </div>
            <span className="text-[10px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
              {stars.toFixed(1)} / 5
            </span>
          </div>
        );

      case 'radar-sweep':
        return (
          <div className="relative w-14 h-14 rounded-full border border-zinc-300 dark:border-white/15 flex items-center justify-center overflow-hidden">
            <span className="absolute w-9 h-9 rounded-full border border-zinc-300/70 dark:border-white/10" />
            <span className="absolute inset-x-0 h-px bg-zinc-300/60 dark:bg-white/10" />
            <span className="absolute inset-y-0 w-px bg-zinc-300/60 dark:bg-white/10" />
            <div
              className={`absolute inset-0 ${ambientMotion ? 'animate-kui-radar' : ''}`}
              style={{
                background:
                  'conic-gradient(from 0deg, rgba(255,255,255,0.3) 0deg, rgba(255,255,255,0) 65deg)',
              }}
            />
            <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-zinc-900 dark:bg-white" />
            <span className="absolute top-3.5 right-3.5 w-1.5 h-1.5 rounded-full bg-zinc-900/70 dark:bg-white/80" />
          </div>
        );

      case 'mini-player':
        return (
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-[136px] p-2 rounded-xl bg-zinc-100/90 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="w-7 h-7 rounded-md bg-gradient-to-br from-zinc-300 to-zinc-400 dark:from-zinc-500 dark:to-zinc-800 shrink-0" />
              <div className="flex-1 h-1 rounded-full bg-zinc-300 dark:bg-white/10 overflow-hidden">
                <div className="h-full w-2/3 bg-zinc-900 dark:bg-white rounded-full" />
              </div>
              <div className="flex items-end gap-[2px] h-3.5">
                {[0, 1, 2].map((b) => (
                  <span
                    key={b}
                    className={`w-[2px] h-full rounded-full bg-zinc-900 dark:bg-zinc-200 origin-bottom ${
                      playing && ambientMotion ? 'animate-kui-wave' : 'scale-y-50'
                    }`}
                    style={{ animationDelay: `${b * 180}ms` }}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 text-zinc-700 dark:text-zinc-200">
              <SkipBack className="w-3 h-3 opacity-60" />
              <motion.button
                type="button"
                whileTap={{ scale: 0.86 }}
                onClick={() => setPlaying((p) => !p)}
                className="w-6 h-6 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center cursor-pointer"
              >
                {playing ? (
                  <Pause className="w-3 h-3 fill-current" />
                ) : (
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                )}
              </motion.button>
              <SkipForward className="w-3 h-3 opacity-60" />
            </div>
          </div>
        );

      case 'cover-flow':
        return (
          <div onClick={(e) => e.stopPropagation()} className="flex flex-col items-center gap-2">
            <div className="flex items-center justify-center gap-1 h-11">
              {[0, 1, 2].map((idx) => {
                const isCenter = coverIdx === idx;
                return (
                  <motion.button
                    key={idx}
                    type="button"
                    layout
                    transition={SPRING_SNAPPY}
                    animate={{
                      scale: isCenter ? 1.08 : 0.88,
                      opacity: isCenter ? 1 : 0.58,
                    }}
                    onClick={() => setCoverIdx(idx)}
                    className={`rounded-md border cursor-pointer ${
                      isCenter
                        ? 'w-9 h-10 bg-zinc-300 dark:bg-zinc-400/40 border-zinc-400 dark:border-white/45 z-10'
                        : 'w-6 h-8 bg-zinc-200/70 dark:bg-white/[0.08] border-zinc-300/60 dark:border-white/10'
                    }`}
                  />
                );
              })}
            </div>
            <div className="flex items-center gap-2 text-zinc-400">
              <button
                type="button"
                onClick={() => setCoverIdx((c) => (c + 2) % 3)}
                className="w-4 h-4 rounded-full bg-zinc-200 dark:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-2.5 h-2.5" />
              </button>
              <button
                type="button"
                onClick={() => setCoverIdx((c) => (c + 1) % 3)}
                className="w-4 h-4 rounded-full bg-zinc-200 dark:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-2.5 h-2.5" />
              </button>
            </div>
          </div>
        );

      case 'tilt-card':
        return (
          <div
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const px = (e.clientX - rect.left) / rect.width - 0.5;
              const py = (e.clientY - rect.top) / rect.height - 0.5;
              tiltRxRaw.set(-py * 26);
              tiltRyRaw.set(px * 26);
            }}
            onMouseLeave={() => {
              tiltRxRaw.set(-4);
              tiltRyRaw.set(8);
            }}
            style={{ perspective: 340 }}
          >
            <motion.div
              style={{ rotateX: tiltRx, rotateY: tiltRy }}
              className="w-24 h-14 rounded-lg border border-zinc-300 dark:border-white/20 bg-gradient-to-br from-zinc-200 via-zinc-100 to-zinc-300 dark:from-zinc-700/80 dark:via-zinc-800/80 dark:to-zinc-900 p-2.5 flex flex-col justify-between shadow-sm"
            >
              <div className="w-4 h-2.5 rounded-xs bg-zinc-400/50 dark:bg-white/30" />
              <div className="space-y-1">
                <div className="w-12 h-1 rounded-full bg-zinc-400/60 dark:bg-white/35" />
                <div className="w-8 h-1 rounded-full bg-zinc-400/40 dark:bg-white/15" />
              </div>
            </motion.div>
          </div>
        );

      case 'toast-notice':
        return (
          <div onClick={(e) => e.stopPropagation()} className="flex flex-col items-center gap-2">
            <div className="h-6 flex items-center justify-center">
              <AnimatePresence>
                {toastOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.9 }}
                    transition={SPRING_SNAPPY}
                    className="px-3 py-1 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-[10px] font-medium flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" />
                    <span>Saved</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button
              type="button"
              onClick={() => setToastOpen((t) => !t)}
              className="px-3 py-1 rounded-md border border-zinc-300 dark:border-white/15 text-[10px] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5 cursor-pointer"
            >
              Save
            </button>
          </div>
        );

      case 'stories-stack':
        return (
          <div className="relative w-14 h-16 rounded-lg border border-zinc-300 dark:border-white/15 bg-gradient-to-b from-zinc-200 to-zinc-300 dark:from-zinc-700/70 dark:to-zinc-900 p-1.5 flex flex-col justify-between overflow-hidden">
            <div className="grid grid-cols-3 gap-0.5">
              <span className="h-0.5 rounded-full bg-zinc-900 dark:bg-white" />
              <span className="h-0.5 rounded-full bg-zinc-400/60 dark:bg-white/40 overflow-hidden">
                <span
                  className={`block h-full bg-zinc-900 dark:bg-white ${
                    ambientMotion ? 'animate-kui-shimmer' : 'w-1/2'
                  }`}
                />
              </span>
              <span className="h-0.5 rounded-full bg-zinc-400/40 dark:bg-white/20" />
            </div>
            <div className="space-y-1">
              <div className="w-8 h-1 rounded-full bg-zinc-500/50 dark:bg-white/45" />
              <div className="w-6 h-1 rounded-full bg-zinc-500/30 dark:bg-white/25" />
            </div>
          </div>
        );

      case 'swipe-actions':
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSwiped((s) => !s);
            }}
            className="relative w-[132px] h-10 rounded-lg border border-zinc-300 dark:border-white/15 overflow-hidden bg-rose-500/15 flex items-center justify-end pr-2.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
            <motion.div
              animate={{ x: swiped ? -34 : 0 }}
              transition={SPRING_SNAPPY}
              className="absolute inset-y-0 left-0 w-full bg-zinc-100 dark:bg-zinc-900 border-r border-zinc-300 dark:border-white/10 px-2.5 flex items-center gap-2"
            >
              <span className="w-2 h-2 rounded-full bg-zinc-400 dark:bg-zinc-500" />
              <span className="h-1.5 w-16 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            </motion.div>
          </button>
        );

      case 'wave-bars': {
        const heights = ['45%', '85%', '60%', '100%', '72%', '90%', '48%'];
        return (
          <div className="flex items-center gap-1 h-9">
            {heights.map((h, i) => (
              <span
                key={i}
                className={`w-1 rounded-full bg-zinc-900 dark:bg-zinc-100 origin-center ${
                  ambientMotion ? 'animate-kui-wave' : ''
                }`}
                style={{
                  height: h,
                  animationDelay: `${i * 110}ms`,
                }}
              />
            ))}
          </div>
        );
      }

      case 'message-bubble':
        return (
          <div className="w-[128px] space-y-1.5">
            <div className="flex justify-start">
              <span className="px-2.5 py-1 rounded-xl rounded-bl-xs bg-zinc-200 dark:bg-white/10 text-[9px] text-zinc-700 dark:text-zinc-200">
                See you soon
              </span>
            </div>
            <div className="flex justify-end">
              <motion.span
                initial={false}
                animate={ambientMotion ? { scale: [0.96, 1, 0.96] } : { scale: 1 }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="px-2.5 py-1 rounded-xl rounded-br-xs bg-zinc-900 dark:bg-white text-[9px] text-white dark:text-zinc-950 font-medium"
              >
                On my way
              </motion.span>
            </div>
          </div>
        );

      case 'magnetic-cta':
        return (
          <div
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              magXRaw.set(((e.clientX - r.left) / r.width - 0.5) * 18);
              magYRaw.set(((e.clientY - r.top) / r.height - 0.5) * 18);
            }}
            onMouseLeave={() => {
              magXRaw.set(0);
              magYRaw.set(0);
            }}
            className="w-24 h-16 flex items-center justify-center"
          >
            <motion.span
              style={{ x: magX, y: magY }}
              whileHover={{ scale: 1.08 }}
              className="w-10 h-10 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center shadow-[0_0_24px_rgba(255,255,255,0.16)]"
            >
              <ArrowRight className="w-4 h-4" />
            </motion.span>
          </div>
        );

      case 'skeleton-shimmer':
        return (
          <div className="relative w-[132px] p-2.5 rounded-lg bg-zinc-200/70 dark:bg-white/[0.04] border border-zinc-300/70 dark:border-white/10 overflow-hidden space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-zinc-300 dark:bg-white/10 shrink-0" />
              <div className="flex-1 space-y-1">
                <div className="h-1.5 w-14 rounded-full bg-zinc-300 dark:bg-white/15" />
                <div className="h-1.5 w-9 rounded-full bg-zinc-300/70 dark:bg-white/10" />
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-zinc-300/70 dark:bg-white/10" />
            {ambientMotion && (
              <div
                className="absolute inset-y-0 w-16 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 dark:via-white/20 to-transparent animate-kui-shimmer"
                aria-hidden="true"
              />
            )}
          </div>
        );

      case 'text-reveal':
        return (
          <div className="relative overflow-hidden px-2 py-1">
            <span className="font-display text-sm font-semibold tracking-tight text-zinc-900 dark:text-white">
              Moments
            </span>
            {ambientMotion && (
              <span
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 dark:via-white/35 to-transparent -skew-x-12 animate-kui-shimmer"
                aria-hidden="true"
              />
            )}
          </div>
        );

      case 'orbit-satellites':
        return (
          <div className="relative w-14 h-14 flex items-center justify-center">
            <span className="w-12 h-12 rounded-full border border-zinc-300 dark:border-white/15" />
            <span className="absolute w-3.5 h-3.5 rounded-full bg-zinc-900 dark:bg-white shadow-[0_0_16px_rgba(255,255,255,0.45)]" />
            <div className={`absolute inset-0 ${ambientMotion ? 'animate-kui-orbit' : ''}`}>
              <span className="absolute top-0.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-zinc-700 dark:bg-zinc-200 ring-2 ring-zinc-100 dark:ring-[#0D0D11]" />
            </div>
          </div>
        );

      case 'cart-badge':
        return (
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={(e) => {
              e.stopPropagation();
              setCartCount((c) => (c >= 9 ? 1 : c + 1));
            }}
            className="relative p-2.5 rounded-xl bg-zinc-200/70 dark:bg-white/[0.05] border border-zinc-300/60 dark:border-white/10 text-zinc-900 dark:text-zinc-100 cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            <motion.span
              key={cartCount}
              initial={{ scale: 0.55 }}
              animate={{ scale: 1 }}
              transition={SPRING_BOUNCY}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-[10px] font-mono font-semibold tabular-nums flex items-center justify-center"
            >
              {cartCount}
            </motion.span>
          </motion.button>
        );

      case 'heartbeat-ecg':
        return (
          <div className="flex flex-col items-center gap-1.5">
            <svg viewBox="0 0 88 28" className="w-24 h-7 text-zinc-900 dark:text-zinc-100">
              <path
                d="M2 15h20l5-10l6 19l6-14l4 5h43"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 15h20l5-10l6 19l6-14l4 5h43"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={ambientMotion ? 'animate-kui-ecg' : ''}
              />
            </svg>
            <span className="text-[10px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
              72 bpm
            </span>
          </div>
        );

      case 'face-id':
        return (
          <div className="relative w-12 h-12 flex items-center justify-center text-zinc-900 dark:text-zinc-100">
            <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8" />
              <path d="M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8" />
              <path d="M20 16v2.5A1.5 1.5 0 0 1 18.5 20H16" />
              <path d="M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
              <path d="M9 9.5v1.5" />
              <path d="M15 9.5v1.5" />
              <path d="M9.5 14.5c1.5 1.2 3.5 1.2 5 0" />
            </svg>
            {ambientMotion && (
              <span
                className="absolute inset-x-1 h-0.5 rounded-full bg-zinc-900/75 dark:bg-white/85 shadow-[0_0_8px_rgba(255,255,255,0.65)] animate-kui-scan"
                aria-hidden="true"
              />
            )}
          </div>
        );

      case 'bulge-volume':
        return (
          <motion.button
            type="button"
            whileHover={{ scaleX: 1.14 }}
            whileTap={{ scaleX: 1.24, scaleY: 0.96 }}
            transition={SPRING_SNAPPY}
            onClick={(e) => {
              e.stopPropagation();
              setVolumeLevel((v) => (v >= 90 ? 28 : v + 20));
            }}
            className="relative w-6 h-14 rounded-full bg-zinc-200 dark:bg-white/10 border border-zinc-300 dark:border-white/15 overflow-hidden flex items-end cursor-pointer"
          >
            <motion.span
              animate={{ height: `${volumeLevel}%` }}
              transition={SPRING_SNAPPY}
              className="w-full bg-zinc-900 dark:bg-white"
            />
          </motion.button>
        );

      case 'ring-dots': {
        const dots = Array.from({ length: 10 });
        return (
          <div className={`relative w-11 h-11 ${ambientMotion ? 'animate-kui-orbit' : ''}`}>
            {dots.map((_, i) => {
              const angle = (i / dots.length) * 360;
              const opacity = 0.15 + (i / dots.length) * 0.85;
              return (
                <span
                  key={i}
                  className="absolute inset-0 flex justify-center"
                  style={{ transform: `rotate(${angle}deg)` }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-zinc-900 dark:bg-white"
                    style={{ opacity }}
                  />
                </span>
              );
            })}
          </div>
        );
      }

      case 'step-track':
        return (
          <div onClick={(e) => e.stopPropagation()} className="flex flex-col items-center gap-2.5">
            <div className="relative flex items-center justify-between w-28">
              <span className="absolute inset-x-1 h-px bg-zinc-300 dark:bg-white/15" />
              {[0, 1, 2, 3].map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setStepIdx(i)}
                  className="relative z-10 flex items-center justify-center cursor-pointer"
                >
                  <motion.span
                    animate={{
                      scale: i === stepIdx ? 1.4 : 1,
                    }}
                    transition={SPRING_SNAPPY}
                    className={`rounded-full w-2 h-2 block ${
                      i === stepIdx
                        ? 'bg-zinc-900 dark:bg-white ring-4 ring-zinc-300/60 dark:ring-white/15'
                        : i < stepIdx
                          ? 'bg-zinc-700 dark:bg-zinc-300'
                          : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                className="w-5 h-5 rounded-full border border-zinc-300 dark:border-white/15 flex items-center justify-center text-zinc-600 dark:text-zinc-300 cursor-pointer"
              >
                <ChevronLeft className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setStepIdx((s) => Math.min(3, s + 1))}
                className="w-5 h-5 rounded-full border border-zinc-300 dark:border-white/15 flex items-center justify-center text-zinc-600 dark:text-zinc-300 cursor-pointer"
              >
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        );

      case 'breath-orb':
        return (
          <div className="relative w-14 h-14 flex items-center justify-center">
            <span
              className={`w-10 h-10 rounded-full bg-zinc-900/15 dark:bg-white/20 blur-[3px] ${
                ambientMotion ? 'animate-kui-breath' : ''
              }`}
            />
            <span
              className={`absolute w-6 h-6 rounded-full bg-zinc-900 dark:bg-white shadow-[0_0_26px_rgba(255,255,255,0.55)] ${
                ambientMotion ? 'animate-kui-breath' : ''
              }`}
            />
          </div>
        );

      case 'notch-slider': {
        const sizes = ['XS', 'S', 'M', 'L', 'XL'];
        return (
          <div onClick={(e) => e.stopPropagation()} className="w-[132px] space-y-2">
            <div className="flex items-center justify-between text-[9px] font-mono">
              {sizes.map((s, idx) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setNotchIdx(idx)}
                  className={`cursor-pointer transition-colors ${
                    notchIdx === idx
                      ? 'text-zinc-900 dark:text-white font-semibold'
                      : 'text-zinc-400 dark:text-zinc-600'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="relative h-5 rounded-full bg-zinc-200/80 dark:bg-white/[0.06] border border-zinc-300/60 dark:border-white/10 px-2 flex items-center justify-between">
              {sizes.map((s, idx) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setNotchIdx(idx)}
                  className="relative flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`w-2 h-2 rounded-full transition-colors ${
                      notchIdx === idx
                        ? 'bg-zinc-900 dark:bg-white'
                        : 'bg-zinc-400/50 dark:bg-white/20'
                    }`}
                  />
                  {notchIdx === idx && (
                    <motion.span
                      layoutId={`notch-ring-${uid}`}
                      transition={SPRING_SNAPPY}
                      className="absolute w-3.5 h-3.5 rounded-full border border-zinc-900 dark:border-white"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        );
      }

      case 'quantity-stepper':
        return (
          <div onClick={(e) => e.stopPropagation()} className="flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-2.5 px-2 py-1 rounded-full bg-zinc-200/70 dark:bg-white/[0.06] border border-zinc-300/70 dark:border-white/10">
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-6 h-6 rounded-full bg-zinc-300/70 dark:bg-white/10 flex items-center justify-center text-zinc-800 dark:text-zinc-200 cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </motion.button>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={qty}
                  initial={{ y: -6, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 6, opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="w-4 text-center text-xs font-mono font-semibold tabular-nums text-zinc-900 dark:text-white"
                >
                  {qty}
                </motion.span>
              </AnimatePresence>
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                className="w-6 h-6 rounded-full bg-zinc-900 dark:bg-white flex items-center justify-center text-white dark:text-zinc-950 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </motion.button>
            </div>
            <span className="text-[9px] font-mono tabular-nums text-zinc-400">
              Total ${qty * 24}
            </span>
          </div>
        );

      case 'pulse-dots':
        return (
          <div className="flex items-center gap-2">
            {[0, 1, 2].map((d) => (
              <span
                key={d}
                className={`w-2 h-2 rounded-full bg-zinc-800 dark:bg-zinc-200 ${
                  ambientMotion ? 'animate-kui-dot' : ''
                }`}
                style={{ animationDelay: `${d * 180}ms` }}
              />
            ))}
          </div>
        );

      case 'plan-picker': {
        const plans = ['Basic', 'Pro', 'Team'];
        return (
          <div onClick={(e) => e.stopPropagation()} className="grid grid-cols-3 gap-1.5 w-[136px]">
            {plans.map((p, idx) => {
              const active = planIdx === idx;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlanIdx(idx)}
                  className={`relative py-2 px-1 rounded-md border text-[9px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-zinc-900 dark:border-white/60 text-white'
                      : 'bg-zinc-100 dark:bg-white/[0.03] border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`plan-bg-${uid}`}
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-[5px] bg-zinc-900 dark:bg-white/15"
                    />
                  )}
                  <span className="relative z-10">{p}</span>
                </button>
              );
            })}
          </div>
        );
      }

      case 'pull-cord':
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCordTick((t) => t + 1);
              setCordLit((l) => !l);
            }}
            className="flex flex-col items-center cursor-pointer"
            aria-label="Pull cord toggle"
          >
            <span
              className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                cordLit
                  ? 'bg-zinc-900 dark:bg-white border-zinc-700 dark:border-white/40 shadow-[0_0_16px_rgba(255,255,255,0.35)]'
                  : 'bg-zinc-200 dark:bg-white/10 border-zinc-300 dark:border-white/15'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  cordLit ? 'bg-amber-300' : 'bg-zinc-400 dark:bg-zinc-600'
                }`}
              />
            </span>
            <motion.span
              key={cordTick}
              initial={cordTick > 0 ? { y: 8 } : false}
              animate={{ y: 0 }}
              transition={SPRING_BOUNCY}
              className="flex flex-col items-center"
            >
              <span className="w-px h-7 bg-zinc-400 dark:bg-zinc-500" />
              <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-200" />
            </motion.span>
          </button>
        );

      case 'elastic-slider':
        return (
          <div onClick={(e) => e.stopPropagation()} className="w-[132px] space-y-2">
            <div className="relative h-6 flex items-center">
              <div className="w-full h-1 rounded-full bg-zinc-300 dark:bg-white/15 relative">
                <motion.div
                  animate={{ width: `${elasticVal}%` }}
                  transition={SPRING_SNAPPY}
                  className="h-full rounded-full bg-zinc-900 dark:bg-white/75"
                />
              </div>
              <motion.button
                type="button"
                animate={{ left: `${elasticVal}%` }}
                whileTap={{ scaleX: 1.18, scaleY: 0.92 }}
                transition={SPRING_BOUNCY}
                onClick={() => setElasticVal((v) => (v >= 92 ? 24 : v + 16))}
                className="absolute -translate-x-1/2 px-2 py-0.5 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-[10px] font-mono font-semibold tabular-nums shadow-xs cursor-pointer"
              >
                {elasticVal}
              </motion.button>
            </div>
            <div className="flex justify-between px-1">
              {[0, 1, 2, 3, 4, 5, 6].map((t) => (
                <span key={t} className="w-px h-1.5 bg-zinc-300 dark:bg-white/15" />
              ))}
            </div>
          </div>
        );

      case 'alignment-switch': {
        const alignIcons = [AlignLeft, AlignCenter, AlignRight];
        return (
          <div onClick={(e) => e.stopPropagation()} className="flex flex-col items-center gap-2">
            <div className="w-16 space-y-1">
              <motion.div
                layout
                transition={SPRING_SNAPPY}
                className={`h-0.5 w-10 rounded-full bg-zinc-700 dark:bg-zinc-200 ${
                  alignIdx === 0 ? 'mr-auto' : alignIdx === 1 ? 'mx-auto' : 'ml-auto'
                }`}
              />
              <div className="h-0.5 w-14 mx-auto rounded-full bg-zinc-400 dark:bg-zinc-500" />
              <motion.div
                layout
                transition={SPRING_SNAPPY}
                className={`h-0.5 w-8 rounded-full bg-zinc-500 dark:bg-zinc-400 ${
                  alignIdx === 0 ? 'mr-auto' : alignIdx === 1 ? 'mx-auto' : 'ml-auto'
                }`}
              />
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-zinc-200/70 dark:bg-white/[0.06] border border-zinc-300/60 dark:border-white/10">
              {alignIcons.map((AIcon, idx) => {
                const active = alignIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAlignIdx(idx)}
                    className={`relative p-1 rounded transition-colors cursor-pointer ${
                      active ? 'text-zinc-950' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`align-pill-${uid}`}
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded bg-white shadow-xs"
                      />
                    )}
                    <AIcon className="relative z-10 w-3 h-3" />
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      case 'liquid-morph':
        return (
          <div
            className={`w-10 h-10 bg-zinc-900 dark:bg-white shadow-[0_0_26px_rgba(255,255,255,0.28)] ${
              ambientMotion ? 'animate-kui-morph' : 'rounded-2xl'
            }`}
          />
        );

      default:
        return (
          <IconRenderer
            icon={icon}
            size={36}
            strokeWidth={strokeWidth}
            styleMode={styleMode}
            animateOnHover
          />
        );
    }
  };

  return (
    <div
      className="flex items-center justify-center w-full h-full"
      style={{ transform: `scale(${scale})` }}
    >
      {renderWidget()}
    </div>
  );
}
