import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from './components/ToastContainer';
import { SkillSwapProvider } from './context/SkillSwapContext';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';

const MarketplacePage = lazy(() =>
  import('./pages/MarketplacePage').then((m) => ({ default: m.MarketplacePage }))
);
const WalletPage = lazy(() =>
  import('./pages/WalletPage').then((m) => ({ default: m.WalletPage }))
);
const SessionsPage = lazy(() =>
  import('./pages/SessionsPage').then((m) => ({ default: m.SessionsPage }))
);
const MentorDeskPage = lazy(() =>
  import('./pages/MentorDeskPage').then((m) => ({ default: m.MentorDeskPage }))
);

const RouteFallback = () => (
  <div className="space-y-4">
    <div className="h-24 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="h-44 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      <div className="h-44 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
      <div className="h-44 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
    </div>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <SkillSwapProvider>
        <AppLayout>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/marketplace" element={<MarketplacePage />} />
              <Route path="/wallet" element={<WalletPage />} />
              <Route path="/sessions" element={<SessionsPage />} />
              <Route path="/mentor" element={<MentorDeskPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AppLayout>
        <ToastContainer />
      </SkillSwapProvider>
    </BrowserRouter>
  );
}
