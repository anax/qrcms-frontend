"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { QrCodePreviewEnhanced } from "@/components/qr-code-preview-enhanced";
import { api } from "@/lib/api";
import type { QrCode, QrCodeUpdateInput } from "@/lib/types";

export default function EditQrPage() {
    const router = useRouter();
    const params = useParams();
    const id = params?.id ? Number(params.id) : null;

    const [qrCode, setQrCode] = useState<QrCode | null>(null);
    const [name, setName] = useState("");
    const [targetUrl, setTargetUrl] = useState("");
    const [foreground, setForeground] = useState("#000000");
    const [background, setBackground] = useState("#ffffff");
    const [logoUrl, setLogoUrl] = useState("");
    const [logoPreviewUrl, setLogoPreviewUrl] = useState("");
    const logoServerUrlRef = useRef<string | null>(null);
    // design fields (read-only for now)
    const [qrDotStyle, setQrDotStyle] = useState<"square" | "dots" | "rounded" | "classy" | "extra-rounded">("square");
    const [qrCornerStyle, setQrCornerStyle] = useState<"square" | "dot" | "extra-rounded">("square");
    const [qrCornerDotStyle, setQrCornerDotStyle] = useState<"square" | "dot">("square");
    const [qrFrameStyle, setQrFrameStyle] = useState<"none" | "banner" | "box" | "balloon" | "circular">("none");
    const [qrFrameText, setQrFrameText] = useState("Scan Me");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // type guards for design fields
    const asDotStyle = (v: unknown): "square" | "dots" | "rounded" | "classy" | "extra-rounded" => {
        const allowed = ["square", "dots", "rounded", "classy", "extra-rounded"] as const;
        return (typeof v === "string" && (allowed as readonly string[]).includes(v)) ? (v as any) : "square";
    };
    const asCornerSquare = (v: unknown): "square" | "dot" | "extra-rounded" => {
        const allowed = ["square", "dot", "extra-rounded"] as const;
        return (typeof v === "string" && (allowed as readonly string[]).includes(v)) ? (v as any) : "square";
    };
    const asCornerDot = (v: unknown): "square" | "dot" => {
        const allowed = ["square", "dot"] as const;
        return (typeof v === "string" && (allowed as readonly string[]).includes(v)) ? (v as any) : "square";
    };
    const asFrameStyle = (v: unknown): "none" | "banner" | "box" | "balloon" | "circular" => {
        const allowed = ["none", "banner", "box", "balloon", "circular"] as const;
        return (typeof v === "string" && (allowed as readonly string[]).includes(v)) ? (v as any) : "none";
    };

    useEffect(() => {
        const token =
            typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (!token) {
            router.replace("/auth/login");
            return;
        }

        if (!id) {
            setError("Invalid QR code ID");
            setLoading(false);
            return;
        }

        async function loadQrCode() {
            try {
                const data = await api.getQrCode(id!);
                setQrCode(data);
                setName(data.name);
                setTargetUrl(data.target_url);
                setForeground(data.foreground_color || "#000000");
                setBackground(data.background_color || "#ffffff");
                setLogoUrl(data.logo_url || "");
                logoServerUrlRef.current = data.logo_url || null;
                // Prefer CORS-safe endpoint when logo is from public storage
                if (data.logo_url) {
                    const m = data.logo_url.match(/\/storage\/logos\/([^/?#]+)/);
                    if (m && m[1]) {
                        setLogoPreviewUrl(`${API_BASE}/api/upload/logo/${m[1]}`);
                    } else {
                        // attempt to build data URL for cross-origin logos
                        try {
                            const res = await fetch(data.logo_url, { mode: 'cors' });
                            const blob = await res.blob();
                            const reader = new FileReader();
                            reader.onload = () => setLogoPreviewUrl(String(reader.result));
                            reader.readAsDataURL(blob);
                        } catch {
                            setLogoPreviewUrl(data.logo_url);
                        }
                    }
                } else {
                    setLogoPreviewUrl("");
                }
                // hydrate design
                setQrDotStyle(asDotStyle((data as any).dot_style));
                setQrCornerStyle(asCornerSquare((data as any).corner_square_style));
                setQrCornerDotStyle(asCornerDot((data as any).corner_dot_style));
                setQrFrameStyle(asFrameStyle((data as any).frame_style));
                setQrFrameText((typeof (data as any).frame_text === 'string' && (data as any).frame_text) ? (data as any).frame_text : "Scan Me");
            } catch (err: unknown) {
                const message =
                    typeof err === "object" && err !== null && "message" in err
                        ? String((err as { message: unknown }).message)
                        : "Failed to load QR code";
                setError(message);
            } finally {
                setLoading(false);
            }
        }

        loadQrCode();
    }, [router, id]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!id || !qrCode) return;

        setSaving(true);
        setError(null);

        try {
            const updateData: QrCodeUpdateInput = {
                name,
                foreground_color: foreground,
                background_color: background,
                logo_url: logoUrl || undefined,
                // persist design fields
                dot_style: qrDotStyle,
                corner_square_style: qrCornerStyle,
                corner_dot_style: qrCornerDotStyle,
                frame_style: qrFrameStyle,
                frame_text: qrFrameText,
            };

            // Only include target_url for dynamic QR codes
            if (qrCode.type === "dynamic") {
                updateData.target_url = targetUrl;
            }

            await api.updateQrCode(id, updateData);
            router.push("/qr");
        } catch (err: unknown) {
            const message =
                typeof err === "object" && err !== null && "message" in err
                    ? String((err as { message: unknown }).message)
                    : "Failed to update QR code";
            setError(message);
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <Navbar />
                <main className="mx-auto max-w-3xl px-4 py-8">
                    <p className="text-sm text-muted-foreground">Loading...</p>
                </main>
            </div>
        );
    }

    if (error && !qrCode) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <Navbar />
                <main className="mx-auto max-w-3xl px-4 py-8">
                    <Card>
                        <CardContent className="pt-6">
                            <p className="text-sm text-destructive">{error}</p>
                            <Button asChild className="mt-4">
                                <Link href="/qr">Back to QR Codes</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </main>
            </div>
        );
    }

    const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
    const previewUrl =
        qrCode?.type === "dynamic" && qrCode.short_code
            ? `${API_BASE}/qr/${qrCode.short_code}`
            : targetUrl;

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />
            <main className="mx-auto max-w-6xl px-4 py-8">
                <div className="grid gap-8 lg:grid-cols-2">
                    <div>
                        <Card>
                            <CardHeader>
                                <CardTitle>Edit QR Code</CardTitle>
                                <CardDescription>
                                    Update your QR code settings and branding.
                                    {qrCode?.type === "static" && (
                                        <span className="block mt-2 text-yellow-600 dark:text-yellow-500">
                                            Note: Target URL cannot be changed for static QR codes.
                                        </span>
                                    )}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="target">Target URL</Label>
                                        <Input
                                            id="target"
                                            type="url"
                                            value={targetUrl}
                                            onChange={(e) => setTargetUrl(e.target.value)}
                                            placeholder="https://example.com"
                                            required
                                            disabled={qrCode?.type === "static"}
                                            title={
                                                qrCode?.type === "static"
                                                    ? "Cannot change target URL for static QR codes"
                                                    : undefined
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="foreground">Foreground color</Label>
                                            <Input
                                                id="foreground"
                                                type="color"
                                                value={foreground}
                                                onChange={(e) => setForeground(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="background">Background color</Label>
                                            <Input
                                                id="background"
                                                type="color"
                                                value={background}
                                                onChange={(e) => setBackground(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="logo">Logo URL (optional)</Label>
                                        <Input
                                            id="logo"
                                            type="url"
                                            value={logoUrl}
                                            onChange={(e) => {
                                                const v = e.target.value;
                                                setLogoUrl(v);
                                                logoServerUrlRef.current = v || null;
                                                setLogoPreviewUrl(v);
                                            }}
                                            placeholder="https://.../logo.png"
                                        />
                                    </div>
                                    {error && (
                                        <p className="text-sm text-destructive" role="alert">
                                            {error}
                                        </p>
                                    )}
                                    <div className="flex items-center justify-between gap-2">
                                        <Button type="submit" disabled={saving}>
                                            {saving ? "Saving..." : "Save changes"}
                                        </Button>
                                        <Button variant="outline" asChild>
                                            <Link href="/qr">Cancel</Link>
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="flex items-start justify-center">
                        <QrCodePreviewEnhanced
                            value={previewUrl}
                            fgColor={foreground}
                            bgColor={background}
                            logoUrl={logoPreviewUrl || undefined}
                            label="Live Preview"
                            dotStyle={qrDotStyle}
                            cornerStyle={qrCornerStyle}
                            cornerDotStyle={qrCornerDotStyle}
                            frameStyle={qrFrameStyle}
                            frameText={qrFrameText}
                            includeDownload
                        />
                    </div>
                </div>
            </main>
        </div>
    );
}
