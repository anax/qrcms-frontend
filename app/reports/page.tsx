"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import {
    Calendar,
    TrendingUp,
    QrCode as QrCodeIcon,
    Eye,
    Activity,
    BarChart3,
} from "lucide-react";
import { api } from "@/lib/api";
import type { QrCode } from "@/lib/types";
import { AppLayout } from "@/components/app-layout";

// Premium color palette
const CHART_COLORS = ["#0ea5e9", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899"];

type TimePeriod = "7days" | "30days" | "alltime";

interface AggregatedAnalytics {
    totalScans: number;
    periodScans: number;
    activeQrCodes: number;
    topPerformers: Array<{ id: number; name: string; scans: number }>;
}

export default function ReportsPage() {
    const router = useRouter();
    const [qrCodes, setQrCodes] = useState<QrCode[]>([]);
    const [selectedQrCode, setSelectedQrCode] = useState<string>("all");
    const [timePeriod, setTimePeriod] = useState<TimePeriod>("7days");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [aggregatedData, setAggregatedData] = useState<AggregatedAnalytics>({
        totalScans: 0,
        periodScans: 0,
        activeQrCodes: 0,
        topPerformers: [],
    });

    useEffect(() => {
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (!token) {
            router.replace("/auth/login");
            return;
        }

        loadData();
    }, [router]);

    const loadData = async () => {
        try {
            setLoading(true);
            const response = await api.getQrCodes();
            const codes = response.data;
            setQrCodes(codes);

            // Calculate aggregated metrics
            const totalScans = codes.reduce((sum, qr) => sum + (qr.total_scans || 0), 0);
            const activeQrCodes = codes.filter((qr) => qr.is_active).length;

            // Get top performers (top 5 by scans)
            const topPerformers = codes
                .filter((qr) => qr.type === "dynamic")
                .sort((a, b) => (b.total_scans || 0) - (a.total_scans || 0))
                .slice(0, 5)
                .map((qr) => ({
                    id: qr.id,
                    name: qr.name,
                    scans: qr.total_scans || 0,
                }));

            setAggregatedData({
                totalScans,
                periodScans: totalScans,
                activeQrCodes,
                topPerformers,
            });
        } catch (err: unknown) {
            const message =
                typeof err === "object" && err !== null && "message" in err
                    ? String((err as { message: unknown }).message)
                    : "Failed to load data";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    const filteredQrCodes =
        selectedQrCode === "all"
            ? qrCodes
            : qrCodes.filter((qr) => qr.id.toString() === selectedQrCode);

    // Prepare data for charts
    const qrCodesByType = [
        {
            name: "Static",
            value: qrCodes.filter((qr) => qr.type === "static").length,
        },
        {
            name: "Dynamic",
            value: qrCodes.filter((qr) => qr.type === "dynamic").length,
        },
    ];

    const qrCodesByStatus = [
        {
            name: "Active",
            value: qrCodes.filter((qr) => qr.is_active).length,
        },
        {
            name: "Inactive",
            value: qrCodes.filter((qr) => !qr.is_active).length,
        },
    ];

    if (loading) {
        return (
            <AppLayout>
                <div className="mx-auto max-w-7xl px-4 py-8">
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center space-y-3">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                            <p className="text-sm text-muted-foreground">Loading reports...</p>
                        </div>
                    </div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
                {/* Header */}
                <div className="space-y-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                <BarChart3 className="h-6 w-6 text-primary" />
                            </div>
                            Analytics Reports
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            Comprehensive analytics and insights for your QR codes
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <Select value={selectedQrCode} onValueChange={setSelectedQrCode}>
                            <SelectTrigger className="w-full sm:w-[250px]">
                                <QrCodeIcon className="mr-2 h-4 w-4" />
                                <SelectValue placeholder="Select QR Code" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All QR Codes</SelectItem>
                                {qrCodes.map((qr) => (
                                    <SelectItem key={qr.id} value={qr.id.toString()}>
                                        {qr.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={timePeriod} onValueChange={(val) => setTimePeriod(val as TimePeriod)}>
                            <SelectTrigger className="w-full sm:w-[180px]">
                                <Calendar className="mr-2 h-4 w-4" />
                                <SelectValue placeholder="Select period" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7days">Last 7 Days</SelectItem>
                                <SelectItem value="30days">Last 30 Days</SelectItem>
                                <SelectItem value="alltime">All Time</SelectItem>
                            </SelectContent>
                        </Select>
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
                                Total QR Codes
                            </CardTitle>
                            <QrCodeIcon className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{qrCodes.length}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {aggregatedData.activeQrCodes} active
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-2 hover:border-primary/50 transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Total Scans
                            </CardTitle>
                            <Eye className="h-4 w-4 text-purple-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">
                                {aggregatedData.totalScans.toLocaleString()}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">All time</p>
                        </CardContent>
                    </Card>

                    <Card className="border-2 hover:border-primary/50 transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Active Codes
                            </CardTitle>
                            <Activity className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{aggregatedData.activeQrCodes}</div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {((aggregatedData.activeQrCodes / qrCodes.length) * 100 || 0).toFixed(0)}% of
                                total
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-2 hover:border-primary/50 transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Avg Scans/Code
                            </CardTitle>
                            <TrendingUp className="h-4 w-4 text-orange-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">
                                {qrCodes.length > 0
                                    ? Math.round(aggregatedData.totalScans / qrCodes.length)
                                    : 0}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">Per QR code</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts Row */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* QR Codes by Type */}
                    <Card className="border-2">
                        <CardHeader>
                            <CardTitle className="text-xl">QR Codes by Type</CardTitle>
                            <CardDescription>Distribution of static vs dynamic codes</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={280}>
                                <PieChart>
                                    <Pie
                                        data={qrCodesByType}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        label={({ name, percent }) =>
                                            `${name}: ${((percent || 0) * 100).toFixed(0)}%`
                                        }
                                    >
                                        {qrCodesByType.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index]} />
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

                    {/* QR Codes by Status */}
                    <Card className="border-2">
                        <CardHeader>
                            <CardTitle className="text-xl">QR Codes by Status</CardTitle>
                            <CardDescription>Active vs inactive distribution</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={280}>
                                <PieChart>
                                    <Pie
                                        data={qrCodesByStatus}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        label={({ name, percent }) =>
                                            `${name}: ${((percent || 0) * 100).toFixed(0)}%`
                                        }
                                    >
                                        {qrCodesByStatus.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={index === 0 ? "#10b981" : "#ef4444"}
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
                </div>

                {/* Top Performers */}
                <Card className="border-2">
                    <CardHeader>
                        <CardTitle className="text-xl flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-primary" />
                            Top Performing QR Codes
                        </CardTitle>
                        <CardDescription>Your most scanned dynamic QR codes</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {aggregatedData.topPerformers.length > 0 ? (
                            <div className="space-y-4">
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={aggregatedData.topPerformers}>
                                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                        <XAxis
                                            dataKey="name"
                                            angle={-45}
                                            textAnchor="end"
                                            height={100}
                                            className="text-xs"
                                        />
                                        <YAxis className="text-xs" />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: "hsl(var(--background))",
                                                border: "1px solid hsl(var(--border))",
                                                borderRadius: "8px",
                                            }}
                                        />
                                        <Bar dataKey="scans" fill="#0ea5e9" radius={[8, 8, 0, 0]} name="Scans" />
                                    </BarChart>
                                </ResponsiveContainer>

                                <div className="space-y-2">
                                    {aggregatedData.topPerformers.map((qr, index) => (
                                        <Link
                                            key={qr.id}
                                            href={`/qr/${qr.id}/analytics`}
                                            className="flex items-center justify-between p-3 rounded-lg border hover:border-primary transition-colors group"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
                                                    {index + 1}
                                                </div>
                                                <div>
                                                    <p className="font-medium group-hover:text-primary transition-colors">
                                                        {qr.name}
                                                    </p>
                                                </div>
                                            </div>
                                            <Badge variant="secondary" className="gap-1">
                                                <Eye className="h-3 w-3" />
                                                {qr.scans.toLocaleString()}
                                            </Badge>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                                    <BarChart3 className="h-8 w-8 text-muted-foreground" />
                                </div>
                                <h3 className="text-lg font-semibold mb-2">No dynamic QR codes yet</h3>
                                <p className="text-muted-foreground mb-4">
                                    Create dynamic QR codes to track performance
                                </p>
                                <Button asChild>
                                    <Link href="/qr/new">Create QR Code</Link>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* QR Codes List */}
                {filteredQrCodes.length > 0 && (
                    <Card className="border-2">
                        <CardHeader>
                            <CardTitle className="text-xl">
                                {selectedQrCode === "all" ? "All QR Codes" : "Selected QR Code"}
                            </CardTitle>
                            <CardDescription>
                                {filteredQrCodes.length} code{filteredQrCodes.length !== 1 ? "s" : ""} found
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {filteredQrCodes.map((qr) => (
                                    <Link
                                        key={qr.id}
                                        href={qr.type === "dynamic" ? `/qr/${qr.id}/analytics` : `/qr`}
                                        className="flex items-center justify-between p-4 rounded-lg border hover:border-primary transition-colors group"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-muted">
                                                <QrCodeIcon className="h-6 w-6" />
                                            </div>
                                            <div>
                                                <p className="font-medium group-hover:text-primary transition-colors">
                                                    {qr.name}
                                                </p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Badge variant={qr.type === "dynamic" ? "default" : "secondary"} className="text-xs">
                                                        {qr.type}
                                                    </Badge>
                                                    <Badge variant={qr.is_active ? "default" : "destructive"} className="text-xs">
                                                        {qr.is_active ? "Active" : "Inactive"}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-bold">{qr.total_scans || 0}</p>
                                            <p className="text-xs text-muted-foreground">scans</p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
