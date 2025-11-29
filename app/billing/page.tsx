"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CreditCard, Zap, Rocket, Crown, Mail, Copy } from "lucide-react";

import { AppLayout } from "@/components/app-layout";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type { PlanInfo } from "@/lib/types";

const WALLET_ADDRESS = "0x1234567890abcdef1234567890abcdef12345678"; // Replace with actual wallet

interface PlanFeatures {
  [key: string]: {
    icon: typeof Zap;
    color: string;
    bgColor: string;
    features: string[];
  };
}

const planFeatures: PlanFeatures = {
  free: {
    icon: Zap,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    features: [
      "Unlimited static QR codes",
      "5 dynamic QR codes",
      "Basic analytics",
      "Standard support",
    ],
  },
  pro: {
    icon: Rocket,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    features: [
      "Unlimited static QR codes",
      "50 dynamic QR codes",
      "Advanced analytics",
      "Priority support",
      "Custom branding",
    ],
  },
  enterprise: {
    icon: Crown,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    features: [
      "Unlimited static QR codes",
      "Unlimited dynamic QR codes",
      "Advanced analytics",
      "24/7 priority support",
      "Custom branding",
      "API access",
      "White-label option",
    ],
  },
};

export default function BillingPage() {
  const router = useRouter();
  const [data, setData] = useState<PlanInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedWallet, setCopiedWallet] = useState(false);

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.replace("/auth/login");
      return;
    }

    loadPlanInfo();
  }, [router]);

  async function loadPlanInfo() {
    try {
      const planData = await api.getPlanInfo();
      setData(planData);
    } catch (err: unknown) {
      const message =
        typeof err === "object" && err !== null && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to load plan information";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  function handleCopyWallet() {
    navigator.clipboard.writeText(WALLET_ADDRESS);
    setCopiedWallet(true);
    setTimeout(() => setCopiedWallet(false), 2000);
  }

  const currentKey = data?.current_plan ?? "free";

  if (loading) {
    return (
      <AppLayout>
        <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-96 rounded-xl" />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Billing & Plans</h1>
          <p className="text-muted-foreground mt-1">
            Choose the plan that best fits your needs.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-destructive">
            {error}
          </div>
        )}

        {/* Payment Instructions */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>How to Upgrade</CardTitle>
                <CardDescription>Follow these steps to upgrade your plan</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                    1
                  </span>
                  Send USDT Payment
                </h4>
                <p className="text-sm text-muted-foreground pl-8">
                  Transfer the plan amount in USDT to our wallet address below.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                    2
                  </span>
                  Contact Support
                </h4>
                <p className="text-sm text-muted-foreground pl-8">
                  Email us with your transaction hash and desired plan.
                </p>
              </div>
            </div>

            <div className="bg-background rounded-lg p-4 space-y-3 border">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Wallet Address (USDT)</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyWallet}
                  className="h-8"
                >
                  <Copy className="h-4 w-4 mr-2" />
                  {copiedWallet ? "Copied!" : "Copy"}
                </Button>
              </div>
              <code className="block text-xs bg-muted p-3 rounded font-mono break-all">
                {WALLET_ADDRESS}
              </code>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a
                  href={`mailto:support@qrcms.com?subject=Plan Upgrade Request&body=Transaction Hash: %0D%0ADesired Plan: %0D%0A`}
                  className="text-sm text-primary hover:underline"
                >
                  support@qrcms.com
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Plans Grid */}
        <div className="grid gap-6 md:grid-cols-3">
          {data &&
            Object.entries(data.plans).map(([key, plan]) => {
              const isCurrent = key === currentKey;
              const planConfig = planFeatures[key] || planFeatures.free;
              const Icon = planConfig.icon;

              return (
                <Card
                  key={key}
                  className={`relative ${isCurrent
                      ? "border-primary/50 bg-primary/5"
                      : "hover:border-primary/30 transition-colors"
                    }`}
                >
                  {isCurrent && (
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary/50" />
                  )}
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className={`p-2 rounded-lg ${planConfig.bgColor}`}>
                        <Icon className={`h-6 w-6 ${planConfig.color}`} />
                      </div>
                      {isCurrent && (
                        <Badge className="bg-primary">Current Plan</Badge>
                      )}
                    </div>
                    <CardTitle className="text-2xl mt-4">{plan.name}</CardTitle>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold">
                        ${plan.price_usdt}
                      </span>
                      <span className="text-muted-foreground">/month</span>
                    </div>
                    <CardDescription>
                      {plan.max_active_dynamic === -1
                        ? "Unlimited"
                        : plan.max_active_dynamic}{" "}
                      dynamic codes
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {planConfig.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter>
                    {isCurrent ? (
                      <Button variant="outline" className="w-full" disabled>
                        Current Plan
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        asChild
                      >
                        <a
                          href={`mailto:support@qrcms.com?subject=Upgrade to ${plan.name}&body=I would like to upgrade to the ${plan.name} plan.%0D%0A%0D%0ATransaction Hash: `}
                        >
                          Upgrade to {plan.name}
                        </a>
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
        </div>

        {/* FAQ Section */}
        <Card className="border">
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium mb-1">How long does it take to upgrade?</h4>
              <p className="text-sm text-muted-foreground">
                Plan upgrades are typically processed within 24 hours after payment
                verification. You'll receive an email confirmation once activated.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-1">Can I downgrade my plan?</h4>
              <p className="text-sm text-muted-foreground">
                Yes, you can downgrade at any time. Contact support to process your
                downgrade request. Changes take effect at the start of your next billing
                cycle.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-1">What happens to my QR codes if I downgrade?</h4>
              <p className="text-sm text-muted-foreground">
                Your QR codes will remain active, but you may need to deactivate some
                dynamic codes if you exceed the new plan limit.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
