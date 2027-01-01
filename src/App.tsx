/**
 * App.tsx — Root application with React Router setup
 */

import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Import i18n first so it's initialized before any component renders
import './i18n';

import { AuthProvider } from './context/AuthContext';
import { AccountPage } from './pages/AccountPage';
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { PlayPage } from './pages/PlayPage';

// Halaman pemeriksaan gambar, hanya ada saat pengembangan.
const ScenesPage = import.meta.env.DEV ? lazy(() => import('./pages/ScenesPage')) : null;

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/akun" element={<AccountPage />} />
          <Route path="/lessons" element={<LearnPage />} />
          <Route path="/play/:id" element={<PlayPage />} />
          {ScenesPage && (
            <Route
              path="/adegan"
              element={
                <Suspense fallback={null}>
                  <ScenesPage />
                </Suspense>
              }
            />
          )}
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
