import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SuperAdminPage from './pages/SuperAdminPage';
import AdminPage from './pages/AdminPage';
import SecondaryAdminPage from './pages/admin/SecondaryAdminPage';
import PrimaryAdminPage from './pages/admin/PrimaryAdminPage';
import BuyerJoinPage from './pages/BuyerJoinPage';
import './styles/global.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SuperAdminPage />} />
        <Route path="/superadmin" element={<SuperAdminPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/secondary" element={<SecondaryAdminPage />} />
        <Route path="/admin/primary" element={<PrimaryAdminPage />} />
        <Route path="/buyer/join" element={<BuyerJoinPage />} />
      </Routes>
    </Router>
  );
}

export default App;
