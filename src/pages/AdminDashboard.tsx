import React, { useState } from 'react';
import { Package, ShoppingBag, Users, Store, Plus, Edit2, Trash2, Save, X, Search, LogOut } from 'lucide-react';

export const AdminDashboard: React.FC<{ onSwitchRole: (role: 'customer' | 'rider' | 'admin') => void }> = ({ onSwitchRole }) => {
  const [activeTab, setActiveTab] = useState<'inventory' | 'orders'>('inventory');
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('qk_products');
    return saved ? JSON.parse(saved) : [];
  });

  const [newProduct, setNewProduct] = useState({ name: '', category: 'fruits-vegetables', price: 0, stock: 10 });

  const addProduct = () => {
    const updated = [...products, { ...newProduct, id: Date.now(), mrp: newProduct.price + 10, inStock: true, image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=300&q=80' }];
    setProducts(updated);
    localStorage.setItem('qk_products', JSON.stringify(updated));
    setNewProduct({ name: '', category: 'fruits-vegetables', price: 0, stock: 10 });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b p-4 flex justify-between items-center sticky top-0 z-10">
        <h1 className="font-bold text-xl flex items-center gap-2"><Store className="text-green-600"/> QuickKart Admin</h1>
        <button onClick={() => onSwitchRole('customer')} className="flex items-center gap-2 text-sm bg-gray-100 px-3 py-2 rounded-lg hover:bg-gray-200"><LogOut size={16}/> Logout</button>
      </header>

      <nav className="flex bg-white p-2 border-b">
        {['inventory', 'orders'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab as any)} className={`px-4 py-2 capitalize font-bold rounded-lg ${activeTab === tab ? 'bg-green-100 text-green-700' : 'text-gray-600'}`}>{tab}</button>
        ))}
      </nav>

      <main className="p-4 flex-1">
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border">
              <h2 className="font-bold mb-3">Add New Item</h2>
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Item Name" className="border p-2 rounded" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})}/>
                <input type="number" placeholder="Price" className="border p-2 rounded" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: parseInt(e.target.value)})}/>
                <button onClick={addProduct} className="col-span-2 bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700">Add to Store</button>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-left"><tr><th className="p-3">Product</th><th className="p-3">Price</th><th className="p-3">Stock</th></tr></thead>
                <tbody>{products.map(p => (
                  <tr key={p.id} className="border-t">
                    <td className="p-3">{p.name}</td>
                    <td className="p-3">₹{p.price}</td>
                    <td className="p-3">{p.stock}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
