"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CreditCard,
  Plus,
  QrCode as QrIcon,
  ScanLine,
  Zap,
} from "lucide-react";

import { AppLayout } from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type {
  DashboardSummary,
  PlanInfo,
  QrCode,
  User,
  PaginatedResponse,
} from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [plan, setPlan] = useState<PlanInfo | null>(null);
  const [recentQrCodes, setRecentQrCodes] = useState<PaginatedResponse<QrCode> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.replace("/auth/login");
      return;
    }

    async function load() {
      try {
        const [userRes, summaryRes, planRes, qrRes] = await Promise.all([
          api.getMe(),
          api.getDashboardSummary(),
          api.getPlanInfo(),
          api.getQrCodes({ page: 1 }),
        ]);

        setUser(userRes);
        setSummary(summaryRes);
        setPlan(planRes);
        setRecentQrCodes(qrRes);
      } catch (err: unknown) {
        const message =
          typeof err === "object" && err !== null && "message" in err
            ? String((err as { message: unknown }).message)
            : "Failed to load dashboard data";
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [router]);

  const currentPlanKey = plan?.current_plan ?? "free";
  const currentPlan = currentPlanKey ? plan?.plans[currentPlanKey] : undefined;

  // Stats configuration
  const stats = [
    {
      title: "Total Scans",
      value: summary?.total_scans_all_time ?? 0,
      description: "All time scans across all codes",
      icon: ScanLine,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Active Dynamic Codes",
      value: summary?.active_dynamic_codes ?? 0,
      description: "Currently active redirecting codes",
      icon: Zap,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
    {
      title: "Total QR Codes",
      value: recentQrCodes?.total ?? 0,
      description: "Total codes created",
      icon: QrIcon,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Current Plan",
      value: currentPlan?.name ?? "Free",
      description: `${currentPlan?.max_active_dynamic ?? 5} dynamic codes limit`,
      icon: CreditCard,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
  ];

  if (loading) {
    return (
      <AppLayout>
        <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back, {user?.name?.split(" ")[0] ?? "User"}!
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's what's happening with your QR codes today.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild>
              <Link href="/qr/new">
                <Plus className="mr-2 h-4 w-4" />
                Create QR Code
              </Link>
            </Button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-destructive">
            {error}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Card key={index} className="border hover:border-primary/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-8 md:grid-cols-7">
          {/* Recent Activity */}
          <Card className="md:col-span-4 lg:col-span-5 border">
            <CardHeader>
              <CardTitle>Recent QR Codes</CardTitle>
              <CardDescription>
                Your most recently created QR codes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!recentQrCodes?.data?.length ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">
                    No QR codes created yet.
                  </p>
                  <Button asChild variant="outline">
                    <Link href="/qr/new">Create your first QR Code</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentQrCodes.data.slice(0, 5).map((qr) => (
                    <div
                      key={qr.id}
                      className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                          <QrIcon className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium leading-none">{qr.name}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {qr.type === "dynamic" ? "Dynamic" : "Static"} ·{" "}
                            {format(new Date(qr.created_at), "MMM d, yyyy")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                          <p className="text-sm font-medium">{qr.total_scans}</p>
                          <p className="text-xs text-muted-foreground">scans</p>
                        </div>
                        <Button asChild size="icon" variant="ghost">
                          <Link href={`/qr/${qr.id}/analytics`}>
                            <BarChart3 className="h-4 w-4" />
                            <span className="sr-only">Analytics</span>
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button asChild variant="ghost" className="w-full">
                <Link href="/qr">
                  View all QR codes
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>

          {/* Quick Actions / Plan Info */}
          <div className="md:col-span-3 lg:col-span-2 space-y-8">
            <Card className="border">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common tasks</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                <Button asChild variant="outline" className="justify-start">
                  <Link href="/qr/new?type=static">
                    <QrIcon className="mr-2 h-4 w-4" />
                    New Static QR
                  </Link>
                </Button>
                <Button asChild variant="outline" className="justify-start">
                  <Link href="/qr/new?type=dynamic">
                    <Activity className="mr-2 h-4 w-4" />
                    New Dynamic QR
                  </Link>
                </Button>
                <Button asChild variant="outline" className="justify-start">
                  <Link href="/billing">
                    <CreditCard className="mr-2 h-4 w-4" />
                    Manage Subscription
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-primary text-primary-foreground border-primary">
              <CardHeader>
                <CardTitle>Upgrade to Pro</CardTitle>
                <CardDescription className="text-primary-foreground/80">
                  Unlock more dynamic codes and advanced analytics.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-2">$9.99<span className="text-sm font-normal opacity-80">/mo</span></div>
                <ul className="text-sm space-y-1 opacity-90">
                  <li>• Unlimited Static QRs</li>
                  <li>• 50 Dynamic QRs</li>
                  <li>• Advanced Analytics</li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button asChild variant="secondary" className="w-full">
                  <Link href="/billing">Upgrade Now</Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
