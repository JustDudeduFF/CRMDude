import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from '../features/auth/Login'
import New_Dashboard from './DashboardRoutes';
import { PermissionProvider } from '../shared/permissions/PermissionProvider';





function App() {
  return (
    
    <PermissionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" Component={Login} />
          <Route path="/dashboard/*" Component={New_Dashboard} />
        </Routes>
      </BrowserRouter>
    </PermissionProvider>
  );
}

export default App;

