"use client";

import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download } from "lucide-react";

interface QrCodePreviewProps {
    value: string;
    size?: number;
    fgColor?: string;
    bgColor?: string;
    logoUrl?: string;
    includeDownload?: boolean;
    label?: string;
}

export function QrCodePreview({
    value,
    size = 256,
    fgColor = "#000000",
    bgColor = "#ffffff",
    logoUrl,
    includeDownload = false,
    label,
}: QrCodePreviewProps) {
    const downloadQrCode = () => {
        const svg = document.getElementById("qr-code-svg");
        if (!svg) return;

        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const img = new Image();

        canvas.width = size;
        canvas.height = size;

        img.onload = () => {
            ctx?.drawImage(img, 0, 0);
            canvas.toBlob((blob) => {
                if (blob) {
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = `qr-code-${Date.now()}.png`;
                    link.click();
                    URL.revokeObjectURL(url);
                }
            });
        };

        img.src = "data:image/svg+xml;base64," + btoa(svgData);
    };

    if (!value) {
        return (
            <Card className="w-fit">
                <CardContent className="flex items-center justify-center p-8">
                    <div
                        className="flex items-center justify-center bg-muted text-muted-foreground"
                        style={{ width: size, height: size }}
                    >
                        <p className="text-sm">Enter a URL to preview</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-fit">
            <CardContent className="flex flex-col items-center gap-4 p-6">
                {label && <p className="text-sm font-medium">{label}</p>}
                <div className="relative">
                    <QRCodeSVG
                        id="qr-code-svg"
                        value={value}
                        size={size}
                        fgColor={fgColor}
                        bgColor={bgColor}
                        level="H"
                        includeMargin
                        imageSettings={
                            logoUrl
                                ? {
                                    src: logoUrl,
                                    height: size * 0.2,
                                    width: size * 0.2,
                                    excavate: true,
                                }
                                : undefined
                        }
                    />
                </div>
                {includeDownload && (
                    <Button
                        onClick={downloadQrCode}
                        variant="outline"
                        size="sm"
                        className="w-full"
                    >
                        <Download className="mr-2 h-4 w-4" />
                        Download QR Code
                    </Button>
                )}
            </CardContent>
        </Card>
    );
}
