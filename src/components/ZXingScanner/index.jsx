import React, { useRef, useState, useCallback, useEffect } from "react";
import { ZXingScannerController } from "../../services/zxingService";

/**
 * ZXingScanner Component
 * 100% Free Lifetime Barcode Scanner using @zxing/library
 * @param {Object} props
 * @param {Function} props.onDetected - Callback when barcode is detected (payload) => void
 * @param {boolean} props.autoStopOnScan - Auto stop camera after detection
 */
const ZXingScanner = ({ onDetected, autoStopOnScan = true }) => {
    const videoRef = useRef(null);
    const controllerRef = useRef(null);

    const [isScanning, setIsScanning] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);
    const [isDetected, setIsDetected] = useState(false);
    const [cameras, setCameras] = useState([]);
    const [selectedCameraId, setSelectedCameraId] = useState("");
    const [latestScan, setLatestScan] = useState(null);

    // Audio beep tone
    const playBeep = useCallback(() => {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(880, ctx.currentTime);
            gain.gain.setValueAtTime(0.12, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.12);
        } catch (e) {
            console.debug(e);
        }
    }, []);

    // Stop scanning
    const stopScanner = useCallback(() => {
        if (controllerRef.current) {
            try {
                controllerRef.current.stop();
            } catch (e) {
                console.debug(e);
            }
            controllerRef.current = null;
        }
        setIsScanning(false);
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopScanner();
        };
    }, [stopScanner]);

    // Handle barcode detection
    const handleDetection = useCallback((payload) => {
        setIsDetected(true);
        playBeep();

        const resultData = {
            ...payload,
            id: `${Date.now()}-zxing`,
            engine: "ZXing Free",
        };

        setLatestScan(resultData);

        if (onDetected) {
            onDetected(resultData);
        }

        if (autoStopOnScan) {
            setTimeout(() => {
                stopScanner();
                setIsDetected(false);
            }, 300);
        } else {
            setTimeout(() => {
                setIsDetected(false);
            }, 800);
        }
    }, [playBeep, onDetected, autoStopOnScan, stopScanner]);

    // Start scanner
    const startScanner = async () => {
        if (!videoRef.current) return;
        stopScanner();

        try {
            setIsLoading(true);
            setErrorMsg(null);
            setIsDetected(false);

            const controller = new ZXingScannerController(false);
            controllerRef.current = controller;

            await controller.startScanning(
                videoRef.current,
                handleDetection,
                (err) => {
                    console.debug("ZXing note:", err);
                },
                selectedCameraId || null
            );

            setIsScanning(true);

            try {
                const camList = await controller.listVideoInputDevices();
                setCameras(camList || []);
            } catch (e) {
                console.debug(e);
            }
        } catch (err) {
            console.error("ZXing camera error:", err);
            setErrorMsg(err.message || "Failed to access camera for ZXing scanner.");
            setIsScanning(false);
        } finally {
            setIsLoading(false);
        }
    };

    // Switch Camera
    const handleCameraChange = (e) => {
        const deviceId = e.target.value;
        setSelectedCameraId(deviceId);
        if (isScanning) {
            stopScanner();
            setTimeout(() => startScanner(), 200);
        }
    };

    return (
        <div className="space-y-4">
            {/* Camera Controls Toolbar */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-medium">
                        ZXing Open-Source (Unlimited Lifetime)
                    </span>
                </div>

                {cameras.length > 1 && (
                    <select
                        value={selectedCameraId}
                        onChange={handleCameraChange}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 focus:outline-none"
                    >
                        {cameras.map((cam, i) => (
                            <option key={cam.deviceId || i} value={cam.deviceId}>
                                {cam.label || `Camera ${i + 1}`}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {/* Error Banner */}
            {errorMsg && (
                <div className="px-4 py-3 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center justify-between">
                    <span>{errorMsg}</span>
                    <button onClick={() => setErrorMsg(null)} className="text-rose-400 hover:text-rose-200 ml-3">
                        &times;
                    </button>
                </div>
            )}

            {/* Viewport Card */}
            <div className="relative rounded-2xl bg-slate-900 border border-slate-800/80 overflow-hidden shadow-2xl">
                <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-black flex items-center justify-center overflow-hidden">
                    {/* Native Video Element */}
                    <video
                        ref={videoRef}
                        className="w-full h-full object-cover relative"
                        playsInline
                        muted
                    />

                    {/* Camera Inactive Overlay */}
                    {!isScanning && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/90 z-10">
                            <button
                                onClick={startScanner}
                                disabled={isLoading}
                                className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium text-sm transition-all transform active:scale-95 flex items-center gap-2 shadow-lg shadow-cyan-500/20"
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin h-4 w-4 text-slate-950" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Starting Camera...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                        </svg>
                                        {latestScan ? "Scan Next Barcode" : "Open Camera (ZXing)"}
                                    </>
                                )}
                            </button>
                        </div>
                    )}

                    {/* Active Scanning HUD */}
                    {isScanning && (
                        <div className="pointer-events-none absolute inset-0 z-10">
                            <div className={`absolute inset-3 rounded-xl border transition-all duration-150 ${
                                isDetected 
                                    ? "border-emerald-400 bg-emerald-500/10 shadow-[inset_0_0_20px_rgba(52,211,153,0.3)]" 
                                    : "border-cyan-500/20"
                            }`}>
                                <div className={`absolute -top-1 -left-1 w-5 h-5 border-t-2 border-l-2 ${isDetected ? "border-emerald-400" : "border-cyan-400/70"}`}></div>
                                <div className={`absolute -top-1 -right-1 w-5 h-5 border-t-2 border-r-2 ${isDetected ? "border-emerald-400" : "border-cyan-400/70"}`}></div>
                                <div className={`absolute -bottom-1 -left-1 w-5 h-5 border-b-2 border-l-2 ${isDetected ? "border-emerald-400" : "border-cyan-400/70"}`}></div>
                                <div className={`absolute -bottom-1 -right-1 w-5 h-5 border-b-2 border-r-2 ${isDetected ? "border-emerald-400" : "border-cyan-400/70"}`}></div>
                                
                                <div className="absolute inset-x-0 top-1/2 h-0.5 bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent animate-pulse"></div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Bottom Control Strip */}
                {isScanning && (
                    <div className="px-4 py-2.5 bg-slate-900 border-t border-slate-800/80 flex items-center justify-between">
                        <span className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
                            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                            ZXing Scanning...
                        </span>
                        <button
                            onClick={stopScanner}
                            className="text-xs px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                        >
                            Stop Camera
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ZXingScanner;
