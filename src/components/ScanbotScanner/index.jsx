import React, { useRef, useState, useCallback, useEffect } from "react";
import { initializeScanbot, startBarcodeScanner } from "../../services/scanbotService";
import { SCANBOT_LICENSE_KEY } from "../../config";

/**
 * ScanbotScanner Component
 * Enterprise Barcode Scanner using Scanbot Web SDK
 * @param {Object} props
 * @param {Function} props.onDetected - Callback when barcode is detected (payload) => void
 * @param {boolean} props.autoStopOnScan - Auto stop camera after detection
 */
const ScanbotScanner = ({ onDetected, autoStopOnScan = true }) => {
    const scannerContainerRef = useRef(null);
    const scannerHandleRef = useRef(null);

    const [isScanning, setIsScanning] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);
    const [isDetected, setIsDetected] = useState(false);
    const [torchOn, setTorchOn] = useState(false);
    const [hasTorch, setHasTorch] = useState(false);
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
        if (scannerHandleRef.current) {
            try {
                scannerHandleRef.current.dispose();
            } catch (e) {
                console.debug(e);
            }
            scannerHandleRef.current = null;
        }
        setIsScanning(false);
        setTorchOn(false);
    }, []);

    // Initialize SDK on mount
    useEffect(() => {
        let isMounted = true;
        (async () => {
            try {
                await initializeScanbot(SCANBOT_LICENSE_KEY);
            } catch (err) {
                console.error("Scanbot init note:", err);
            }
        })();

        return () => {
            isMounted = false;
            stopScanner();
        };
    }, [stopScanner]);

    // Handle barcode detection
    const handleDetection = useCallback((result) => {
        if (!result || !result.barcodes || result.barcodes.length === 0) return;

        setIsDetected(true);
        playBeep();

        const item = result.barcodes[0];
        const resultData = {
            id: `${Date.now()}-scanbot`,
            format: item.format,
            text: item.text,
            rawBytes: item.rawBytes,
            extractedDocument: item.extractedDocument,
            timestamp: new Date().toLocaleTimeString(),
            engine: "Scanbot SDK",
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
        if (!scannerContainerRef.current) return;
        stopScanner();

        try {
            setIsLoading(true);
            setErrorMsg(null);
            setIsDetected(false);

            const scanner = await startBarcodeScanner({
                container: scannerContainerRef.current,
                onBarcodesDetected: handleDetection,
                onError: (err) => {
                    setErrorMsg(err?.message || "Scanbot camera error occurred");
                },
                pdf417Only: true,
                preferredCamera: selectedCameraId || undefined,
                licenseKey: SCANBOT_LICENSE_KEY,
            });

            scannerHandleRef.current = scanner;
            setIsScanning(true);

            try {
                if (scanner.fetchAvailableCameras) {
                    const camList = await scanner.fetchAvailableCameras();
                    setCameras(camList || []);
                }
                const caps = scanner.getCapabilities ? scanner.getCapabilities() : null;
                setHasTorch(Boolean(caps && "torch" in caps));
            } catch (e) {
                console.debug(e);
            }
        } catch (err) {
            console.error("Scanbot camera error:", err);
            setErrorMsg(err.message || "Failed to access camera for Scanbot SDK.");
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

    // Toggle Torch
    const toggleTorch = async () => {
        if (!scannerHandleRef.current) return;
        try {
            const nextState = !torchOn;
            if (scannerHandleRef.current.setTorchState) {
                await scannerHandleRef.current.setTorchState(nextState);
            } else if (scannerHandleRef.current.updateTorch) {
                scannerHandleRef.current.updateTorch(nextState);
            }
            setTorchOn(nextState);
        } catch (e) {
            console.warn(e);
        }
    };

    // Restart fresh 60s trial session
    const restartTrialSession = async () => {
        stopScanner();
        try {
            setIsLoading(true);
            setErrorMsg(null);
            await initializeScanbot("", true);
            setTimeout(() => startScanner(), 300);
        } catch (e) {
            setErrorMsg(e.message || "Failed to restart session");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-medium">
                        Scanbot Web SDK (60s Session Trial)
                    </span>
                    <button
                        onClick={restartTrialSession}
                        className="text-[11px] px-2 py-0.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 transition-colors"
                        title="Restart a fresh 60-second trial session"
                    >
                        ↻ Fresh 60s
                    </button>
                </div>

                <div className="flex items-center gap-2">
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

                    {isScanning && hasTorch && (
                        <button
                            onClick={toggleTorch}
                            className={`p-1.5 rounded-lg border text-xs transition-colors ${
                                torchOn
                                    ? "bg-amber-500/20 border-amber-500 text-amber-300"
                                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                            }`}
                            title="Toggle Torch"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            {/* Error Banner */}
            {errorMsg && (
                <div className="px-4 py-3 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center justify-between">
                    <div>
                        <span>{errorMsg}</span>
                        <button
                            onClick={restartTrialSession}
                            className="ml-2 text-cyan-400 underline hover:text-cyan-300 font-semibold"
                        >
                            Restart 60s Session
                        </button>
                    </div>
                    <button onClick={() => setErrorMsg(null)} className="text-rose-400 hover:text-rose-200 ml-3">
                        &times;
                    </button>
                </div>
            )}

            {/* Viewport Card */}
            <div className="relative rounded-2xl bg-slate-900 border border-slate-800/80 overflow-hidden shadow-2xl">
                <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-black flex items-center justify-center overflow-hidden">
                    {/* Scanbot Video Feed Container */}
                    <div
                        ref={scannerContainerRef}
                        id="scanbot-scanner-container"
                        className="w-full h-full relative"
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
                                        {latestScan ? "Scan Next Barcode" : "Open Camera (Scanbot)"}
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
                            Scanbot SDK Scanning...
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

export default ScanbotScanner;
