"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { QrCodePreview } from "@/components/qr-code-preview";
import { QrCodePreviewEnhanced } from "@/components/qr-code-preview-enhanced";
import { api } from "@/lib/api";
import {
  Link2,
  IdCard,
  FileText,
  Images,
  Share2,
  Video,
  Type as TypeIcon,
  Building2,
  Facebook,
  Wifi,
  AppWindow,
  UtensilsCrossed,
  ChevronRight,
  Frame as FrameIcon,
  ImageIcon,
  Upload,
} from "lucide-react";

const qrContentTypes = [
  { id: "website", label: "Website URL", description: "Link to a website of your choice", icon: Link2 },
  { id: "vcard", label: "vCard", description: "Share your electronic business card", icon: IdCard },
  { id: "pdf", label: "PDF", description: "Show a PDF", icon: FileText },
  { id: "images", label: "Images", description: "Display an image gallery", icon: Images },
  { id: "social", label: "Social Media", description: "Share your social media channels", icon: Share2 },
  { id: "video", label: "Video", description: "Share one or multiple videos", icon: Video },
  { id: "text", label: "Simple Text", description: "Display a body of text", icon: TypeIcon },
  { id: "business", label: "Business Page", description: "Share your business information", icon: Building2 },
  { id: "facebook", label: "Facebook", description: "Share your Facebook page", icon: Facebook },
  { id: "wifi", label: "Wi-Fi", description: "Connect to a wireless network", icon: Wifi },
  { id: "app", label: "App", description: "Link to the iOS App Store/Google Play", icon: AppWindow },
  { id: "menu", label: "Menu", description: "Create a digital restaurant menu", icon: UtensilsCrossed },
];

