"use client";

import { useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";

// Minimal typings to avoid any
type QRCodeStylingType = {
    append: (container: HTMLElement) => void;
    download?: (options?: { name?: string; extension?: 'png' | 'jpeg' | 'webp' | 'svg' }) => void;
};

type QRCodeStylingCtor = new (options: Partial<Record<string, unknown>>) => QRCodeStylingType;

type QRStylingOptions = {
    width: number;
    height: number;
    data: string;
    margin: number;
    qrOptions: {
        typeNumber: number;
        mode: "Byte" | string;
        errorCorrectionLevel: "L" | "M" | "Q" | "H" | string;
    };
    dotsOptions: {
        color: string;
        type: "square" | "dots" | "rounded" | "classy" | "extra-rounded";
    };
    backgroundOptions: {
        color: string;
    };
    cornersSquareOptions: {
        color: string;
        type: "square" | "dot" | "extra-rounded";
    };
    cornersDotOptions: {
        color: string;
        type: "square" | "dot";
    };
    image?: string;
    imageOptions?: {
        hideBackgroundDots: boolean;
        imageSize: number;
        margin: number;
        crossOrigin?: string;
    };
};

interface QrCodePreviewEnhancedProps {
    value: string;
    size?: number;
    fgColor?: string;
    bgColor?: string;
    logoUrl?: string;
    label?: string;
    dotStyle?: "square" | "dots" | "rounded" | "classy" | "extra-rounded";
    cornerStyle?: "square" | "dot" | "extra-rounded";
    cornerDotStyle?: "square" | "dot";
    frameStyle?: "none" | "banner" | "box" | "balloon" | "circular";
    frameText?: string;
    includeDownload?: boolean;
}

export function QrCodePreviewEnhanced({
    value,
    size = 256,
    fgColor = "#000000",
    bgColor = "#ffffff",
    logoUrl,
    label,
    dotStyle = "square",
    cornerStyle = "square",
    cornerDotStyle = "square",
    frameStyle = "none",
    frameText = "Scan Me",
    includeDownload = false,
}: QrCodePreviewEnhancedProps) {
    const canvasRef = useRef<HTMLDivElement>(null);
    const qrRef = useRef<QRCodeStylingType | null>(null);

    useEffect(() => {
        const testValue = value || "https://example.com"; // Fallback to ensure QR code always renders
        if (!testValue || !canvasRef.current) return;

        const container = canvasRef.current;
        let qrCodeInstance: QRCodeStylingType | null = null;

        const preloadLogo = (url: string): Promise<boolean> => {
            return new Promise((resolve) => {
                const img = new Image();
                // Important for cross-origin images (frontend and backend are on different ports in dev)
                img.crossOrigin = 'anonymous';
                img.onload = () => resolve(true);
                img.onerror = () => resolve(false);
                img.src = url;
            });
        };

        (async () => {
            try {
                const QRCodeStylingModule = await import("qr-code-styling");
                const QRCodeStyling = QRCodeStylingModule.default as unknown as QRCodeStylingCtor;

                // Clear container before creating new QR code
                container.replaceChildren();
                container.innerHTML = "";

                // Map our style names to qr-code-styling options
                const dotsOptionsType = {
                    square: "square",
                    dots: "dots",
                    rounded: "rounded",
                    classy: "classy",
                    "extra-rounded": "extra-rounded",
                }[dotStyle] as "square" | "dots" | "rounded" | "classy" | "extra-rounded";

                const cornersSquareOptionsType = {
                    square: "square",
                    dot: "dot",
                    "extra-rounded": "extra-rounded",
                }[cornerStyle] as "square" | "dot" | "extra-rounded";

                const cornersDotOptionsType = {
                    square: "square",
                    dot: "dot",
                }[cornerDotStyle] as "square" | "dot";

                const qrCodeOptions: QRStylingOptions = {
                    width: size,
                    height: size,
                    data: testValue,
                    margin: 10,
                    qrOptions: {
                        typeNumber: 0,
                        mode: "Byte",
                        errorCorrectionLevel: "H",
                    },
                    dotsOptions: {
                        color: fgColor,
                        type: dotsOptionsType,
                    },
                    backgroundOptions: {
                        color: bgColor,
                    },
                    cornersSquareOptions: {
                        color: fgColor,
                        type: cornersSquareOptionsType,
                    },
                    cornersDotOptions: {
                        color: fgColor,
                        type: cornersDotOptionsType,
                    },
                };

                // Only attach logo if it preloads successfully
                if (logoUrl && (logoUrl.startsWith('http') || logoUrl.startsWith('data:image'))) {
                    const ok = await preloadLogo(logoUrl);
                    if (ok) {
                        qrCodeOptions.image = logoUrl;
                        qrCodeOptions.imageOptions = {
                            hideBackgroundDots: true,
                            imageSize: 0.4,
                            margin: 5,
                            crossOrigin: 'anonymous',
                        };
                    }
                }

                qrCodeInstance = new QRCodeStyling(qrCodeOptions as unknown as Partial<Record<string, unknown>>);
                qrCodeInstance.append(container);
                qrRef.current = qrCodeInstance;
            } catch (error) {
                console.error('Failed to render QR code:', error);
            }
        })();

        // Cleanup function
        return () => {
            if (container && qrCodeInstance) {
                container.replaceChildren();
                container.innerHTML = "";
            }
        };
    }, [value, size, fgColor, bgColor, logoUrl, dotStyle, cornerStyle, cornerDotStyle]);

    // Only show "Enter a URL to preview" if we have no value and no fallback
    if (!value && !logoUrl) {
        return (
            <Card className="w-fit">
                <CardContent className="flex items-center justify-center p-8">
                    <div
                        className="flex items-center justify-center bg-muted text-muted-foreground rounded-lg"
                        style={{ width: size, height: size }}
                    >
                        <p className="text-sm">Enter a URL to preview</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    const frameHeight = frameStyle !== "none" ? 40 : 0;

    return (
        <Card className="w-fit">
            <CardContent className="flex flex-col items-center gap-4 p-6">
                {label && <p className="text-sm font-medium">{label}</p>}
                <div className="relative flex flex-col items-center">
                    <div ref={canvasRef} className="rounded-lg" />
                    {frameStyle !== "none" && (
                        <div
                            className={`mt-2 flex items-center justify-center text-sm font-semibold px-6 ${frameStyle === "banner"
                                ? "bg-primary text-primary-foreground w-full"
                                : frameStyle === "box"
                                    ? "border-2 border-primary bg-background text-foreground w-full"
                                    : frameStyle === "balloon"
                                        ? "bg-primary text-primary-foreground rounded-full px-8"
                                        : "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-full px-8"
                                }`}
                            style={{ height: frameHeight, minWidth: frameStyle === "banner" || frameStyle === "box" ? size : "auto" }}
                        >
                            {frameText}
                        </div>
                    )}
                </div>
                {includeDownload && (
                    <div className="mt-2 flex items-center gap-2">
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-md border px-3 py-1 text-sm"
                            onClick={() => qrRef.current?.download?.({ name: `qr-${Date.now()}`, extension: 'png' })}
                        >
                            PNG
                        </button>
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-md border px-3 py-1 text-sm"
                            onClick={() => qrRef.current?.download?.({ name: `qr-${Date.now()}`, extension: 'jpeg' })}
                        >
                            JPEG
                        </button>
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-md border px-3 py-1 text-sm"
                            onClick={() => qrRef.current?.download?.({ name: `qr-${Date.now()}`, extension: 'svg' })}
                        >
                            SVG
                        </button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
