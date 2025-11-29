"use client";

import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { format } from "date-fns";
import {
    MoreVertical,
    Edit,
    Trash2,
    BarChart3,
    Copy,
    Power,
    PowerOff,
    ExternalLink,
    Calendar,
    Scan,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

import type { QrCode } from "@/lib/types";

interface QrCodeCardProps {
    qrCode: QrCode;
    onToggleActive: (qrCode: QrCode) => void;
    onDelete: (id: number) => void;
    onCopyUrl: (qrCode: QrCode) => void;
    copiedId: number | null;
}

export function QrCodeCard({
    qrCode,
    onToggleActive,
    onDelete,
    onCopyUrl,
    copiedId,
}: QrCodeCardProps) {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
    const shortUrl = qrCode.short_code
        ? `${API_BASE}/qr/${qrCode.short_code}`
        : null;
    const displayUrl =
        qrCode.type === "dynamic" && shortUrl ? shortUrl : qrCode.target_url;

    return (
        <Card className="group relative overflow-hidden transition-all duration-300 hover:-translate-y-1 border hover:border-primary/70">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/40 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity" />

            <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between space-y-0">
                <div className="flex items-center gap-2">
                    <Badge
                        variant={qrCode.type === "dynamic" ? "default" : "secondary"}
                        className="capitalize"
                    >
                        {qrCode.type}
                    </Badge>
                    {!qrCode.is_active && (
                        <Badge variant="destructive">
                            Inactive
                        </Badge>
                    )}
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 -mr-2 text-muted-foreground hover:text-foreground"
                        >
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem asChild>
                            <Link href={`/qr/${qrCode.id}/edit`} className="cursor-pointer">
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Design
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onCopyUrl(qrCode)}
                            className="cursor-pointer"
                        >
                            <Copy className="mr-2 h-4 w-4" />
                            {copiedId === qrCode.id ? "Copied!" : "Copy Link"}
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={displayUrl} target="_blank" className="cursor-pointer">
                                <ExternalLink className="mr-2 h-4 w-4" />
                                Test Link
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => onToggleActive(qrCode)}
                            className="cursor-pointer"
                        >
                            {qrCode.is_active ? (
                                <>
                                    <PowerOff className="mr-2 h-4 w-4 text-orange-500" />
                                    Deactivate
                                </>
                            ) : (
                                <>
                                    <Power className="mr-2 h-4 w-4 text-green-500" />
                                    Activate
                                </>
                            )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => onDelete(qrCode.id)}
                            className="text-destructive focus:text-destructive cursor-pointer"
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </CardHeader>

            <CardContent className="p-4 pt-2">
                <div className="flex gap-4">
                    <div className="flex-shrink-0 bg-white p-2 rounded-lg border group-hover:scale-105 transition-transform duration-300">
                        <QRCodeSVG
                            value={displayUrl}
                            size={80}
                            fgColor={qrCode.foreground_color || "#000000"}
                            bgColor={qrCode.background_color || "#ffffff"}
                            level="M"
                            imageSettings={
                                qrCode.logo_url
                                    ? {
                                        src: qrCode.logo_url,
                                        height: 16,
                                        width: 16,
                                        excavate: true,
                                    }
                                    : undefined
                            }
                        />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center gap-1">
                        <h3 className="font-semibold text-lg truncate leading-tight" title={qrCode.name}>
                            {qrCode.name}
                        </h3>
                        <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                            <ExternalLink className="h-3 w-3" />
                            {qrCode.target_url}
                        </p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1" title="Created at">
                                <Calendar className="h-3 w-3" />
                                {format(new Date(qrCode.created_at), "MMM d, yyyy")}
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>

            <CardFooter className="p-4 pt-0 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-sm font-medium">
                    <div className="p-1.5 rounded-full bg-primary/10 text-primary">
                        <Scan className="h-4 w-4" />
                    </div>
                    <span>{qrCode.total_scans}</span>
                    <span className="text-muted-foreground font-normal text-xs">scans</span>
                </div>

                <div className="flex gap-2">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                    onClick={() => onCopyUrl(qrCode)}
                                >
                                    <Copy className="h-4 w-4" />
                                    <span className="sr-only">Copy Link</span>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{copiedId === qrCode.id ? "Copied!" : "Copy Link"}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    <Button asChild size="sm" className="h-8 text-xs gap-1.5">
                        <Link href={`/qr/${qrCode.id}/analytics`}>
                            <BarChart3 className="h-3.5 w-3.5" />
                            Analytics
                        </Link>
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}
