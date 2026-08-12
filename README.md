# EquityPulse Real-Time Stock Screener

A production-grade real-time stock screener application built for the "Screener Wars: The Brokerage Battle" challenge. This platform handles a live universe of 5,000+ stocks, featuring sub-200ms filter response times, interactive candlestick charting, and real-time WebSocket price updates using an advanced React performance architecture.

## 🚀 Key Features
- **Virtual Scrolling Data Grid:** Renders 5,000+ rows smoothly at 60 FPS using TanStack Virtual.
- **Advanced Filter Engine:** Compose custom screening queries using over 30 fundamental and technical criteria with combinatorial AND/OR logic.
- **Real-Time Data (WebSocket):** Live simulated price updates powered by a geometric Brownian motion simulator, with batch updates and flash animations.
- **Interactive Financial Charting:** Lightweight-charts integration featuring candlestick rendering and mathematical indicators (SMA, EMA, Bollinger Bands, RSI, Volume Profile).
- **Keyboard Navigation & Command Palette:** Bloomberg-terminal inspired keyboard-first design for power users.

## 🏗 Architecture Overview

This project heavily leverages separating Server State (React Query), Client State (Zustand), and Real-Time State (Zustand with Immer) to maintain high performance.

For detailed architecture diagrams, component hierarchies, and technology decision logs, please read our [ARCHITECTURE.md](./ARCHITECTURE.md) and [PERFORMANCE_REPORT.md](./PERFORMANCE_REPORT.md). For corrections to the original PDF specifications, see [ERRATA.md](./ERRATA.md).

## 🛠 Setup Instructions

### Prerequisites
- Node.js 20 LTS or higher
- npm, yarn, or pnpm

### 1. Clone the repository
```bash
git clone https://github.com/ZethetaIntern/[your-repo-name].git
cd stock-screener
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_WS_URL=ws://localhost:3000/api/realtime
```

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🧪 Available Scripts

- `npm run dev`: Starts the Next.js development server.
- `npm run build`: Creates an optimized production build.
- `npm run start`: Starts the production server.
- `npm run lint`: Runs ESLint to ensure code quality.
- `npm run test`: Executes the Vitest suite (aiming for >70% coverage).

## 📚 Known Limitations & Future Improvements
- **Live Market Data Integration:** Currently powered by mock mathematical simulations. Future builds should integrate directly with real NSE/BSE tick feeds.
- **Server-Side Filtering:** Moving the filter engine execution to the backend/database level via SQL queries would allow handling universes larger than 50,000 stocks.
- **Advanced Charting Tools:** Adding custom user drawings (trendlines, fibonacci retracements) on the lightweight-charts instance.
