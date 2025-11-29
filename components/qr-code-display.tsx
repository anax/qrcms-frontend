"use client";

import { QRCodeSVG } from "qrcode.react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import type { QrCode } from "@/lib/types";

interface QrCodeDisplayProps {
    qrCode: QrCode;
    onCopyUrl?: () => void;
}

export function QrCodeDisplay({ qrCode, onCopyUrl }: QrCodeDisplayProps) {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

    const shortUrl = qrCode.short_code
        ? `${API_BASE}/qr/${qrCode.short_code}`
        : null;

    const displayUrl = qrCode.type === "dynamic" && shortUrl ? shortUrl : qrCode.target_url;

    const handleCopy = () => {
        if (shortUrl) {
            navigator.clipboard.writeText(shortUrl);
            onCopyUrl?.();
        }
    };

    return (
        <div className="flex items-center gap-4">
            <div className="flex-shrink-0">
                <QRCodeSVG
                    value={displayUrl}
                    size={64}
                    fgColor={qrCode.foreground_color || "#000000"}
                    bgColor={qrCode.background_color || "#ffffff"}
                    level="M"
                    imageSettings={
                        qrCode.logo_url
                            ? {
                                src: qrCode.logo_url,
                                height: 12,
                                width: 12,
                                excavate: true,
                            }
                            : undefined
                    }
                />
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h3 className="font-medium truncate">{qrCode.name}</h3>
                    <Badge variant={qrCode.type === "dynamic" ? "default" : "secondary"}>
                        {qrCode.type}
                    </Badge>
                    {!qrCode.is_active && (
                        <Badge variant="destructive">Inactive</Badge>
                    )}
                </div>
                <div className="flex items-center gap-2 mt-1">
                    {shortUrl ? (
                        <>
                            <code className="text-xs text-muted-foreground truncate">
                                /qr/{qrCode.short_code}
                            </code>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={handleCopy}
                                title="Copy short URL"
                            >
                                <Copy className="h-3 w-3" />
                            </Button>
                        </>
                    ) : (
                        <span className="text-xs text-muted-foreground">Static QR</span>
                    )}
                </div>
            </div>
            <div className="flex-shrink-0 text-right">
                <p className="text-sm font-medium">{qrCode.total_scans}</p>
                <p className="text-xs text-muted-foreground">scans</p>
            </div>
        </div>
    );
}
