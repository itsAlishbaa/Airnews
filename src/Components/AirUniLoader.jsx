import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    HiLocationMarker,
    HiSparkles,
} from "react-icons/hi";
import { FaHeart } from "react-icons/fa";

const TOTAL_DURATION_MS = 11000; // 11 Seconds Lavish Dark Splash (Act 3 removed)

const AirUniLoader = ({ onFinish, onComplete }) => {
    const [act, setAct] = useState(1); // 1: Neon Pill, 2: Campus Card, 4: Dark Neon Morph, 5: Grand Reveal
    const [typedText, setTypedText] = useState("");
    const [progress, setProgress] = useState(0);
    const [morphIndex, setMorphIndex] = useState(0); // 0: Location, 1: Heart, 2: AU Crest
    const [isVisible, setIsVisible] = useState(true);

    const finishLoader = () => {
        setIsVisible(false);
        setTimeout(() => {
            if (typeof onFinish === "function") onFinish();
            if (typeof onComplete === "function") onComplete();
        }, 600);
    };

    // Act 1 Typewriter (0s -> 2.6s)
    useEffect(() => {
        const text = "Explore Air University Kharian Campus...";
        let i = 0;
        const typeInterval = setInterval(() => {
            i += 1;
            setTypedText(text.slice(0, i));
            if (i >= text.length) clearInterval(typeInterval);
        }, 55);
        return () => clearInterval(typeInterval);
    }, []);

    // Smooth progress bar
    useEffect(() => {
        const start = Date.now();
        const progInterval = setInterval(() => {
            const elapsed = Date.now() - start;
            const pct = Math.min(100, Math.round((elapsed / (TOTAL_DURATION_MS - 800)) * 100));
            setProgress(pct);
            if (pct >= 100) clearInterval(progInterval);
        }, 60);
        return () => clearInterval(progInterval);
    }, []);

    // Choreography Timeline (Act 2 goes directly to Act 4)
    useEffect(() => {
        const timers = [
            setTimeout(() => setAct(2), 2800),   // 2.8s: Real Campus Card Reveal
            setTimeout(() => setAct(4), 6600),   // 6.6s: Dark Neon Morphing Sequence
            setTimeout(() => setMorphIndex(1), 7400),
            setTimeout(() => setMorphIndex(2), 8200),
            setTimeout(() => setAct(5), 9000),   // 9.0s: Grand Brand Lockup
            setTimeout(() => finishLoader(), TOTAL_DURATION_MS),
        ];
        return () => timers.forEach(clearTimeout);
    }, []);

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    key="aukc-lavish-loader-dark"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 1.02, filter: "blur(8px)" }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="fixed inset-0 z-[9999] overflow-hidden select-none flex flex-col items-center justify-center font-sans bg-[#06060c] text-white"
                >
                    {/* Ambient Lighting Background */}
                    <motion.div
                        animate={{
                            scale: [1, 1.15, 1],
                            x: [-30, 30, -30],
                            y: [-20, 20, -20],
                        }}
                        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute w-[450px] h-[450px] rounded-full bg-[#ff0000]/15 blur-[120px] pointer-events-none top-1/4 left-1/4"
                    />
                    <motion.div
                        animate={{
                            scale: [1.1, 0.95, 1.1],
                            x: [30, -30, 30],
                            y: [20, -20, 20],
                        }}
                        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute w-[450px] h-[450px] rounded-full bg-blue-600/15 blur-[120px] pointer-events-none bottom-1/4 right-1/4"
                    />
                    <div
                        className="absolute inset-0 opacity-15 pointer-events-none"
                        style={{
                            backgroundImage: "radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)",
                            backgroundSize: "24px 24px",
                        }}
                    />

                    {/* Skip Button */}
                    <button
                        type="button"
                        onClick={finishLoader}
                        className="absolute top-6 right-6 z-50 text-xs font-bold tracking-wider uppercase px-4 py-2 rounded-full backdrop-blur-md border bg-white/5 border-white/15 text-white/70 hover:text-white hover:bg-white/15 transition-all"
                    >
                        Skip Intro →
                    </button>

                    <div className="w-full max-w-2xl px-6 flex flex-col items-center justify-center text-center relative z-10">
                        <AnimatePresence mode="wait">
                            {/* ACT 1: Search Pill */}
                            {act === 1 && (
                                <motion.div
                                    key="act-1"
                                    initial={{ opacity: 0, scale: 0.9, y: 15 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 1.08, filter: "blur(8px)" }}
                                    transition={{ duration: 0.45 }}
                                    className="w-full max-w-lg"
                                >
                                    <div className="relative p-[1.5px] rounded-full overflow-hidden shadow-[0_0_40px_rgba(255,0,0,0.35)]">
                                        <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
                                            className="absolute inset-[-150%] bg-[conic-gradient(from_0deg,#ff0000,#2563eb,#059669,#d97706,#ff0000)]"
                                        />
                                        <div className="relative bg-[#0d0d14]/95 backdrop-blur-xl rounded-full px-5 py-3.5 flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-white font-bold shrink-0">
                                                    +
                                                </span>
                                                <span className="text-sm font-medium text-white/90 truncate text-left">
                                                    {typedText}
                                                    <motion.span
                                                        animate={{ opacity: [1, 0, 1] }}
                                                        transition={{ duration: 0.7, repeat: Infinity }}
                                                        className="inline-block w-0.5 h-4 bg-[#ff0000] ml-1 align-middle"
                                                    />
                                                </span>
                                            </div>
                                            <HiSparkles className="text-amber-400 text-lg shrink-0 animate-pulse" />
                                        </div>
                                    </div>
                                    <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-white/40 font-semibold">
                                        Initializing AirNews Portal • AUKC
                                    </p>
                                </motion.div>
                            )}

                            {/* ACT 2: Real Campus Card & Eagle Logo */}
                            {act === 2 && (
                                <motion.div
                                    key="act-2"
                                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
                                    transition={{ duration: 0.5, ease: "easeOut" }}
                                    className="w-full flex flex-col items-center"
                                >
                                    {/* Glowing Eagle Logo Badge */}
                                    <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-full px-5 py-2.5 mb-6 backdrop-blur-md">
                                        <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center p-1.5 shrink-0 border border-blue-500/30">
                                            <svg viewBox="0 0 100 100" className="w-full h-full text-blue-400 fill-current">
                                                <path d="M50 10 L85 30 L50 90 L15 30 Z" opacity="0.1" />
                                                <path d="M50 15 L78 35 L70 55 L50 82 L30 55 L22 35 Z" fill="none" stroke="currentColor" strokeWidth="4" />
                                                <path d="M35 32 Q50 12 65 32 M42 42 L58 42 M50 25 L50 70" stroke="currentColor" strokeWidth="4" />
                                            </svg>
                                        </div>
                                        <div className="text-left">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-[#ff0000]">
                                                Air University
                                            </span>
                                            <h4 className="text-xs font-bold text-white tracking-wide">Kharian Campus</h4>
                                        </div>
                                    </div>

                                    {/* Campus Picture Container */}
                                    <div className="w-full max-w-xl rounded-2xl overflow-hidden border border-white/15 bg-white/[0.04] p-2 shadow-2xl relative">
                                        <div className="relative h-48 sm:h-56 rounded-xl overflow-hidden">
                                            <img
                                                src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1000&q=80"
                                                alt="Air University Kharian Campus"
                                                className="w-full h-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                                            <div className="absolute bottom-3 left-4 text-left">
                                                <span className="text-[9px] font-extrabold uppercase tracking-widest bg-[#ff0000] text-white px-2.5 py-0.5 rounded-full">
                                                    Block A • Campus View
                                                </span>
                                                <h3 className="text-sm font-extrabold text-white mt-1">
                                                    Air University Kharian Campus
                                                </h3>
                                                <p className="text-[10px] text-white/70">Baharwal Road, Kharian Cantt</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2 justify-center">
                                        <span className="text-[10px] font-semibold bg-white/5 border border-white/10 text-white/80 px-3 py-1 rounded-full">
                                            📍 Kharian Cantt
                                        </span>
                                        <span className="text-[10px] font-semibold bg-white/5 border border-white/10 text-white/80 px-3 py-1 rounded-full">
                                            🎓 HEC Recognized
                                        </span>
                                        <span className="text-[10px] font-semibold bg-[#ff0000]/15 border border-[#ff0000]/30 text-rose-300 px-3 py-1 rounded-full">
                                            📡 NASTP Tech Hub
                                        </span>
                                    </div>
                                </motion.div>
                            )}

                            {/* ACT 4: Dark Neon Morphing Icons */}
                            {act === 4 && (
                                <motion.div
                                    key="act-4"
                                    initial={{ opacity: 0, scale: 0.85 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 1.1 }}
                                    transition={{ duration: 0.35 }}
                                    className="flex flex-col items-center justify-center"
                                >
                                    <AnimatePresence mode="wait">
                                        {morphIndex === 0 && (
                                            <motion.div
                                                key="morph-pin"
                                                initial={{ scale: 0.5, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                exit={{ scale: 0.6, opacity: 0 }}
                                                transition={{ duration: 0.25 }}
                                                className="flex flex-col items-center"
                                            >
                                                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#ff0000] via-amber-500 to-emerald-500 p-[2px] shadow-[0_0_45px_rgba(255,0,0,0.5)]">
                                                    <div className="w-full h-full bg-[#0d0d15] rounded-full flex items-center justify-center">
                                                        <HiLocationMarker className="text-4xl text-[#ff0000]" />
                                                    </div>
                                                </div>
                                                <span className="mt-4 text-xs font-black uppercase tracking-[0.28em] text-white/80">
                                                    Kharian Campus
                                                </span>
                                            </motion.div>
                                        )}

                                        {morphIndex === 1 && (
                                            <motion.div
                                                key="morph-heart"
                                                initial={{ scale: 0.5, opacity: 0 }}
                                                animate={{ scale: 1.05, opacity: 1 }}
                                                exit={{ scale: 0.6, opacity: 0 }}
                                                transition={{ duration: 0.25 }}
                                                className="flex flex-col items-center"
                                            >
                                                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-600 via-[#ff0000] to-amber-500 p-[2px] shadow-[0_0_45px_rgba(59,130,246,0.5)]">
                                                    <div className="w-full h-full bg-[#0d0d15] rounded-full flex items-center justify-center">
                                                        <FaHeart className="text-3xl text-[#ff0000]" />
                                                    </div>
                                                </div>
                                                <span className="mt-4 text-xs font-black uppercase tracking-[0.28em] text-white/80">
                                                    Student Hub
                                                </span>
                                            </motion.div>
                                        )}

                                        {morphIndex === 2 && (
                                            <motion.div
                                                key="morph-au"
                                                initial={{ scale: 0.5, opacity: 0 }}
                                                animate={{ scale: 1.1, opacity: 1 }}
                                                exit={{ scale: 0.85, opacity: 0 }}
                                                transition={{ duration: 0.25 }}
                                                className="flex flex-col items-center"
                                            >
                                                <div className="w-24 h-24 rounded-2xl bg-[#ff0000] flex items-center justify-center text-white font-black text-3xl shadow-[0_0_50px_rgba(255,0,0,0.65)]">
                                                    AU
                                                </div>
                                                <span className="mt-4 text-xs font-black uppercase tracking-[0.28em] text-white">
                                                    AirNews Official
                                                </span>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            )}

                            {/* ACT 5: Final Grand Reveal */}
                            {act === 5 && (
                                <motion.div
                                    key="act-5"
                                    initial={{ opacity: 0, scale: 0.9, y: 15 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    transition={{ duration: 0.55, ease: "easeOut" }}
                                    className="flex flex-col items-center"
                                >
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: "spring", stiffness: 220, damping: 15 }}
                                        className="w-16 h-16 rounded-2xl bg-[#ff0000] flex items-center justify-center text-white font-black text-2xl shadow-[0_0_40px_rgba(255,0,0,0.6)] mb-4"
                                    >
                                        AU
                                    </motion.div>

                                    <span className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-[#ff0000] mb-1.5">
                                        Official Campus Portal
                                    </span>

                                    <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                                        Air University <br className="sm:hidden" />
                                        <span className="text-[#ff0000]">Kharian</span>
                                    </h1>

                                    <p className="text-xs sm:text-sm text-white/60 mt-2 font-medium tracking-wide">
                                        AirNews • Stories, Updates & Campus Life
                                    </p>

                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: 140 }}
                                        transition={{ duration: 0.8, ease: "easeOut" }}
                                        className="h-0.5 bg-gradient-to-r from-transparent via-[#ff0000] to-transparent rounded-full mt-4"
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Bottom Progress Bar */}
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/5">
                        <motion.div
                            className="h-full bg-gradient-to-r from-[#ff0000] via-amber-400 to-cyan-400"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AirUniLoader;