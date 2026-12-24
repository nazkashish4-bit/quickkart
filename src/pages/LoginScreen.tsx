import React, { useState } from 'react';
import { ShoppingBag, Truck, Store, Shield, ArrowRight, Lock, Mail, User } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (role: 'customer' | 'rider' | 'admin', userDetails: { name: string; email: string }) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<'customer' | 'rider' | 'admin'>('customer');
  const [email, setEmail] = useState('customer@quickkart.com');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('Rahul Sharma');

  const handleRoleSelect = (role: 'customer' | 'rider' | 'admin') => {
    setSelectedRole(role);
    if (role === 'customer') {
      setEmail('customer@quickkart.com');
      setName('Rahul Sharma');
    } else if (role === 'rider') {
      setEmail('rider@quickkart.com');
      setName('Vijay Kumar (Rider #401)');
    } else if (role === 'admin') {
      setEmail('admin@quickkart.com');
      setName('Dark Store Manager');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(selectedRole, { name, email });
  };

  return (
    <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        {/* Top Brand Banner */}
        <div className="bg-[#F8CB46] p-6 text-center relative">
          <div className="absolute top-3 right-3 bg-black/10 px-2.5 py-1 rounded-full text-xs font-bold text-[#1C1C1C]">
            ⚡ 10-Min Delivery
          </div>
          <div className="w-16 h-16 bg-[#0C831F] text-white rounded-2xl mx-auto flex items-center justify-center shadow-md mb-2">
            <ShoppingBag size={32} />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-[#1C1C1C]">QuickKart</h1>
          <p className="text-xs font-semibold text-[#1C1C1C]/80 mt-0.5">Hyperlocal Blinkit-Style Delivery App</p>
        </div>

        {/* Role Selector Tabs */}
        <div className="p-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
            Select Portal & Role
          </label>
          <div className="grid grid-cols-3 gap-2 mb-6">
            <button
              type="button"
              onClick={() => handleRoleSelect('customer')}
              className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all ${
                selectedRole === 'customer'
                  ? 'border-[#0C831F] bg-[#0C831F]/5 text-[#0C831F]'
                  : 'border-gray-200 hover:border-gray-300 text-gray-600'
              }`}
            >
              <ShoppingBag size={20} className="mb-1" />
              <span className="text-xs font-bold">Customer</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleSelect('rider')}
              className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all ${
                selectedRole === 'rider'
                  ? 'border-[#0C831F] bg-[#0C831F]/5 text-[#0C831F]'
                  : 'border-gray-200 hover:border-gray-300 text-gray-600'
              }`}
            >
              <Truck size={20} className="mb-1" />
              <span className="text-xs font-bold">Rider</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleSelect('admin')}
              className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all ${
                selectedRole === 'admin'
                  ? 'border-[#0C831F] bg-[#0C831F]/5 text-[#0C831F]'
                  : 'border-gray-200 hover:border-gray-300 text-gray-600'
              }`}
            >
              <Store size={20} className="mb-1" />
              <span className="text-xs font-bold">Dark Store</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Your Name / Display Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-[#0C831F] focus:bg-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Email ID</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-[#0C831F] focus:bg-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-[#0C831F] focus:bg-white"
                  required
                />
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
              <span className="font-bold">Demo Login:</span> Use pre-filled credentials for <span className="font-bold">{selectedRole.toUpperCase()}</span> portal. Securely isolated role permissions active.
            </div>

            <button
              type="submit"
              className="w-full bg-[#0C831F] hover:bg-[#0a6e19] text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-green-600/20 transition-all flex items-center justify-center space-x-2"
            >
              <span>Login to {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Portal</span>
              <ArrowRight size={18} />
            </button>
          </form>
        </div>

        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span>🔒 End-to-End Secure</span>
          <span>QuickKart v2.5 Enterprise</span>
        </div>
      </div>
    </div>
  );
};
