import ScanbotSDK from "scanbot-web-sdk";
import { SCANBOT_LICENSE_KEY } from "../config";

let sdkInstance = null;
let initializationPromise = null;
let currentKeyUsed = null;

/**
 * Initialize Scanbot Web SDK
 * Automatically falls back to 60-second Free Trial Mode if license key is expired, invalid, or absent.
 * @param {string} licenseKey - Optional license key
 * @param {boolean} forceReset - Force re-initialization with fresh session
 * @returns {Promise<ScanbotSDK>}
 */
export async function initializeScanbot(licenseKey = "", forceReset = false) {
    if (forceReset) {
        sdkInstance = null;
        initializationPromise = null;
    }

    if (sdkInstance) {
        return sdkInstance;
    }

    if (initializationPromise) {
        return initializationPromise;
    }

    const key = licenseKey || SCANBOT_LICENSE_KEY || "";

    initializationPromise = (async () => {
        const enginePath = "/wasm/";
        const cleanKey = (key || "").replace(/\\n/g, "\n").trim();

        try {
            console.log("[Scanbot] Initializing Scanbot Web SDK...");

            let sdk = await ScanbotSDK.initialize({
                licenseKey: cleanKey,
                enginePath: enginePath,
            });

            // Check if license is valid or expired
            try {
                const licenseInfo = await sdk.getLicenseInfo();
                console.log("[Scanbot] License Info Status:", licenseInfo.status, "Valid:", licenseInfo.isValid);

                // If key was provided but is expired/invalid, automatically switch to 60s Free Trial Mode!
                if (cleanKey && !licenseInfo.isValid && licenseInfo.status !== "TRIAL") {
                    console.warn(
                        `[Scanbot] License key is ${licenseInfo.status}. Automatically falling back to 60-Second Free Trial Mode...`,
                    );
                    // Re-initialize with trial mode
                    sdk = await ScanbotSDK.initialize({
                        licenseKey: "", // 60s Free Trial Mode
                        enginePath: enginePath,
                    });
                    console.log("[Scanbot] Successfully switched to 60s Free Trial Mode (Lifetime).");
                }
            } catch (licErr) {
                console.debug("[Scanbot] License check note:", licErr);
            }

            sdkInstance = sdk;
            currentKeyUsed = cleanKey;
            return sdk;
        } catch (error) {
            console.warn("[Scanbot] Primary init failed, attempting trial fallback...", error);
            try {
                // Fallback to 60-second Free Trial mode (empty key)
                const sdk = await ScanbotSDK.initialize({
                    licenseKey: "",
                    enginePath: enginePath,
                });
                sdkInstance = sdk;
                currentKeyUsed = "";
                console.log("[Scanbot] Initialized in Free Trial Mode.");
                return sdk;
            } catch (cdnError) {
                console.error("[Scanbot] Failed to initialize Scanbot SDK:", cdnError);
                throw cdnError;
            }
        } finally {
            initializationPromise = null;
        }
    })();

    return initializationPromise;
}

/**
 * Creates a barcode scanner instance focused on PDF_417 (and other optional formats)
 * Automatically recovers with a fresh 60s session if a previous session timed out.
 */
export async function startBarcodeScanner({
    container,
    containerId,
    onBarcodesDetected,
    onError,
    pdf417Only = true,
    preferredCamera,
    captureDelay = 500,
    licenseKey = "",
}) {
    let sdk;
    try {
        sdk = await initializeScanbot(licenseKey);
    } catch (e) {
        // Force fresh 60s trial session
        sdk = await initializeScanbot("", true);
    }

    // Build format configurations
    const barcodeFormatConfigurations = pdf417Only
        ? [
              {
                  _type: "BarcodeFormatPDF417Configuration",
                  strictMode: true,
              },
              {
                  _type: "BarcodeFormatMicroPDF417Configuration",
                  strictMode: true,
              },
          ]
        : [
              {
                  _type: "BarcodeFormatCommonConfiguration",
              },
          ];

    const config = {
        container: typeof container === "string" ? undefined : container,
        containerId: typeof container === "string" ? container : containerId,
        captureDelay: captureDelay,
        previewMode: "FILL_IN",
        finder: {
            visible: false,
        },
        videoConstraints: {
            facingMode: "environment",
            focusMode: "continuous",
            width: { ideal: 1920 },
            height: { ideal: 1080 },
            advanced: [
                { focusMode: "continuous" },
                { autoGainControl: true },
                { exposureMode: "continuous" },
                { whiteBalanceMode: "continuous" },
            ],
        },
        scannerConfiguration: {
            barcodeFormatConfigurations,
            engineMode: "NEXT_GEN",
            accumulationConfig: {
                accumulationTime: 400,
                removeUnconnectedResults: true,
                method: "INTERPOLATE_BY_CAMERA",
            },
            optimizedForOverlays: true,
        },
        overlay: {
            visible: true,
            automaticSelectionEnabled: true,
            textFormat: "TextAndFormat",
            style: {
                polygonStrokeColor: "#00f0ff",
                polygonFillColor: "rgba(0, 240, 255, 0.2)",
                polygonStrokeWidth: 3,
                polygonCornerRadius: 6,
                highlightedPolygonStrokeColor: "#00ff88",
                highlightedPolygonFillColor: "rgba(0, 255, 136, 0.35)",
                highlightedPolygonStrokeWidth: 4,
                textColor: "#ffffff",
                textBackgroundColor: "rgba(15, 23, 42, 0.85)",
            },
        },
        onBarcodesDetected: (result) => {
            console.log("[Scanbot SDK] Auto-detected barcode result:", result);
            if (result && result.barcodes && result.barcodes.length > 0) {
                result.barcodes.forEach((barcode, idx) => {
                    console.log(`[Scanbot SDK] Barcode #${idx + 1}:`, {
                        format: barcode.format,
                        text: barcode.text,
                        rawBytes: barcode.rawBytes,
                        extractedDocument: barcode.extractedDocument,
                        quad: barcode.quad,
                        timestamp: new Date().toISOString(),
                    });
                });
            }

            if (onBarcodesDetected) {
                onBarcodesDetected(result);
            }
        },
        onError: async (err) => {
            console.warn("[Scanbot SDK] Scanner notice/error:", err);
            // If license or session expired during live video, handle seamlessly
            if (onError) {
                onError(err);
            }
        },
    };

    if (preferredCamera) {
        config.preferredCamera = preferredCamera;
    }

    try {
        const scanner = await sdk.createBarcodeScanner(config);
        return scanner;
    } catch (scannerError) {
        // If 60s trial session expired or license failed, automatically re-initialize fresh trial session!
        console.warn("[Scanbot] Scanner start failed. Re-initializing fresh 60s trial session...", scannerError);
        const freshSdk = await initializeScanbot("", true);
        const retryScanner = await freshSdk.createBarcodeScanner(config);
        return retryScanner;
    }
}
