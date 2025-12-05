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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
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
    AreaChart,
    Area,
} from "recharts";
import { Download, ArrowLeft, Calendar, TrendingUp, Globe, Smartphone } from "lucide-react";
import { api } from "@/lib/api";
import type { QrCode, AnalyticsOverview } from "@/lib/types";
import { format, subDays, startOfMonth, endOfMonth } from "date-fns";

// Premium color palette for charts
const CHART_COLORS = {
    primary: "oklch(0.55 0.15 192)",
    secondary: "#8b5cf6",
    success: "#10b981",
    warning: "#f59e0b",
    danger: "#ef4444",
    info: "#3b82f6",
};

const DEVICE_COLORS = ["#0ea5e9", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444"];
const COUNTRY_COLORS = ["#0ea5e9", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444"];

type TimePeriod = "7days" | "30days" | "alltime";

export default function AnalyticsPage() {
    const router = useRouter();
    const params = useParams();
    const id = params?.id ? Number(params.id) : null;

    const [qrCode, setQrCode] = useState<QrCode | null>(null);
    const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [exporting, setExporting] = useState(false);
    const [timePeriod, setTimePeriod] = useState<TimePeriod>("7days");

    const getDateRange = (period: TimePeriod): { from: string; to: string } => {
        const today = new Date();

        switch (period) {
            case "7days":
                return {
                    from: format(subDays(today, 7), "yyyy-MM-dd"),
                    to: format(today, "yyyy-MM-dd"),
                };
            case "30days":
                return {
                    from: format(subDays(today, 30), "yyyy-MM-dd"),
                    to: format(today, "yyyy-MM-dd"),
                };
            case "alltime":
                return {
                    from: format(new Date(2020, 0, 1), "yyyy-MM-dd"), // Arbitrary old date
                    to: format(today, "yyyy-MM-dd"),
                };
            default:
                return {
                    from: format(subDays(today, 7), "yyyy-MM-dd"),
                    to: format(today, "yyyy-MM-dd"),
                };
        }
    };

    const loadAnalytics = async (period: TimePeriod) => {
        if (!id) return;

        try {
            setLoading(true);
            const dateRange = getDateRange(period);
            const analyticsData = await api.getAnalytics(id, dateRange);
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

        async function loadData() {
            try {
                const qrData = await api.getQrCode(id!);
                setQrCode(qrData);
                await loadAnalytics(timePeriod);
            } catch (err: unknown) {
                const message =
                    typeof err === "object" && err !== null && "message" in err
                        ? String((err as { message: unknown }).message)
                        : "Failed to load data";
                setError(message);
                setLoading(false);
            }
        }

        loadData();
    }, [router, id]);

    const handleTimePeriodChange = async (value: TimePeriod) => {
        setTimePeriod(value);
        await loadAnalytics(value);
    };

    async function handleExport() {
        if (!id) return;
        setExporting(true);
        try {
            const dateRange = getDateRange(timePeriod);
            const blob = await api.exportAnalyticsCsv(id, dateRange);
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `qr-analytics-${qrCode?.name || id}-${timePeriod}-${Date.now()}.csv`;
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

    const periodScans = analytics?.time_series.reduce((sum, item) => sum + item.scans, 0) || 0;
    const periodLabel = timePeriod === "7days" ? "Last 7 Days" : timePeriod === "30days" ? "Last 30 Days" : "All Time";

    if (loading && !qrCode) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <Navbar />
                <main className="mx-auto max-w-7xl px-4 py-8">
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center space-y-3">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                            <p className="text-sm text-muted-foreground">Loading analytics...</p>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    if (error && !qrCode) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <Navbar />
                <main className="mx-auto max-w-7xl px-4 py-8">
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
            <main className="mx-auto max-w-7xl px-4 py-8 space-y-8">
                {/* Header */}
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/qr" className="gap-2">
                                <ArrowLeft className="h-4 w-4" />
                                Back to QR Codes
                            </Link>
                        </Button>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{qrCode?.name}</h1>
                            <div className="flex items-center gap-2 mt-2">
                                <Badge
                                    variant={qrCode?.type === "dynamic" ? "default" : "secondary"}
                                >
                                    {qrCode?.type}
                                </Badge>
                                {qrCode?.short_code && (
                                    <code className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground font-mono">
                                        /qr/{qrCode.short_code}
                                    </code>
                                )}
                                <Badge variant={qrCode?.is_active ? "default" : "destructive"}>
                                    {qrCode?.is_active ? "Active" : "Inactive"}
                                </Badge>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Select value={timePeriod} onValueChange={handleTimePeriodChange}>
                                <SelectTrigger className="w-[180px]">
                                    <Calendar className="mr-2 h-4 w-4" />
                                    <SelectValue placeholder="Select period" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="7days">Last 7 Days</SelectItem>
                                    <SelectItem value="30days">Last 30 Days</SelectItem>
                                    <SelectItem value="alltime">All Time</SelectItem>
                                </SelectContent>
                            </Select>

                            <Button
                                onClick={handleExport}
                                disabled={exporting}
                                variant="outline"
                                className="gap-2"
                            >
                                <Download className="h-4 w-4" />
                                {exporting ? "Exporting..." : "Export CSV"}
                            </Button>
                        </div>
                    </div>
                </div>

                {error && (
                    <Card className="border-destructive bg-destructive/5">
                        <CardContent className="pt-6">
                            <p className="text-sm text-destructive font-medium">{error}</p>
                        </CardContent>
                    </Card>
                )}

                {/* Key Metrics */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-2 hover:border-primary/50 transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Total Scans
                            </CardTitle>
                            <TrendingUp className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{qrCode?.total_scans || 0}</div>
                            <p className="text-xs text-muted-foreground mt-1">All time</p>
                        </CardContent>
                    </Card>

                    <Card className="border-2 hover:border-primary/50 transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {periodLabel}
                            </CardTitle>
                            <Calendar className="h-4 w-4 text-purple-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{periodScans}</div>
                            <p className="text-xs text-muted-foreground mt-1">Scans in period</p>
                        </CardContent>
                    </Card>

                    <Card className="border-2 hover:border-primary/50 transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Top Country
                            </CardTitle>
                            <Globe className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {analytics?.top_countries[0]?.country || "N/A"}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {analytics?.top_countries[0]?.scans || 0} scans
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-2 hover:border-primary/50 transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Top Device
                            </CardTitle>
                            <Smartphone className="h-4 w-4 text-orange-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold capitalize">
                                {analytics?.device_breakdown[0]?.device_type || "N/A"}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {analytics?.device_breakdown[0]?.scans || 0} scans
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts Section */}
                {analytics && analytics.time_series.length > 0 && (
                    <Card className="border-2">
                        <CardHeader>
                            <CardTitle className="text-xl">Scans Over Time</CardTitle>
                            <CardDescription>
                                Daily scan activity for {periodLabel.toLowerCase()}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={350}>
                                <AreaChart data={analytics.time_series}>
                                    <defs>
                                        <linearGradient id="scanGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                    <XAxis
                                        dataKey="date"
                                        tickFormatter={(value) => format(new Date(value), "MMM d")}
                                        className="text-xs"
                                    />
                                    <YAxis className="text-xs" />
                                    <Tooltip
                                        labelFormatter={(value) =>
                                            format(new Date(value as string), "MMM d, yyyy")
                                        }
                                        contentStyle={{
                                            backgroundColor: "hsl(var(--background))",
                                            border: "1px solid hsl(var(--border))",
                                            borderRadius: "8px",
                                        }}
                                    />
                                    <Legend />
                                    <Area
                                        type="monotone"
                                        dataKey="scans"
                                        stroke="#0ea5e9"
                                        strokeWidth={3}
                                        fill="url(#scanGradient)"
                                        name="Scans"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Top Countries */}
                    {analytics && analytics.top_countries.length > 0 && (
                        <Card className="border-2">
                            <CardHeader>
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <Globe className="h-5 w-5 text-primary" />
                                    Top Countries
                                </CardTitle>
                                <CardDescription>Geographic distribution of scans</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={320}>
                                    <BarChart data={analytics.top_countries} layout="vertical">
                                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                        <XAxis type="number" className="text-xs" />
                                        <YAxis
                                            type="category"
                                            dataKey="country"
                                            width={100}
                                            className="text-xs"
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: "hsl(var(--background))",
                                                border: "1px solid hsl(var(--border))",
                                                borderRadius: "8px",
                                            }}
                                        />
                                        <Bar
                                            dataKey="scans"
                                            fill="#10b981"
                                            name="Scans"
                                            radius={[0, 8, 8, 0]}
                                        >
                                            {analytics.top_countries.map((entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={COUNTRY_COLORS[index % COUNTRY_COLORS.length]}
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}

                    {/* Device Breakdown */}
                    {analytics && analytics.device_breakdown.length > 0 && (
                        <Card className="border-2">
                            <CardHeader>
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <Smartphone className="h-5 w-5 text-primary" />
                                    Device Breakdown
                                </CardTitle>
                                <CardDescription>Scans by device type and OS</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={320}>
                                    <PieChart>
                                        <Pie
                                            data={analytics.device_breakdown as unknown as { [key: string]: string | number }[]}
                                            dataKey="scans"
                                            nameKey="device_type"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={110}
                                            label={({ device_type, percent }) =>
                                                `${device_type}: ${(percent * 100).toFixed(0)}%`
                                            }
                                            labelLine={true}
                                        >
                                            {analytics.device_breakdown.map((entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={DEVICE_COLORS[index % DEVICE_COLORS.length]}
                                                />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: "hsl(var(--background))",
                                                border: "1px solid hsl(var(--border))",
                                                borderRadius: "8px",
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Empty State */}
                {analytics &&
                    analytics.time_series.length === 0 &&
                    analytics.top_countries.length === 0 &&
                    analytics.device_breakdown.length === 0 && (
                        <Card className="border-2 border-dashed">
                            <CardContent className="pt-12 pb-12 text-center">
                                <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                    <TrendingUp className="h-8 w-8 text-muted-foreground" />
                                </div>
                                <h3 className="text-lg font-semibold mb-2">No analytics data yet</h3>
                                <p className="text-muted-foreground mb-1">
                                    No scans recorded for the selected time period.
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Analytics will appear here once your QR code is scanned.
                                </p>
                            </CardContent>
                        </Card>
                    )}
            </main>
        </div>
    );
}
