import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { WaterPage } from './pages/WaterPage';
import { PowerPage } from './pages/PowerPage';
import { InternetPage } from './pages/InternetPage';
import { RulesPage } from './pages/RulesPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { FinancialReportModal } from './components/FinancialReportModal';
import { ToastContainer } from './components/ToastContainer';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/water" element={<WaterPage />} />
          <Route path="/power" element={<PowerPage />} />
          <Route path="/internet" element={<InternetPage />} />
          <Route path="/rules" element={<RulesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <FinancialReportModal />
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
