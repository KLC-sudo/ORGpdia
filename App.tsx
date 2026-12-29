import React, { useEffect, useRef } from 'react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import ServicesSection from './components/ServicesSection';
import ApproachSection from './components/ApproachSection';
import PartnersSection from './components/PartnersSection';
import TeamSection from './components/TeamSection';
import GallerySection from './components/GallerySection';
import BlogSection from './components/BlogSection';
import ContactFooter from './components/ContactFooter';
import { ContentProvider, useContent } from './ContentContext';
import AdminDashboard from './components/admin/AdminDashboard';
import LoginPage from './components/LoginPage';

const AppContent: React.FC = () => {
  const { isAdmin, setIsAdmin, content } = useContent();
  const [clickCount, setClickCount] = React.useState(0);
  const [lastClickTime, setLastClickTime] = React.useState(0);
  const [showLogin, setShowLogin] = React.useState(false);
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [checkingAuth, setCheckingAuth] = React.useState(true);
  const initialUrlChecked = useRef(false);

  useEffect(() => {
    checkAuth();

    const handleKeyPress = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        if (!isAuthenticated) setShowLogin(true);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isAuthenticated]);

  useEffect(() => {
    if (!checkingAuth && !initialUrlChecked.current) {
      initialUrlChecked.current = true;
      if (window.location.pathname === '/admin/login') {
        if (!isAuthenticated) {
          setShowLogin(true);
        } else {
          setIsAdmin(true);
        }
      }
    }
  }, [checkingAuth, isAuthenticated]);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/verify');
      if (response.ok) setIsAuthenticated(true);
    } catch (error) {
      console.log('Not authenticated');
    } finally {
      setCheckingAuth(false);
    }
  };

  const handleAdminToggle = () => {
    const now = Date.now();
    if (now - lastClickTime > 1000) {
      setClickCount(1);
    } else {
      setClickCount(prev => prev + 1);
    }
    setLastClickTime(now);
    if (clickCount >= 2) {
      setShowLogin(true);
      setClickCount(0);
    }
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setShowLogin(false);
    setIsAdmin(true);
    if (window.location.pathname === '/admin/login') {
      window.history.replaceState({}, '', '/');
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setIsAuthenticated(false);
      setIsAdmin(false);
      setShowLogin(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-pdi-surface flex items-center justify-center">
        <div className="text-pdi-on-surface text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pdi-primary mx-auto mb-4" />
          <p className="text-body-sm opacity-60">Loading...</p>
        </div>
      </div>
    );
  }

  if (showLogin && !isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  if (isAdmin && isAuthenticated) {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  return (
    <div className="min-h-screen bg-pdi-surface flex flex-col">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <AboutSection />
        <ServicesSection />
        <ApproachSection />
        <BlogSection />
        <GallerySection />
        <PartnersSection />
        <TeamSection />
      </main>
      <ContactFooter />

      {/* Invisible Admin Toggle */}
      <button
        onClick={handleAdminToggle}
        className="fixed bottom-4 right-4 w-12 h-12 rounded-full bg-transparent hover:bg-gray-100/10 transition-all duration-300 opacity-0 hover:opacity-20 cursor-default z-50"
        aria-label="Admin Access"
        title=""
      />
    </div>
  );
};

function App() {
  return (
    <ContentProvider>
      <AppContent />
    </ContentProvider>
  );
}

export default App;