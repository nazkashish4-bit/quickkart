import React, { useState } from 'react';
import CustomerApp from './pages/CustomerApp';
import RiderApp from './pages/RiderApp';
import { AdminDashboard } from './pages/AdminDashboard';
import { LoginScreen } from './pages/LoginScreen';

export default function App() {
  const [role, setRole] = useState(null); // 'customer' | 'rider' | 'admin' | null
  const [user, setUser] = useState(null);

  if (!role) {
    return <LoginScreen onLogin={(r, u) => { setRole(r); setUser(u); }} />;
  }

  return (
    <div className="min-h-screen bg-[#F4F6FB] flex flex-col">
      {role === 'customer' && <CustomerApp currentRole={role} onRoleSwitch={() => setRole(null)} />}
      {role === 'rider' && <RiderApp currentRole={role} onRoleSwitch={() => setRole(null)} />}
      {role === 'admin' && <AdminDashboard onSwitchRole={() => setRole(null)} />}
    </div>
  );
}
