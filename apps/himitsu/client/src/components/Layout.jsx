import { Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Header from './Header';
import LoadingSpinner from './LoadingSpinner';

const Layout = () => {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" /}>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header /}>
      <main className="container mx-auto px-4 py-8">
        <Outlet /}>
      </main>
    </div>
  );
};

export default Layout;