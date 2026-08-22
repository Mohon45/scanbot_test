import { BrowserMultiFormatReader, BarcodeFormat, DecodeHintType } from "@zxing/library";

/**
 * Open-source, 100% Free Lifetime Barcode Scanner using ZXing
 */
export class ZXingScannerController {
    constructor(pdf417Only = false) {
        const hints = new Map();
        const formats = pdf417Only
            ? [BarcodeFormat.PDF_417]
            : [
                  BarcodeFormat.PDF_417,
                  BarcodeFormat.QR_CODE,
                  BarcodeFormat.CODE_128,
                  BarcodeFormat.CODE_39,
                  BarcodeFormat.EAN_13,
                  BarcodeFormat.EAN_8,
                  BarcodeFormat.UPC_A,
                  BarcodeFormat.UPC_E,
                  BarcodeFormat.DATA_MATRIX,
                  BarcodeFormat.ITF,
                  BarcodeFormat.CODABAR,
              ];

        hints.set(DecodeHintType.POSSIBLE_FORMATS, formats);
        hints.set(DecodeHintType.TRY_HARDER, true);

        this.codeReader = new BrowserMultiFormatReader(hints, 200);
        this.controls = null;
        this.stream = null;
    }

    /**
     * List all available camera input devices
     */
    async listVideoInputDevices() {
        try {
            return await this.codeReader.listVideoInputDevices();
        } catch (e) {
            console.warn("[ZXing] Failed to list video devices:", e);
            return [];
        }
    }

    /**
     * Start continuous live barcode scanning
     */
    async startScanning(videoElement, onResult, onError, deviceId = null) {
        this.stop();

        const constraints = {
            video: {
                deviceId: deviceId ? { exact: deviceId } : undefined,
                facingMode: deviceId ? undefined : { ideal: "environment" },
                width: { ideal: 1920 },
                height: { ideal: 1080 },
            },
        };

        try {
            this.controls = await this.codeReader.decodeFromConstraints(
                constraints,
                videoElement,
                (result, error) => {
                    if (result) {
                        console.log("[ZXing Free Scanner] Result:", result);
                        const formatEnum = result.getBarcodeFormat();
                        const formatName = Object.keys(BarcodeFormat).find(
                            (key) => BarcodeFormat[key] === formatEnum,
                        ) || "PDF_417";

                        const payload = {
                            text: result.getText(),
                            format: formatName,
                            rawBytes: result.getRawBytes() || null,
                            timestamp: new Date().toLocaleTimeString(),
                        };

                        console.log("[ZXing Free Scanner] Detected:", payload);
                        if (onResult) onResult(payload);
                    }
                    if (error && error.name !== "NotFoundException") {
                        if (onError) onError(error);
                    }
                },
            );

            // Apply continuous focus if supported
            try {
                if (videoElement && videoElement.srcObject) {
                    this.stream = videoElement.srcObject;
                    const track = this.stream.getVideoTracks()[0];
                    if (track && track.applyConstraints) {
                        track.applyConstraints({
                            advanced: [{ focusMode: "continuous" }],
                        }).catch(() => {});
                    }
                }
            } catch (focusErr) {
                console.debug("Focus constraint note:", focusErr);
            }

            return this.controls;
        } catch (err) {
            console.error("[ZXing Free Scanner] Start error:", err);
            if (onError) onError(err);
            throw err;
        }
    }

    /**
     * Stop and cleanup camera video stream
     */
    stop() {
        if (this.controls) {
            try {
                this.controls.stop();
            } catch (e) {
                console.debug(e);
            }
            this.controls = null;
        }
        if (this.stream) {
            try {
                this.stream.getTracks().forEach((track) => track.stop());
            } catch (e) {
                console.debug(e);
            }
            this.stream = null;
        }
        try {
            this.codeReader.reset();
        } catch (e) {
            console.debug(e);
        }
    }
}
