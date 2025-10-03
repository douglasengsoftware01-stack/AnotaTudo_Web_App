import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { ClientsPage } from '../Clients/ClientsPage';
import { ExcursionsPage } from '../Excursions/ExcursionsPage';
import { ReportsPage } from '../Reports/ReportsPage';
import { ProfilePage } from '../Profile/ProfilePage';

export function MainLayout() {
  const [currentPage, setCurrentPage] = useState('clients');

  const renderPage = () => {
    switch (currentPage) {
      case 'clients':
        return <ClientsPage />;
      case 'excursions':
        return <ExcursionsPage />;
      case 'reports':
        return <ReportsPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <ClientsPage />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="flex-1 overflow-auto">
        <div className="p-8">{renderPage()}</div>
      </main>
    </div>
  );
}