export default function NewQrPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [name, setName] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [type, setType] = useState<"static" | "dynamic">("static");
  const [foreground, setForeground] = useState("#000000");
  const [background, setBackground] = useState("#ffffff");
  const [logoUrl, setLogoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [contentType, setContentType] = useState<string>("website");
  const [previewMode, setPreviewMode] = useState<"preview" | "qr">("preview");

  const [vcardFullName, setVcardFullName] = useState("");
  const [vcardJobTitle, setVcardJobTitle] = useState("");
  const [vcardCompany, setVcardCompany] = useState("");
  const [vcardEmail, setVcardEmail] = useState("");
  const [vcardPhone, setVcardPhone] = useState("");
  const [vcardWebsite, setVcardWebsite] = useState("");
  const [vcardAddress, setVcardAddress] = useState("");

  // Simple text content
  const [textContent, setTextContent] = useState("");

  // WiFi credentials
  const [wifiSSID, setWifiSSID] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [wifiEncryption, setWifiEncryption] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [wifiHidden, setWifiHidden] = useState(false);

  // QR Design customization
  const [qrDotStyle, setQrDotStyle] = useState<"square" | "dots" | "rounded" | "classy" | "extra-rounded">("square");
  const [qrCornerStyle, setQrCornerStyle] = useState<"square" | "dot" | "extra-rounded">("square");
  const [qrCornerDotStyle, setQrCornerDotStyle] = useState<"square" | "dot">("square");
  const [qrFrameStyle, setQrFrameStyle] = useState<"none" | "banner" | "box" | "balloon" | "circular">("none");
  const [qrFrameText, setQrFrameText] = useState("Scan Me");
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  // Keep the server URL of uploaded logo (for persistence)
  const logoServerUrlRef = useRef<string | null>(null);

  // Handle logo file upload
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, or SVG)');
      return;
    }

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('Logo file size must be less than 2MB');
      return;
    }

    // For preview: convert to data URL immediately (avoids CORS issues in canvas)
    try {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        if (dataUrl) setLogoUrl(dataUrl);
      };
      reader.readAsDataURL(file);
    } catch { }

    // Upload to backend (persistence)
    try {
      setLoading(true);
      setError(null);
      const response = await api.uploadLogo(file);

      if (response.success && response.url) {
        // remember server URL for persistence (prefer CORS-safe endpoint)
        logoServerUrlRef.current = response.cors_url || response.url;
      } else {
        setError('Failed to upload logo');
        // keep client preview if available
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload logo';
      setError(message);
      // keep client preview if available
    } finally {
      setLoading(false);
    }
  };

  // Handle logo URL input change
  const handleLogoUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value.trim();
    if (url) setError(null);
    setLogoUrl(url);
  };

  function buildVcardPayload() {
    const lines: string[] = ["BEGIN:VCARD", "VERSION:3.0"];

    if (vcardFullName) {
      lines.push(`FN:${vcardFullName}`);
    }
    if (vcardCompany) {
      lines.push(`ORG:${vcardCompany}`);
    }
    if (vcardJobTitle) {
      lines.push(`TITLE:${vcardJobTitle}`);
    }
    if (vcardPhone) {
      lines.push(`TEL;TYPE=CELL,VOICE:${vcardPhone}`);
    }
    if (vcardEmail) {
      lines.push(`EMAIL;TYPE=INTERNET:${vcardEmail}`);
    }
    if (vcardWebsite) {
      lines.push(`URL:${vcardWebsite}`);
    }
    if (vcardAddress) {
      lines.push(`ADR;TYPE=WORK:;;;${vcardAddress};;;;`);
    }

    lines.push("END:VCARD");

    const result = lines.join("\n");

    // If no actual data was added, return a default vCard
    if (lines.length === 3) { // Only BEGIN, VERSION, END
      return "BEGIN:VCARD\nVERSION:3.0\nFN:Sample Contact\nTEL;TYPE=CELL,VOICE:+1234567890\nEND:VCARD";
    }

    return result;
  }

  function buildWifiPayload() {
    // WiFi QR code format: WIFI:T:<encryption>;S:<ssid>;P:<password>;H:<hidden>;;
    // T = Authentication type (WPA, WEP, or nopass for open networks)
    // S = SSID (network name)
    // P = Password (omit for open networks)
    // H = Hidden (true/false, optional)

    const encryption = wifiEncryption;
    const ssid = wifiSSID.replace(/:/g, "\\:").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\\/g, "\\\\");
    const password = wifiPassword.replace(/:/g, "\\:").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\\/g, "\\\\");
    const hidden = wifiHidden ? "true" : "";

    let payload = `WIFI:T:${encryption};S:${ssid};`;

    if (encryption !== "nopass" && password) {
      payload += `P:${password};`;
    }

    if (hidden) {
      payload += `H:${hidden};`;
    }

    payload += ";";

    return payload;
  }

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault(); // Use optional chaining for e
    setLoading(true);
    setError(null);

    if (contentType === "vcard" && !vcardFullName) {
      setError("Please enter at least a full name for the vCard.");
      setLoading(false);
      return;
    }

    if (contentType === "text" && !textContent) {
      setError("Please enter some text content for your QR code.");
      setLoading(false);
      setStep(2);
      return;
    }

    if (contentType === "wifi" && !wifiSSID) {
      setError("Please enter the WiFi network name (SSID).");
      setLoading(false);
      setStep(2);
      return;
    }

    if (contentType === "wifi" && wifiEncryption !== "nopass" && !wifiPassword) {
      setError("Please enter the WiFi password or select 'No Password' for open networks.");
      setLoading(false);
      setStep(2);
      return;
    }

    // For non-vcard, non-text, and non-wifi types, ensure a target URL exists
    if (contentType !== "vcard" && contentType !== "text" && contentType !== "wifi" && !targetUrl) {
      setError("Please add a target URL in Step 2 before creating your QR code.");
      setLoading(false);
      setStep(2);
      return;
    }

    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.replace("/auth/login");
      setLoading(false); // avoid leaving button disabled
      return;
    }

    // Determine payload based on content type
    let payload: string;
    if (contentType === "vcard") {
      payload = buildVcardPayload();
    } else if (contentType === "text") {
      payload = textContent;
    } else if (contentType === "wifi") {
      payload = buildWifiPayload();
    } else {
      payload = targetUrl;
    }

    const qrType: "static" | "dynamic" =
      (contentType === "vcard" || contentType === "text" || contentType === "wifi") ? "static" : type;

    try {
      await api.createQrCode({
        name,
        target_url: payload,
        type: qrType,
        foreground_color: foreground,
        background_color: background,
        // Only send a logo URL if it's an http(s) URL accepted by backend validator
        logo_url: (logoServerUrlRef.current && (logoServerUrlRef.current.startsWith("http://") || logoServerUrlRef.current.startsWith("https://")))
          ? logoServerUrlRef.current
          : (logoUrl && (logoUrl.startsWith("http://") || logoUrl.startsWith("https://")) ? logoUrl : undefined),
        // design fields
        dot_style: qrDotStyle,
        corner_square_style: qrCornerStyle,
        corner_dot_style: qrCornerDotStyle,
        frame_style: qrFrameStyle,
        frame_text: qrFrameText,
      });
      router.push("/qr");
    } catch (err: unknown) {
      const message =
        typeof err === "object" && err !== null && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to create QR code";
      setError(message);
    } finally {
      setLoading(false);
    }
  }



  const previewValue =
    contentType === "vcard"
      ? buildVcardPayload()
      : contentType === "text"
        ? (textContent || "Your text will appear here...")
        : contentType === "wifi"
          ? (wifiSSID ? buildWifiPayload() : "WIFI:T:WPA;S:MyNetwork;P:password;;")
          : (targetUrl || "https://example.com");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 space-y-10">
        {step === 2 ? (
          <section className="grid gap-10 lg:grid-cols-2">
            <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-6 lg:-mt-8">
              <h2 className="text-lg font-semibold">Content & design</h2>
              <form
                id="new-qr-form"
                onSubmit={handleSubmit}
                className="grid gap-6 lg:grid-cols-2"
              >
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="My QR Code"
                    required
                    className="w-full rounded-md border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 p-2"
                  />
                </div>
                {contentType === "vcard" ? (
                  <div className="space-y-3 lg:col-span-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label>About you</Label>
                      <p className="text-[11px] text-muted-foreground">
                        Fill in the information you would like to include in your vCard
                      </p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="vcard-full-name">Full name*</Label>
                        <Input
                          id="vcard-full-name"
                          value={vcardFullName}
                          onChange={(e) => setVcardFullName(e.target.value)}
                          placeholder="e.g. Jane Cooper"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="vcard-job-title">Job title</Label>
                        <Input
                          id="vcard-job-title"
                          value={vcardJobTitle}
                          onChange={(e) => setVcardJobTitle(e.target.value)}
                          placeholder="e.g. Product Designer"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="vcard-company">Company</Label>
                        <Input
                          id="vcard-company"
                          value={vcardCompany}
                          onChange={(e) => setVcardCompany(e.target.value)}
                          placeholder="e.g. MyQR Ltd."
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="vcard-email">Email</Label>
                        <Input
                          id="vcard-email"
                          type="email"
                          value={vcardEmail}
                          onChange={(e) => setVcardEmail(e.target.value)}
                          placeholder="name@example.com"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="vcard-phone">Phone</Label>
                        <Input
                          id="vcard-phone"
                          type="tel"
                          value={vcardPhone}
                          onChange={(e) => setVcardPhone(e.target.value)}
                          placeholder="e.g. +1 555 123 4567"
                        />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="vcard-website">Website</Label>
                        <Input
                          id="vcard-website"
                          type="url"
                          value={vcardWebsite}
                          onChange={(e) => setVcardWebsite(e.target.value)}
                          placeholder="https://example.com"
                        />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="vcard-address">Address</Label>
                        <Input
                          id="vcard-address"
                          value={vcardAddress}
                          onChange={(e) => setVcardAddress(e.target.value)}
                          placeholder="Street, City, Country"
                        />
                      </div>
                    </div>
                  </div>
                ) : contentType === "text" ? (
                  <div className="space-y-2 lg:col-span-2">
                    <Label htmlFor="textContent">Text Content</Label>
                    <textarea
                      id="textContent"
                      value={textContent}
                      onChange={(e) => setTextContent(e.target.value)}
                      placeholder="Enter the text you want to encode in the QR code..."
                      required
                      rows={4}
                      className="w-full rounded-md border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 p-2 resize-none"
                    />
                    <p className="text-xs text-muted-foreground">
                      This text will be displayed when someone scans the QR code.
                    </p>
                  </div>
                ) : contentType === "wifi" ? (
                  <div className="space-y-3 lg:col-span-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label>WiFi Network Details</Label>
                      <p className="text-[11px] text-muted-foreground">
                        Configure your wireless network credentials
                      </p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="wifi-ssid">Network Name (SSID)*</Label>
                        <Input
                          id="wifi-ssid"
                          value={wifiSSID}
                          onChange={(e) => setWifiSSID(e.target.value)}
                          placeholder="e.g. MyWiFi"
                          required
                        />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="wifi-encryption">Security Type</Label>
                        <select
                          id="wifi-encryption"
                          value={wifiEncryption}
                          onChange={(e) => setWifiEncryption(e.target.value as "WPA" | "WEP" | "nopass")}
                          className="w-full rounded-md border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 p-2 bg-background"
                        >
                          <option value="WPA">WPA/WPA2</option>
                          <option value="WEP">WEP</option>
                          <option value="nopass">No Password (Open)</option>
                        </select>
                      </div>
                      {wifiEncryption !== "nopass" && (
                        <div className="space-y-1.5 sm:col-span-2">
                          <Label htmlFor="wifi-password">Password*</Label>
                          <Input
                            id="wifi-password"
                            type="text"
                            value={wifiPassword}
                            onChange={(e) => setWifiPassword(e.target.value)}
                            placeholder="Network password"
                            required
                          />
                        </div>
                      )}
                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={wifiHidden}
                            onChange={(e) => setWifiHidden(e.target.checked)}
                            className="rounded border-gray-300"
                          />
                          <span className="text-sm">Hidden network (SSID not broadcast)</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="target">
                      {contentType === "images" ? "Image URL" : "Target URL"}
                    </Label>
                    <Input
                      id="target"
                      type="url"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder={
                        contentType === "images"
                          ? "https://example.com/image.jpg"
                          : "https://example.com"
                      }
                      required
                      className="w-full rounded-md border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 p-2"
                    />
                    <p className="text-xs text-muted-foreground">
                      {contentType === "images"
                        ? "Enter a direct image URL (JPG, PNG, etc.) starting with https://"
                        : "Enter a full URL starting with https://"}
                    </p>
                  </div>
                )}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Label>QR behavior</Label>
                    <p className="text-[11px] text-muted-foreground">
                      Choose how flexible your QR code should be
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setType("static")}
                      className={`rounded-md border px-3 py-2 text-left transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1 ${type === "static"
                        ? "border-primary bg-primary/5 ring-1 ring-primary/40"
                        : "border-gray-200 hover:border-primary/60 hover:bg-muted/60"
                        }`}
                    >
                      <div className="text-xs font-semibold">Static</div>
                      <p className="mt-1 text-[11px] text-muted-foreground leading-snug">
                        URL is embedded in the QR and cannot be changed later.
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setType("dynamic")}
                      className={`rounded-md border px-3 py-2 text-left transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1 ${type === "dynamic"
                        ? "border-primary bg-primary/5 ring-1 ring-primary/40"
                        : "border-gray-200 hover:border-primary/60 hover:bg-muted/60"
                        }`}
                    >
                      <div className="text-xs font-semibold">Dynamic</div>
                      <p className="mt-1 text-[11px] text-muted-foreground leading-snug">
                        URL can be updated after creation without changing the QR code.
                      </p>
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {type === "static"
                      ? "Best for permanent destinations like brochures or printed materials."
                      : "Best when you may need to change the target later, like campaigns or menus."}
                  </p>
                </div>
                {error && (
                  <p className="text-sm text-destructive" role="alert">
                    {error}
                  </p>
                )}

              </form>
            </section>

            <div className="flex items-center justify-end">
              <div className="flex flex-col items-center gap-4">
                <div className="inline-flex items-center gap-1 rounded-full border border-primary/60 bg-primary/5 p-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("preview")}
                    className={`rounded-full px-3 py-1 font-medium transition ${previewMode === "preview"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-primary hover:bg-primary/10"
                      }`}
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("qr")}
                    className={`rounded-full px-3 py-1 font-medium transition ${previewMode === "qr"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-primary hover:bg-primary/10"
                      }`}
                  >
                    QR code
                  </button>
                </div>

                <div className="relative w-[260px] sm:w-[280px] rounded-[2.5rem] border border-gray-200 bg-white px-5 py-6 shadow-xl overflow-hidden">
                  <div className="mb-4 flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>10:45</span>
                    <div className="flex gap-1">
                      <span className="h-1.5 w-3 rounded-full bg-muted" />
                      <span className="h-1.5 w-3 rounded-full bg-muted" />
                      <span className="h-1.5 w-3 rounded-full bg-muted" />
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex h-80 w-full items-center justify-center overflow-hidden">
                      {previewMode === "qr" ? (
                        previewValue ? (
                          <div className="scale-90">
                            <QrCodePreview
                              value={previewValue}
                              size={200}
                              fgColor={foreground}
                              bgColor={background}
                              logoUrl={logoUrl || undefined}
                            />
                          </div>
                        ) : (
                          <div className="flex h-40 w-40 items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-muted/40 text-center text-xs text-muted-foreground">
                            Select a type of QR Code from the left column
                          </div>
                        )
                      ) : contentType === "website" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Website</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Send people directly to your website or landing page.
                            </p>
                            {targetUrl && (
                              <p className="mt-1 truncate text-[10px] text-primary-foreground/80">
                                {targetUrl}
                              </p>
                            )}
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Open website</p>
                            <p className="mt-1 text-muted-foreground">
                              Users will be taken to your link after scanning.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "social" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Social profile</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Make it easy to follow you on social media.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Social links</p>
                            <p className="mt-1 text-muted-foreground">
                              Show your main social profiles on one page.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "pdf" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">PDF document</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Share menus, brochures, or any document as a PDF.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Open PDF</p>
                            <p className="mt-1 text-muted-foreground">
                              The PDF opens instantly after scanning the code.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "text" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Text message</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Show a short block of text when scanned.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Your message</p>
                            <p className="mt-1 text-muted-foreground">
                              Customize the text content in the editor.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "business" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Business page</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Share your business info, location, and contact.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">View business profile</p>
                            <p className="mt-1 text-muted-foreground">
                              Perfect for storefronts, flyers, and signage.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "facebook" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Facebook page</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Drive people directly to your Facebook page.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Open Facebook</p>
                            <p className="mt-1 text-muted-foreground">
                              Ideal for events, posters, and print campaigns.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "wifi" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Wi‑Fi access</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Let guests join your Wi‑Fi without typing.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Connect to network</p>
                            <p className="mt-1 text-muted-foreground">
                              Show network name and password on scan.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "app" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Mobile app</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Link directly to your app in the stores.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Download app</p>
                            <p className="mt-1 text-muted-foreground">
                              Guide users to iOS and Android download links.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "menu" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Restaurant menu</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Show your menu on customers&apos; phones.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">View menu</p>
                            <p className="mt-1 text-muted-foreground">
                              Great for tables, flyers, and takeaway boxes.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "video" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Video content</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Link to one or multiple videos to showcase.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Play video</p>
                            <p className="mt-1 text-muted-foreground">
                              Perfect for demos, promos, or tutorials.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "vcard" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="flex flex-col items-center gap-3 py-5">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-foreground/10 text-2xl">
                              <span>👤</span>
                            </div>
                            <div className="text-sm font-semibold">
                              {vcardFullName || "Your name"}
                            </div>
                            {vcardJobTitle || vcardCompany ? (
                              <div className="text-[11px] text-primary-foreground/80">
                                {[vcardJobTitle, vcardCompany].filter(Boolean).join(" · ")}
                              </div>
                            ) : null}
                            <button
                              type="button"
                              className="mt-1 rounded-full bg-primary-foreground/10 px-4 py-1 text-[11px] font-medium"
                            >
                              Add contact
                            </button>
                          </div>
                          <div className="mx-3 mb-3 max-h-36 overflow-y-auto rounded-2xl bg-white p-3 text-xs text-foreground shadow-sm">
                            <div className="mb-2 flex items-center justify-between">
                              <span className="font-medium">Contact</span>
                            </div>
                            <div className="space-y-1.5">
                              {vcardPhone && (
                                <div className="flex items-center justify-between">
                                  <span className="text-muted-foreground">Phone</span>
                                  <span className="font-medium">{vcardPhone}</span>
                                </div>
                              )}
                              {vcardEmail && (
                                <div className="flex items-center justify-between">
                                  <span className="text-muted-foreground">Email</span>
                                  <span className="font-medium truncate max-w-[140px] text-right">
                                    {vcardEmail}
                                  </span>
                                </div>
                              )}
                              {vcardWebsite && (
                                <div className="flex items-center justify-between">
                                  <span className="text-muted-foreground">Website</span>
                                  <span className="font-medium truncate max-w-[140px] text-right">
                                    {vcardWebsite}
                                  </span>
                                </div>
                              )}
                              {vcardAddress && (
                                <div>
                                  <span className="text-muted-foreground">Address</span>
                                  <div className="font-medium mt-0.5 max-w-[180px] truncate text-right ml-auto">
                                    {vcardAddress}
                                  </div>
                                </div>
                              )}
                              {!vcardPhone && !vcardEmail && !vcardWebsite && !vcardAddress && (
                                <p className="text-muted-foreground">Fill in your contact details on the left.</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : contentType === "images" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">My Pictures</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Capturing life&apos;s moments, one snapshot at a time.
                            </p>
                            <button
                              type="button"
                              className="mt-2 inline-flex items-center justify-center rounded-full bg-primary-foreground/10 px-4 py-1 text-[11px] font-medium"
                            >
                              View more
                            </button>
                          </div>
                          <div className="mx-4 mb-4 overflow-hidden rounded-2xl bg-background/40">
                            {targetUrl ? (
                              <img
                                src={targetUrl}
                                alt="Preview image"
                                className="h-36 w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-36 items-center justify-center bg-primary/20 text-[11px] text-primary-foreground/90">
                                Paste an image URL on the left to preview it here.
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="flex h-40 w-40 items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-muted/40 text-center text-xs text-muted-foreground">
                          Select a type of QR Code from the left column
                        </div>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Select a type of QR Code from the left column
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : step === 1 ? (
          <section className="grid gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <h1 className="text-2xl font-bold">Choose QR code type</h1>
              <div className="grid gap-4 sm:grid-cols-2">
                {qrContentTypes.map((item) => {
                  const Icon = item.icon;
                  const isActive = contentType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setContentType(item.id)}
                      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-left shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1 ${isActive
                        ? "border-primary bg-primary/5 ring-1 ring-primary/40"
                        : "border-gray-200 bg-white hover:border-primary/60 hover:bg-muted/60"
                        }`}
                    >
                      <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span>
                        <div className="text-sm font-semibold">{item.label}</div>
                        <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <div className="inline-flex items-center gap-1 rounded-full border border-primary/60 bg-primary/5 p-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("preview")}
                    className={`rounded-full px-3 py-1 font-medium transition ${previewMode === "preview"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-primary hover:bg-primary/10"
                      }`}
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("qr")}
                    className={`rounded-full px-3 py-1 font-medium transition ${previewMode === "qr"
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-primary hover:bg-primary/10"
                      }`}
                  >
                    QR code
                  </button>
                </div>

                <div className="relative w-[260px] sm:w-[280px] rounded-[2.5rem] border border-gray-200 bg-white px-5 py-6 shadow-xl overflow-hidden">
                  <div className="mb-4 flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>10:45</span>
                    <div className="flex gap-1">
                      <span className="h-1.5 w-3 rounded-full bg-muted" />
                      <span className="h-1.5 w-3 rounded-full bg-muted" />
                      <span className="h-1.5 w-3 rounded-full bg-muted" />
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-4">
                    <div className="flex h-80 w-full items-center justify-center overflow-hidden">
                      {previewMode === "qr" ? (
                        previewValue ? (
                          <div className="scale-90">
                            <QrCodePreview
                              value={previewValue}
                              size={200}
                              fgColor={foreground}
                              bgColor={background}
                              logoUrl={logoUrl || undefined}
                            />
                          </div>
                        ) : (
                          <div className="flex h-40 w-40 items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-muted/40 text-center text-xs text-muted-foreground">
                            Select a type of QR Code from the left column
                          </div>
                        )
                      ) : contentType === "website" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Website</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Send people directly to your website or landing page.
                            </p>
                            {targetUrl && (
                              <p className="mt-1 truncate text-[10px] text-primary-foreground/80">
                                {targetUrl}
                              </p>
                            )}
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Open website</p>
                            <p className="mt-1 text-muted-foreground">
                              Users will be taken to your link after scanning.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "social" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Social profile</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Make it easy to follow you on social media.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Social links</p>
                            <p className="mt-1 text-muted-foreground">
                              Show your main social profiles on one page.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "pdf" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">PDF document</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Share menus, brochures, or any document as a PDF.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Open PDF</p>
                            <p className="mt-1 text-muted-foreground">
                              {targetUrl ? "PDF Document" : "The PDF opens instantly after scanning the code."}
                            </p>
                            {targetUrl && (
                              <p className="mt-1 truncate text-[10px] text-muted-foreground/80">
                                {targetUrl}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : contentType === "text" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Text message</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Show a short block of text when scanned.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Your message</p>
                            <p className="mt-1 text-muted-foreground">
                              {targetUrl || "Customize the text content in the editor."}
                            </p>
                          </div>
                        </div>
                      ) : contentType === "business" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Business page</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Share your business info, location, and contact.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">View business profile</p>
                            <p className="mt-1 text-muted-foreground">
                              {targetUrl ? "Business Profile" : "Perfect for storefronts, flyers, and signage."}
                            </p>
                            {targetUrl && (
                              <p className="mt-1 truncate text-[10px] text-muted-foreground/80">
                                {targetUrl}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : contentType === "facebook" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Facebook page</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Drive people directly to your Facebook page.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Open Facebook</p>
                            <p className="mt-1 text-muted-foreground">
                              {targetUrl ? "Facebook Page" : "Ideal for events, posters, and print campaigns."}
                            </p>
                            {targetUrl && (
                              <p className="mt-1 truncate text-[10px] text-muted-foreground/80">
                                {targetUrl}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : contentType === "wifi" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Wi‑Fi access</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Let guests join your Wi‑Fi without typing.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Connect to network</p>
                            <p className="mt-1 text-muted-foreground">
                              {targetUrl ? "Wi-Fi Network" : "Show network name and password on scan."}
                            </p>
                            {targetUrl && (
                              <p className="mt-1 truncate text-[10px] text-muted-foreground/80">
                                {targetUrl}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : contentType === "app" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Mobile app</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Link directly to your app in the stores.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Download app</p>
                            <p className="mt-1 text-muted-foreground">
                              {targetUrl ? "App Store / Google Play" : "Guide users to iOS and Android download links."}
                            </p>
                            {targetUrl && (
                              <p className="mt-1 truncate text-[10px] text-muted-foreground/80">
                                {targetUrl}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : contentType === "menu" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Restaurant menu</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Show your menu on customers&apos; phones.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">View menu</p>
                            <p className="mt-1 text-muted-foreground">
                              {targetUrl ? "Restaurant Menu" : "Great for tables, flyers, and takeaway boxes."}
                            </p>
                            {targetUrl && (
                              <p className="mt-1 truncate text-[10px] text-muted-foreground/80">
                                {targetUrl}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : contentType === "video" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Video content</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Link to one or multiple videos to showcase.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Play video</p>
                            <p className="mt-1 text-muted-foreground">
                              {targetUrl ? "Video Content" : "Perfect for demos, promos, or tutorials."}
                            </p>
                            {targetUrl && (
                              <p className="mt-1 truncate text-[10px] text-muted-foreground/80">
                                {targetUrl}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : contentType === "social" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Social profile</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Make it easy to follow you on social media.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Social links</p>
                            <p className="mt-1 text-muted-foreground">
                              {targetUrl ? "Social Profile" : "Show your main social profiles on one page."}
                            </p>
                            {targetUrl && (
                              <p className="mt-1 truncate text-[10px] text-muted-foreground/80">
                                {targetUrl}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : contentType === "pdf" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">PDF document</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Share menus, brochures, or any document as a PDF.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Open PDF</p>
                            <p className="mt-1 text-muted-foreground">
                              The PDF opens instantly after scanning the code.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "text" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Text message</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Show a short block of text when scanned.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Your message</p>
                            <p className="mt-1 text-muted-foreground">
                              Customize the text content in the editor.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "business" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Business page</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Share your business info, location, and contact.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">View business profile</p>
                            <p className="mt-1 text-muted-foreground">
                              Perfect for storefronts, flyers, and signage.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "facebook" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Facebook page</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Drive people directly to your Facebook page.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Open Facebook</p>
                            <p className="mt-1 text-muted-foreground">
                              Ideal for events, posters, and print campaigns.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "wifi" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Wi‑Fi access</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Let guests join your Wi‑Fi without typing.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Connect to network</p>
                            <p className="mt-1 text-muted-foreground">
                              Show network name and password on scan.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "app" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Mobile app</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Link directly to your app in the stores.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Download app</p>
                            <p className="mt-1 text-muted-foreground">
                              Guide users to iOS and Android download links.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "menu" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Restaurant menu</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Show your menu on customers&apos; phones.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">View menu</p>
                            <p className="mt-1 text-muted-foreground">
                              Great for tables, flyers, and takeaway boxes.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "video" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">Video content</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Link to one or multiple videos to showcase.
                            </p>
                          </div>
                          <div className="mx-4 mb-4 rounded-2xl bg-background/60 p-3 text-[11px] text-foreground">
                            <p className="font-medium">Play video</p>
                            <p className="mt-1 text-muted-foreground">
                              Perfect for demos, promos, or tutorials.
                            </p>
                          </div>
                        </div>
                      ) : contentType === "vcard" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="flex flex-col items-center gap-3 py-5">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-foreground/10 text-2xl">
                              <span>👤</span>
                            </div>
                            <div className="text-sm font-semibold">
                              {vcardFullName || "Your name"}
                            </div>
                            {vcardJobTitle || vcardCompany ? (
                              <div className="text-[11px] text-primary-foreground/80">
                                {[vcardJobTitle, vcardCompany].filter(Boolean).join(" · ")}
                              </div>
                            ) : null}
                            <button
                              type="button"
                              className="mt-1 rounded-full bg-primary-foreground/10 px-4 py-1 text-[11px] font-medium"
                            >
                              Add contact
                            </button>
                          </div>
                          <div className="mx-3 mb-3 max-h-36 overflow-y-auto rounded-2xl bg-white p-3 text-xs text-foreground shadow-sm">
                            <div className="mb-2 flex items-center justify-between">
                              <span className="font-medium">Contact</span>
                            </div>
                            <div className="space-y-1.5">
                              {vcardPhone && (
                                <div className="flex items-center justify-between">
                                  <span className="text-muted-foreground">Phone</span>
                                  <span className="font-medium">{vcardPhone}</span>
                                </div>
                              )}
                              {vcardEmail && (
                                <div className="flex items-center justify-between">
                                  <span className="text-muted-foreground">Email</span>
                                  <span className="font-medium truncate max-w-[140px] text-right">
                                    {vcardEmail}
                                  </span>
                                </div>
                              )}
                              {vcardWebsite && (
                                <div className="flex items-center justify-between">
                                  <span className="text-muted-foreground">Website</span>
                                  <span className="font-medium truncate max-w-[140px] text-right">
                                    {vcardWebsite}
                                  </span>
                                </div>
                              )}
                              {vcardAddress && (
                                <div>
                                  <span className="text-muted-foreground">Address</span>
                                  <div className="font-medium mt-0.5 max-w-[180px] truncate text-right ml-auto">
                                    {vcardAddress}
                                  </div>
                                </div>
                              )}
                              {!vcardPhone && !vcardEmail && !vcardWebsite && !vcardAddress && (
                                <p className="text-muted-foreground">Fill in your contact details on the left.</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : contentType === "images" ? (
                        <div className="flex h-full w-full flex-col justify-between rounded-3xl bg-primary text-primary-foreground">
                          <div className="px-4 pt-5 pb-3 space-y-1">
                            <div className="text-sm font-semibold">My Pictures</div>
                            <p className="text-[11px] text-primary-foreground/90">
                              Capturing life&apos;s moments, one snapshot at a time.
                            </p>
                            <button
                              type="button"
                              className="mt-2 inline-flex items-center justify-center rounded-full bg-primary-foreground/10 px-4 py-1 text-[11px] font-medium"
                            >
                              View more
                            </button>
                          </div>
                          <div className="mx-4 mb-4 overflow-hidden rounded-2xl bg-background/40">
                            {targetUrl ? (
                              <img
                                src={targetUrl}
                                alt="Preview image"
                                className="h-36 w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-36 items-center justify-center bg-primary/20 text-[11px] text-primary-foreground/90">
                                Paste an image URL on the left to preview it here.
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="flex h-40 w-40 items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-muted/40 text-center text-xs text-muted-foreground">
                          Select a type of QR Code from the left column
                        </div>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Select a type of QR Code from the left column
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : step === 3 ? (
          <section className="bg-white rounded-xl shadow-lg p-6 space-y-6">
            <h2 className="text-2xl font-bold">3. Design the QR</h2>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                {/* Frame Section */}
                <div className="rounded-xl border border-gray-200 bg-gray-50 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedSection(expandedSection === "frame" ? null : "frame")}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white border border-gray-200">
                        <FrameIcon className="h-6 w-6 text-gray-600" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold text-base">Frame</h3>
                        <p className="text-sm text-gray-500">
                          Frames make your QR Code stand out from the crowd, inspiring more scans.
                        </p>
                      </div>
                    </div>
                    <ChevronRight className={`h-5 w-5 text-gray-400 transition-transform ${expandedSection === "frame" ? "rotate-90" : ""}`} />
                  </button>
                  {expandedSection === "frame" && (
                    <div className="p-4 pt-0 space-y-4 border-t border-gray-200 bg-white">
                      <div className="space-y-2">
                        <Label>Frame Style</Label>
                        <div className="grid grid-cols-3 gap-2">
                          {(["none", "banner", "box", "balloon", "circular"] as const).map((style) => (
                            <button
                              key={style}
                              type="button"
                              onClick={() => setQrFrameStyle(style)}
                              className={`p-3 rounded-lg border-2 transition-all text-center ${qrFrameStyle === style
                                ? "border-primary bg-primary/5 font-medium"
                                : "border-gray-200 hover:border-primary/50"
                                }`}
                            >
                              <div className="text-xs capitalize">{style}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                      {qrFrameStyle !== "none" && (
                        <div className="space-y-2">
                          <Label htmlFor="frame-text">Frame Text</Label>
                          <Input
                            id="frame-text"
                            type="text"
                            value={qrFrameText}
                            onChange={(e) => setQrFrameText(e.target.value)}
                            placeholder="Scan Me"
                            className="w-full"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* QR Code Pattern Section */}
                <div className="rounded-xl border border-gray-200 bg-gray-50 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedSection(expandedSection === "pattern" ? null : "pattern")}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white border border-gray-200">
                        <div className="grid grid-cols-2 gap-0.5">
                          <div className="h-2 w-2 bg-gray-800 rounded-sm"></div>
                          <div className="h-2 w-2 bg-gray-800 rounded-sm"></div>
                          <div className="h-2 w-2 bg-gray-800 rounded-sm"></div>
                          <div className="h-2 w-2 bg-gray-800 rounded-sm"></div>
                        </div>
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold text-base">QR Code Pattern</h3>
                        <p className="text-sm text-gray-500">
                          Choose a pattern for your QR code and select colors.
                        </p>
                      </div>
                    </div>
                    <ChevronRight className={`h-5 w-5 text-gray-400 transition-transform ${expandedSection === "pattern" ? "rotate-90" : ""}`} />
                  </button>
                  {expandedSection === "pattern" && (
                    <div className="p-4 pt-0 space-y-4 border-t border-gray-200 bg-white">
                      <div className="space-y-2">
                        <Label>Dot Pattern Style</Label>
                        <div className="grid grid-cols-3 gap-2">
                          {(["square", "dots", "rounded", "classy", "extra-rounded"] as const).map((style) => (
                            <button
                              key={style}
                              type="button"
                              onClick={() => setQrDotStyle(style)}
                              className={`p-3 rounded-lg border-2 transition-all text-center ${qrDotStyle === style
                                ? "border-primary bg-primary/5 font-medium"
                                : "border-gray-200 hover:border-primary/50"
                                }`}
                            >
                              <div className="text-xs capitalize">{style}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="foreground-color">Foreground Color</Label>
                          <div className="flex gap-2 items-center">
                            <Input
                              id="foreground-color"
                              type="color"
                              value={foreground}
                              onChange={(e) => setForeground(e.target.value)}
                              className="w-16 h-10 p-1 cursor-pointer"
                            />
                            <Input
                              type="text"
                              value={foreground}
                              onChange={(e) => setForeground(e.target.value)}
                              placeholder="#000000"
                              className="flex-1"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="background-color">Background Color</Label>
                          <div className="flex gap-2 items-center">
                            <Input
                              id="background-color"
                              type="color"
                              value={background}
                              onChange={(e) => setBackground(e.target.value)}
                              className="w-16 h-10 p-1 cursor-pointer"
                            />
                            <Input
                              type="text"
                              value={background}
                              onChange={(e) => setBackground(e.target.value)}
                              placeholder="#ffffff"
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* QR Code Corners Section */}
                <div className="rounded-xl border border-gray-200 bg-gray-50 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedSection(expandedSection === "corners" ? null : "corners")}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white border border-gray-200">
                        <div className="relative h-6 w-6">
                          <div className="absolute top-0 left-0 h-2 w-2 border-2 border-gray-800"></div>
                          <div className="absolute top-0 right-0 h-2 w-2 border-2 border-gray-800"></div>
                          <div className="absolute bottom-0 left-0 h-2 w-2 border-2 border-gray-800"></div>
                        </div>
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold text-base">QR Code Corners</h3>
                        <p className="text-sm text-gray-500">
                          Select your QR code&apos;s corner style
                        </p>
                      </div>
                    </div>
                    <ChevronRight className={`h-5 w-5 text-gray-400 transition-transform ${expandedSection === "corners" ? "rotate-90" : ""}`} />
                  </button>
                  {expandedSection === "corners" && (
                    <div className="p-4 pt-0 space-y-4 border-t border-gray-200 bg-white">
                      <div className="space-y-2">
                        <Label>Corner Square Style</Label>
                        <div className="grid grid-cols-3 gap-2">
                          {(["square", "dot", "extra-rounded"] as const).map((style) => (
                            <button
                              key={style}
                              type="button"
                              onClick={() => setQrCornerStyle(style)}
                              className={`p-3 rounded-lg border-2 transition-all text-center ${qrCornerStyle === style
                                ? "border-primary bg-primary/5 font-medium"
                                : "border-gray-200 hover:border-primary/50"
                                }`}
                            >
                              <div className="text-xs capitalize">{style}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Corner Dot Style</Label>
                        <div className="grid grid-cols-2 gap-2">
                          {(["square", "dot"] as const).map((style) => (
                            <button
                              key={style}
                              type="button"
                              onClick={() => setQrCornerDotStyle(style)}
                              className={`p-3 rounded-lg border-2 transition-all text-center ${qrCornerDotStyle === style
                                ? "border-primary bg-primary/5 font-medium"
                                : "border-gray-200 hover:border-primary/50"
                                }`}
                            >
                              <div className="text-xs capitalize">{style}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Add Logo Section */}
                <div className="rounded-xl border border-gray-200 bg-gray-50 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedSection(expandedSection === "logo" ? null : "logo")}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white border border-gray-200">
                        <ImageIcon className="h-6 w-6 text-gray-600" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold text-base">Add Logo</h3>
                        <p className="text-sm text-gray-500">
                          Make your QR code unique by adding your logo or an image
                        </p>
                      </div>
                    </div>
                    <ChevronRight className={`h-5 w-5 text-gray-400 transition-transform ${expandedSection === "logo" ? "rotate-90" : ""}`} />
                  </button>
                  {expandedSection === "logo" && (
                    <div className="p-4 pt-0 space-y-4 border-t border-gray-200 bg-white">
                      <div className="space-y-4">
                        {/* File Upload Option */}
                        <div className="space-y-2">
                          <Label htmlFor="logo-upload">Upload Logo</Label>
                          <div className="flex items-center gap-3">
                            <label
                              htmlFor="logo-upload"
                              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 cursor-pointer transition-colors text-sm font-medium"
                            >
                              <Upload className="h-4 w-4" />
                              Choose File
                            </label>
                            <input
                              id="logo-upload"
                              type="file"
                              accept="image/*"
                              onChange={handleLogoUpload}
                              className="hidden"
                            />
                            {logoUrl && (
                              <span className="text-xs text-gray-500">✓ Image uploaded</span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500">
                            Upload your logo (PNG, JPG, or SVG, max 2MB)
                          </p>
                        </div>

                        {/* Divider */}
                        <div className="relative">
                          <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                          </div>
                          <div className="relative flex justify-center text-xs">
                            <span className="bg-white px-2 text-gray-500">OR</span>
                          </div>
                        </div>

                        {/* URL Input Option */}
                        <div className="space-y-2">
                          <Label htmlFor="logo-url">Logo URL</Label>
                          <Input
                            id="logo-url"
                            type="url"
                            value={logoUrl}
                            onChange={handleLogoUrlChange}
                            placeholder="https://example.com/logo.png"
                            className="w-full"
                          />
                          <p className="text-xs text-gray-500">
                            Or paste a URL to an image
                          </p>
                        </div>

                        {/* Logo Preview */}
                        {logoUrl && (
                          <div className="space-y-2">
                            <Label>Logo Preview</Label>
                            <div className="flex items-center gap-3">
                              <div className="w-16 h-16 border border-gray-200 rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center">
                                <img
                                  src={logoUrl}
                                  alt="Logo preview"
                                  className="max-w-full max-h-full object-contain"
                                  onError={() => setError('Failed to load logo image')}
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => setLogoUrl('')}
                                className="text-sm text-red-600 hover:text-red-700"
                              >
                                Remove Logo
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-start justify-center sticky top-6">
                <QrCodePreviewEnhanced
                  value={previewValue}
                  fgColor={foreground}
                  bgColor={background}
                  logoUrl={logoUrl || undefined}
                  label="Live QR design preview"
                  dotStyle={qrDotStyle}
                  cornerStyle={qrCornerStyle}
                  cornerDotStyle={qrCornerDotStyle}
                  frameStyle={qrFrameStyle}
                  frameText={qrFrameText}
                />
              </div>
            </div>
          </section>
        ) : step === 4 ? (
          <section className="bg-white rounded-xl shadow-lg p-6 space-y-6">
            <h2 className="text-lg font-semibold">Download your QR code</h2>
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold">{name || "Untitled QR code"}</p>
                  <p className="text-xs text-muted-foreground">
                    {contentType === "vcard"
                      ? "vCard contact QR"
                      : `QR type: ${contentType}`}
                  </p>
                  {targetUrl && (
                    <p className="mt-1 truncate text-[11px] text-muted-foreground">
                      {targetUrl}
                    </p>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Your QR code is ready. You can download it as an image and use it in print or digital materials.
                </p>
                {error && (
                  <p className="text-sm text-destructive" role="alert">{error}</p>
                )}
              </div>
              <div className="flex items-start justify-center">
                <QrCodePreviewEnhanced
                  value={previewValue}
                  fgColor={foreground}
                  bgColor={background}
                  logoUrl={logoUrl || undefined}
                  label="Final QR preview"
                  dotStyle={qrDotStyle}
                  cornerStyle={qrCornerStyle}
                  cornerDotStyle={qrCornerDotStyle}
                  frameStyle={qrFrameStyle}
                  frameText={qrFrameText}
                  includeDownload
                />
              </div>
            </div>
          </section>

        ) : null
        }

        <section className="flex items-center justify-between gap-4 text-xs text-muted-foreground">
          <Button
            type="button"
            variant="ghost"
            className="px-0 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => {
              if (step === 1) {
                router.push("/qr");
              } else {
                setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : prev));
              }
            }}
          >
            ‹ Back
          </Button>

          <div className="flex items-center justify-center gap-6">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${step === 1
                  ? "bg-primary text-primary-foreground"
                  : "border border-muted-foreground/40"
                  }`}
              >
                1
              </span>
              <span>Choose Type</span>
            </div>
            <span className="text-muted-foreground/50">›</span>
            <div className="flex items-center gap-2">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${step === 2
                  ? "bg-primary text-primary-foreground"
                  : "border border-muted-foreground/40"
                  }`}
              >
                2
              </span>
              <span>Add content</span>
            </div>
            <span className="text-muted-foreground/50">›</span>
            <div className="flex items-center gap-2">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${step === 3
                  ? "bg-primary text-primary-foreground"
                  : "border border-muted-foreground/40"
                  }`}
              >
                3
              </span>
              <span>Design QR</span>
            </div>
            <span className="text-muted-foreground/50">›</span>
            <div className="flex items-center gap-2">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${step === 4
                  ? "bg-primary text-primary-foreground"
                  : "border border-muted-foreground/40"
                  }`}
              >
                4
              </span>
              <span>Download QR code</span>
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            className="bg-primary px-4 text-primary-foreground hover:bg-primary/90"
            onClick={() => {
              if (step < 4) {
                setStep((prev) => (prev < 4 ? ((prev + 1) as 1 | 2 | 3 | 4) : prev));
              } else {
                handleSubmit();
              }
            }}
            disabled={step < 4 ? false : loading}
          >
            {step < 4 ? "Next ›" : loading ? "Creating..." : "Create"}
          </Button>
        </section>
      </main >
    </div >
  );
}
