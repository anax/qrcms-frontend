"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
    LayoutDashboard,
    QrCode,
    BarChart3,
    CreditCard,
    Settings,
    LogOut,
    Menu,
    User as UserIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { api, clearAuthToken } from "@/lib/api";
import { ThemeToggle } from "@/components/theme-toggle";

type SidebarProps = React.HTMLAttributes<HTMLDivElement>;

export function Sidebar({ className }: SidebarProps) {
    const pathname = usePathname();
    const router = useRouter();
    const [user, setUser] = useState<{ name: string; email: string } | null>(null);

    useEffect(() => {
        // Only fetch if we have a token, otherwise we might get 401
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (token) {
            api.getMe().then(setUser).catch(() => { });
        }
    }, []);

    const handleLogout = async () => {
        try {
            await api.logout();
        } catch (e) {
            console.error(e);
        } finally {
            clearAuthToken();
            router.push("/auth/login");
        }
    };

    const routes = [
        {
            label: "Dashboard",
            icon: LayoutDashboard,
            href: "/dashboard",
            active: pathname === "/dashboard",
        },
        {
            label: "QR Codes",
            icon: QrCode,
            href: "/qr",
            active: pathname.startsWith("/qr"),
        },
        {
            label: "Reports",
            icon: BarChart3,
            href: "/reports",
            active: pathname.startsWith("/reports"),
        },
        {
            label: "Billing",
            icon: CreditCard,
            href: "/billing",
            active: pathname === "/billing",
        },
        {
            label: "Settings",
            icon: Settings,
            href: "/settings",
            active: pathname === "/settings",
        },
    ];

    return (
        <div className={cn("flex flex-col h-full border-r bg-card text-card-foreground", className)}>
            <div className="p-6">
                <div className="flex items-center gap-2 font-bold text-xl">
                    <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                        <QrCode className="h-5 w-5 text-primary-foreground" />
                    </div>
                    QRCMS
                </div>
            </div>

            <div className="flex-1 px-4 space-y-2 overflow-y-auto">
                {routes.map((route) => (
                    <Button
                        key={route.href}
                        variant={route.active ? "secondary" : "ghost"}
                        className={cn(
                            "w-full justify-start",
                            route.active && "bg-secondary/50 font-medium"
                        )}
                        asChild
                    >
                        <Link href={route.href}>
                            <route.icon className="mr-3 h-5 w-5" />
                            {route.label}
                        </Link>
                    </Button>
                ))}
            </div>

            <div className="p-4 mt-auto border-t bg-muted/10">
                <div className="flex items-center gap-3 mb-4 px-2">
                    <Avatar className="h-9 w-9 border">
                        <AvatarImage src={`https://avatar.vercel.sh/${user?.email ?? 'user'}`} />
                        <AvatarFallback>
                            <UserIcon className="h-4 w-4" />
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0 overflow-hidden">
                        <p className="text-sm font-medium truncate">{user?.name || "User"}</p>
                        <p className="text-xs text-muted-foreground truncate">{user?.email || "Loading..."}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <Button
                        variant="ghost"
                        className="flex-1 justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={handleLogout}
                    >
                        <LogOut className="mr-3 h-5 w-5" />
                        Logout
                    </Button>
                </div>
            </div>
        </div>
    );
}

export function MobileNav() {
    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="h-6 w-6" />
                    <span className="sr-only">Toggle menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <Sidebar className="border-none" />
            </SheetContent>
        </Sheet>
    );
}
