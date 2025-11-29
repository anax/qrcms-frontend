"use client";

import { useEffect, useState } from "react";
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import { Download, ArrowLeft } from "lucide-react";
import { api } from "@/lib/api";
import type { QrCode, AnalyticsOverview } from "@/lib/types";
import { format, subDays } from "date-fns";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

export default function AnalyticsPage() {
    const router = useRouter();
    const params = useParams();
    const id = params?.id ? Number(params.id) : null;

    const [qrCode, setQrCode] = useState<QrCode | null>(null);
    const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [exporting, setExporting] = useState(false);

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

        async function loadData() {
            try {
                const [qrData, analyticsData] = await Promise.all([
                    api.getQrCode(id!),
                    api.getAnalytics(id!, {
                        from: format(subDays(new Date(), 7), "yyyy-MM-dd"),
                        to: format(new Date(), "yyyy-MM-dd"),
                    }),
                ]);
                setQrCode(qrData);
                setAnalytics(analyticsData);
            } catch (err: unknown) {
                const message =
                    typeof err === "object" && err !== null && "message" in err
                        ? String((err as { message: unknown }).message)
                        : "Failed to load analytics";
                setError(message);
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, [router, id]);

    async function handleExport() {
        if (!id) return;
        setExporting(true);
        try {
            const blob = await api.exportAnalyticsCsv(id, {
                from: format(subDays(new Date(), 7), "yyyy-MM-dd"),
                to: format(new Date(), "yyyy-MM-dd"),
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `qr-analytics-${id}-${Date.now()}.csv`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (err: unknown) {
            const message =
                typeof err === "object" && err !== null && "message" in err
                    ? String((err as { message: unknown }).message)
                    : "Failed to export CSV";
            setError(message);
        } finally {
            setExporting(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <Navbar />
                <main className="mx-auto max-w-6xl px-4 py-8">
                    <p className="text-sm text-muted-foreground">Loading...</p>
                </main>
            </div>
        );
    }

    if (error && !qrCode) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <Navbar />
                <main className="mx-auto max-w-6xl px-4 py-8">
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

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />
            <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/qr">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-semibold">{qrCode?.name}</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <Badge
                                    variant={qrCode?.type === "dynamic" ? "default" : "secondary"}
                                >
                                    {qrCode?.type}
                                </Badge>
                                {qrCode?.short_code && (
                                    <code className="text-xs text-muted-foreground">
                                        /qr/{qrCode.short_code}
                                    </code>
                                )}
                            </div>
                        </div>
                    </div>
                    <Button onClick={handleExport} disabled={exporting} variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        {exporting ? "Exporting..." : "Export CSV"}
                    </Button>
                </div>

                {error && (
                    <Card className="border-destructive">
                        <CardContent className="pt-6">
                            <p className="text-sm text-destructive">{error}</p>
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm font-medium">Total Scans</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold">{qrCode?.total_scans || 0}</p>
                            <p className="text-xs text-muted-foreground mt-1">All time</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm font-medium">
                                Last 7 Days
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold">
                                {analytics?.time_series.reduce(
                                    (sum, item) => sum + item.scans,
                                    0
                                ) || 0}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">Recent scans</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm font-medium">Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Badge
                                variant={qrCode?.is_active ? "default" : "destructive"}
                                className="text-lg"
                            >
                                {qrCode?.is_active ? "Active" : "Inactive"}
                            </Badge>
                        </CardContent>
                    </Card>
                </div>

                {analytics && analytics.time_series.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Scans Over Time</CardTitle>
                            <CardDescription>Daily scan activity (last 7 days)</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={analytics.time_series}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis
                                        dataKey="date"
                                        tickFormatter={(value) => format(new Date(value), "MMM d")}
                                    />
                                    <YAxis />
                                    <Tooltip
                                        labelFormatter={(value) =>
                                            format(new Date(value as string), "MMM d, yyyy")
                                        }
                                    />
                                    <Legend />
                                    <Line
                                        type="monotone"
                                        dataKey="scans"
                                        stroke="#8884d8"
                                        strokeWidth={2}
                                        name="Scans"
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-6 md:grid-cols-2">
                    {analytics && analytics.top_countries.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Top Countries</CardTitle>
                                <CardDescription>Scans by country</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={analytics.top_countries}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="country" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="scans" fill="#82ca9d" name="Scans" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}

                    {analytics && analytics.device_breakdown.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Device Breakdown</CardTitle>
                                <CardDescription>Scans by device type</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={analytics.device_breakdown as unknown as { [key: string]: string | number }[]}
                                            dataKey="scans"
                                            nameKey="device_type"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={100}
                                            label
                                        >
                                            {analytics.device_breakdown.map((entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={COLORS[index % COLORS.length]}
                                                />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {analytics &&
                    analytics.time_series.length === 0 &&
                    analytics.top_countries.length === 0 &&
                    analytics.device_breakdown.length === 0 && (
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <p className="text-muted-foreground">
                                    No analytics data available for the selected period.
                                </p>
                                <p className="text-sm text-muted-foreground mt-2">
                                    Scans will appear here once your QR code is used.
                                </p>
                            </CardContent>
                        </Card>
                    )}
            </main>
        </div>
    );
}
