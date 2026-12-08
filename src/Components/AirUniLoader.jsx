import { useEffect, useState } from "react";

export default function AirUniLoader({ onFinish }) {
    const [progress, setProgress] = useState(0);
    const [fadeOut, setFadeOut] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setTimeout(() => setFadeOut(true), 250);
                    setTimeout(() => onFinish?.(), 750);
                    return 100;
                }
                return prev + 4;
            });
        }, 40);

        return () => clearInterval(interval);
    }, [onFinish]);

    // Dynamic status messages based on loading progress
    const getStatusText = () => {
        if (progress < 30) return "ESTABLISHING CAMPUS UPLINK...";
        if (progress < 65) return "FETCHING LATEST AIR NEWS...";
        if (progress < 95) return "SYNCING STORIES & EVENTS...";
        return "LAUNCHING AIR NEWS...";
    };

    return (
        <div
            className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#070b14] text-white overflow-hidden transition-all duration-500 ${fadeOut ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
                }`}
        >
            {/* Subtle Tech Grid Background */}
            <div
                className="absolute inset-0 opacity-15"
                style={{
                    backgroundImage:
                        "radial-gradient(#ef4444 1px, transparent 1px), radial-gradient(#334155 1px, #070b14 1px)",
                    backgroundSize: "32px 32px",
                    backgroundPosition: "0 0, 16px 16px",
                }}
            />

            {/* Ambient Red Glow */}
            <div className="absolute w-[28rem] h-[28rem] bg-red-600/20 rounded-full blur-[110px] animate-pulse" />

            {/* Center Red Air Uni Aviation Emblem with Orbital Rings */}
            <div className="relative flex items-center justify-center mb-8">
                {/* Outer Dashed Radar Ring */}
                <div
                    className="w-40 h-40 rounded-full border border-dashed border-red-500/50 animate-spin"
                    style={{ animationDuration: "10s" }}
                />

                {/* Counter-Rotating Inner Ring */}
                <div
                    className="absolute w-32 h-32 rounded-full border-t-2 border-b-2 border-red-500/80 animate-spin"
                    style={{ animationDuration: "3s", animationDirection: "reverse" }}
                />

                {/* Glowing Red Logo Core */}
                <div className="absolute w-24 h-24 rounded-2xl bg-gradient-to-br from-red-600 via-red-700 to-red-950 shadow-[0_0_35px_rgba(239,68,68,0.55)] border border-red-400/40 flex flex-col items-center justify-center">
                    {/* Custom Red/White Aviation Eagle Wings + Crest SVG */}
                    <svg
                        viewBox="0 0 64 64"
                        className="w-14 h-14 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
                        fill="none"
                    >
                        {/* Left & Right Stylized Aviation Wings */}
                        <path
                            d="M6 22C14 22 21 25 26 30L22 34C17 30 11 28 5 28L6 22Z"
                            fill="#fecaca"
                        />
                        <path
                            d="M9 30C15 30 20 32 24 36L21 39C17 36 13 35 8 35L9 30Z"
                            fill="#fca5a5"
                        />
                        <path
                            d="M58 22C50 22 43 25 38 30L42 34C47 30 53 28 59 28L58 22Z"
                            fill="#fecaca"
                        />
                        <path
                            d="M55 30C49 30 44 32 40 36L43 39C47 36 51 35 56 35L55 30Z"
                            fill="#fca5a5"
                        />
                        {/* Center Shield / Jet Crest */}
                        <path
                            d="M32 12L41 24L32 48L23 24L32 12Z"
                            fill="#ffffff"
                        />
                        <path
                            d="M32 16L37 24L32 41L27 24L32 16Z"
                            fill="#dc2626"
                        />
                    </svg>
                    <span className="text-[10px] font-black tracking-[0.22em] text-white -mt-1">
                        AIR UNI
                    </span>
                </div>
            </div>

            {/* Live Pill Badge */}
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 mb-3">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                <span className="text-[10px] font-bold tracking-[0.2em] text-red-400 uppercase">
                    Live Campus Broadcast
                </span>
            </div>

            {/* Main Title: AIR NEWS */}
            <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase text-center flex items-center gap-2">
                <span className="text-white">AIR</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-red-400 to-rose-600 drop-shadow-[0_0_20px_rgba(239,68,68,0.4)]">
                    NEWS
                </span>
            </h1>

            <p className="text-xs md:text-sm text-slate-400 tracking-[0.22em] uppercase mt-2 mb-8 text-center px-4">
                Stories • Events • Research • Student Voice
            </p>

            {/* Sleek Progress Bar */}
            <div className="w-72 md:w-80">
                <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1.5">
                    <span className="text-red-400">{getStatusText()}</span>
                    <span className="font-bold text-white">{progress}%</span>
                </div>
                <div className="w-full bg-slate-800/90 h-2 rounded-full overflow-hidden p-0.5 border border-slate-700/70">
                    <div
                        className="bg-gradient-to-r from-red-700 via-red-500 to-rose-400 h-full rounded-full transition-all duration-100 shadow-[0_0_12px_rgba(239,68,68,0.8)]"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>
        </div>
    );
}