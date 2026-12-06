import { useEffect, useState } from "react";

export default function AirUniLoader({ onFinish }) {
    const [progress, setProgress] = useState(0);
    const [fadeOut, setFadeOut] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setTimeout(() => setFadeOut(true), 200);
                    setTimeout(() => onFinish?.(), 700);
                    return 100;
                }
                return prev + 5;
            });
        }, 45);

        return () => clearInterval(interval);
    }, [onFinish]);

    return (
        <div
            className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0b1120] text-white transition-opacity duration-500 ${fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
                }`}
        >
            {/* Background Radial Glow */}
            <div className="absolute w-96 h-96 bg-red-600/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute w-72 h-72 bg-blue-600/20 rounded-full blur-3xl" />

            {/* Center Emblem with Rotating Aviation Rings */}
            <div className="relative flex items-center justify-center mb-8">
                <div className="w-36 h-36 rounded-full border-2 border-dashed border-red-500/60 animate-spin" style={{ animationDuration: "8s" }} />
                <div className="absolute w-28 h-28 rounded-full border-2 border-blue-400/50 animate-ping" style={{ animationDuration: "2.2s" }} />
                <div className="absolute w-24 h-24 rounded-2xl bg-gradient-to-br from-red-600 to-red-800 shadow-2xl shadow-red-600/40 flex flex-col items-center justify-center border border-white/20">
                    <span className="text-2xl font-black tracking-tighter">AU</span>
                    <span className="text-[9px] font-bold tracking-widest uppercase text-red-100">
                        NEWS
                    </span>
                </div>
            </div>

            {/* University Title */}
            <h1 className="text-2xl md:text-4xl font-black tracking-wider uppercase text-center">
                AIR UNIVERSITY <span className="text-red-500">PORTAL</span>
            </h1>
            <p className="text-xs md:text-sm text-gray-400 tracking-[0.25em] uppercase mt-2 mb-8">
                Campus News • Research • Student Voice
            </p>

            {/* Progress Bar */}
            <div className="w-64 md:w-80 bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div
                    className="bg-gradient-to-r from-red-600 via-red-500 to-amber-400 h-full transition-all duration-100"
                    style={{ width: `${progress}%` }}
                />
            </div>
            <span className="text-[11px] font-mono text-gray-400 mt-2">
                INITIALIZING CAMPUS FEED... {progress}%
            </span>
        </div>
    );
}