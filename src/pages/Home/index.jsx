import React, { useState } from "react";
import ScanbotScanner from "../../components/ScanbotScanner";
import ZXingScanner from "../../components/ZXingScanner";

const Home = () => {
    // Engine selector: "scanbot" | "zxing"
    const [engine, setEngine] = useState("scanbot");

    // Scanned results history
    const [scannedResults, setScannedResults] = useState([]);
    const [latestScan, setLatestScan] = useState(null);
    const [copied, setCopied] = useState(false);

    // Callback when any scanner detects a barcode
    const handleBarcodeDetected = (payload) => {
        setLatestScan(payload);
        setScannedResults((prev) => [payload, ...prev.slice(0, 9)]);
    };

    // Copy decoded text to clipboard
    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-4xl space-y-6">
                {/* Minimal Header */}
                <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                            </svg>
                        </div>
                        <h1 className="text-lg font-semibold tracking-tight text-slate-100">
                            Barcode Scanner
                        </h1>
                    </div>

                    {/* Scanner Engine Switcher Tabs */}
                    <div className="p-1 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-1">
                        <button
                            onClick={() => setEngine("scanbot")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                engine === "scanbot"
                                    ? "bg-cyan-500 text-slate-950 shadow-sm"
                                    : "text-slate-400 hover:text-slate-200"
                            }`}
                        >
                            Scanbot SDK
                        </button>
                        <button
                            onClick={() => setEngine("zxing")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                                engine === "zxing"
                                    ? "bg-cyan-500 text-slate-950 shadow-sm"
                                    : "text-slate-400 hover:text-slate-200"
                            }`}
                        >
                            <span>ZXing Scanner</span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-normal ${
                                engine === "zxing" 
                                    ? "bg-slate-950/20 text-slate-900 font-semibold" 
                                    : "bg-emerald-500/20 text-emerald-400"
                            }`}>
                                Free Lifetime
                            </span>
                        </button>
                    </div>
                </header>

                {/* Main Scanning Engine Component */}
                <main>
                    {engine === "scanbot" ? (
                        <ScanbotScanner onDetected={handleBarcodeDetected} autoStopOnScan={true} />
                    ) : (
                        <ZXingScanner onDetected={handleBarcodeDetected} autoStopOnScan={true} />
                    )}
                </main>

                {/* Latest Scanned Result */}
                {latestScan && (
                    <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800/80 space-y-3 shadow-xl">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/60">
                                    {latestScan.format}
                                </span>
                                <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                                    {latestScan.engine}
                                </span>
                                <span className="text-xs text-slate-500 font-mono">{latestScan.timestamp}</span>
                            </div>
                            <button
                                onClick={() => copyToClipboard(latestScan.text)}
                                className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors font-medium"
                            >
                                {copied ? "Copied" : "Copy"}
                            </button>
                        </div>

                        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-slate-200 break-all whitespace-pre-wrap select-all">
                            {latestScan.text}
                        </div>
                    </div>
                )}

                {/* Recent Scan History */}
                {scannedResults.length > 1 && (
                    <div className="space-y-2">
                        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-1">
                            Recent Scans ({scannedResults.length})
                        </h2>
                        <div className="space-y-1.5">
                            {scannedResults.slice(1).map((item) => (
                                <div
                                    key={item.id}
                                    onClick={() => setLatestScan(item)}
                                    className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/60 hover:border-slate-700 cursor-pointer flex items-center justify-between gap-3 text-xs transition-colors"
                                >
                                    <div className="truncate flex-1 font-mono text-slate-300">
                                        <span className="text-[10px] text-cyan-400 mr-2">[{item.format}]</span>
                                        {item.text}
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        <span className="text-[10px] text-slate-500 font-mono">
                                            {item.engine}
                                        </span>
                                        <span className="text-[10px] text-slate-500 font-mono">{item.timestamp}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
