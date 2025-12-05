# 🎯 QRCMS - QR Code Management System

**A modern, enterprise-grade QR code management platform built with Next.js**

[![Next.js](https://img.shields.io/badge/Next.js-16.0.3-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.0-blue?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)

> Create, manage, and track QR codes with powerful analytics, dynamic content updates, and stunning customization options.

---

## ✨ Features

### 🎨 **Advanced Customization**
- **12+ QR Code Types**: URLs, vCards, WiFi, Text, PDFs, Images, Social Media, Videos, Menus & more
- **Logo Upload**: Add custom logos with support for PNG, JPG, and SVG (up to 2MB)
- **Design Styles**: Multiple dot styles (square, rounded, classy), corner styles, and frame options
- **Color Control**: Full foreground and background color customization
- **Frame Text**: Add custom text like "Scan Me" with various frame styles

### 📊 **Dynamic QR Codes & Analytics**
- **Static QR Codes**: Unlimited codes with content embedded directly (perfect for permanent uses)
- **Dynamic QR Codes**: Update destinations without reprinting, with full tracking capabilities
- **Real-time Analytics**: Track scans, locations, devices, timestamps, and user behavior
- **Dashboard Insights**: Monitor total scans, active codes, and monthly performance

### 💼 **Enterprise-Ready**
- **Multi-tier Plans**: Free, Pro ($10/month), and Enterprise ($50/month) plans
- **USDT Payments**: Cryptocurrency payment integration
- **Scalable Architecture**: Handle unlimited static codes, with dynamic code limits by plan
- **API Access**: Enterprise plan includes API for programmatic QR code management
- **White-label Option**: Brand the platform as your own (Enterprise)

### 🔐 **Security & Reliability**
- **JWT Authentication**: Token-based secure authentication
- **Protected Routes**: Automatic redirect for unauthenticated users
- **Data Validation**: Comprehensive input validation and sanitization
- **Secure Storage**: Safe handling of user data and uploaded assets

### 🎭 **Beautiful UI/UX**
- **Modern Design System**: Clean, flat design aesthetic with teal accent colors
- **Dark Mode**: Full dark mode support with smooth theme transitions
- **Responsive Layout**: Optimized for desktop, tablet, and mobile devices
- **Smooth Animations**: Micro-interactions and hover effects for premium feel
- **Accessible Components**: Built with Radix UI primitives for accessibility

---

## 🛠️ Technology Stack

### **Core Framework**
- **[Next.js 16.0.3](https://nextjs.org/)** - React framework with App Router
- **[React 19.2.0](https://react.dev/)** - Latest React with concurrent features
- **[TypeScript 5.x](https://www.typescriptlang.org/)** - Type-safe development

### **UI & Styling**
- **[Tailwind CSS 4.x](https://tailwindcss.com/)** - Utility-first CSS framework
- **[Radix UI](https://www.radix-ui.com/)** - Accessible component primitives
- **[Lucide React](https://lucide.dev/)** - Beautiful icon library
- **[Halo Icons React](https://www.npmjs.com/package/halo-icons-react)** - Custom icon set
- **[next-themes](https://github.com/pacocoursey/next-themes)** - Theme management

### **QR Code Generation**
- **[qr-code-styling](https://www.npmjs.com/package/qr-code-styling)** - Advanced QR code customization
- **[qrcode](https://www.npmjs.com/package/qrcode)** - Core QR code generation
- **[qrcode.react](https://www.npmjs.com/package/qrcode.react)** - React QR code components

### **Data & Charts**
- **[Recharts](https://recharts.org/)** - Analytics and data visualization
- **[date-fns](https://date-fns.org/)** - Modern date utility library

### **Developer Tools**
- **ESLint** - Code linting and quality
- **PostCSS** - CSS transformation
- **Geist Font** - Modern typography from Vercel

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18.x or higher
- **npm**, **yarn**, **pnpm**, or **bun**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/qrcms.git
   cd qrcms/frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Configure your environment variables:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000) to see the application.

---

## 📁 Project Structure

```
frontend/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication pages (login, signup)
│   ├── (dashboard)/       # Protected dashboard routes
│   │   ├── dashboard/     # Main dashboard
│   │   ├── qr/           # QR code management
│   │   ├── billing/      # Plans and billing
│   │   └── settings/     # User settings
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Landing page
├── components/            # Reusable components
│   ├── ui/               # Base UI components (buttons, cards, etc.)
│   └── ...               # Feature components
├── lib/                  # Utilities and helpers
│   ├── api.ts           # API client
│   └── utils.ts         # Utility functions
├── public/              # Static assets
└── styles/              # Global styles
```

---

## 🎨 Design Philosophy

QRCMS follows a **modern, clean, and flat design aesthetic**:

- **No Shadows**: Embracing flat design for a contemporary look
- **Teal Accent**: Primary color `oklch(0.55 0.15 192)` for brand identity
- **Smooth Transitions**: Micro-animations for enhanced user experience
- **Responsive First**: Mobile-optimized with progressive enhancement
- **Dark Mode Native**: Not an afterthought, but a first-class experience

---

## 📄 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Build production-ready application |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint for code quality checks |

---

## 🌐 Key Pages

- **`/`** - Landing page with features, pricing, and CTAs
- **`/auth/login`** - User authentication
- **`/dashboard`** - Main dashboard with statistics and recent QR codes
- **`/qr`** - QR code management and grid view
- **`/qr/new`** - Create new QR codes with customization
- **`/billing`** - View and upgrade plans
- **`/settings`** - User profile and preferences

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/) by Vercel
- UI components from [Radix UI](https://www.radix-ui.com/)
- Icons from [Lucide](https://lucide.dev/) and [Halo Icons](https://www.npmjs.com/package/halo-icons-react)
- Styled with [Tailwind CSS](https://tailwindcss.com/)

---

**Made with ❤️ by the QRCMS Team**
