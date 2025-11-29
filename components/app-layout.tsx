"use client";

import { Sidebar, MobileNav } from "@/components/sidebar";

interface AppLayoutProps {
    children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
    return (
        <div className="flex h-screen overflow-hidden">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
                <Sidebar />
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 md:pl-64 flex flex-col">
                {/* Mobile Header */}
                <header className="sticky top-0 z-10 flex items-center gap-4 border-b bg-background px-4 py-3 md:hidden">
                    <MobileNav />
                    <div className="flex items-center gap-2 font-bold text-lg">
                        QRCMS
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto bg-background">
                    {children}
                </main>
            </div>
        </div>
    );
}
