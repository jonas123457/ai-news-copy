import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { apiJson } from '@/lib/api';
import { UserProfile } from '@/lib/types';
import { ArticlePage } from '@/pages/ArticlePage';
import { BriefingListPage, BriefingPage } from '@/pages/BriefingPage';
import { HomePage } from '@/pages/HomePage';
import { ProfilePage } from '@/pages/ProfilePage';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    apiJson<UserProfile>('/api/me')
      .then(setUser)
      .catch(() => setUser({ userId: '', name: '', isLocalDev: false }));
  }, []);

  return (
    <AppShell userName={user?.name}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/articles/:id" element={<ArticlePage />} />
        <Route path="/briefings" element={<BriefingListPage />} />
        <Route path="/briefings/:id" element={<BriefingPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
