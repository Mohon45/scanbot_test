import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getUserPurchases } from '../services/api';
import { useUser } from '../contexts/UserContext';

export default function ProfilePanel({ isOpen, onClose }) {
  const { user } = useUser();
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && user?.id) {
      setLoading(true);
      getUserPurchases(user.id)
        .then(data => setPurchases(data))
        .catch(() => toast.error("Failed to load your purchases"))
        .finally(() => setLoading(false));
    }
  }, [isOpen, user?.id]);

  if (!isOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />
      
      <div className="fixed inset-y-0 right-0 w-full md:w-[480px] bg-gray-950 border-l border-gray-800 shadow-2xl z-50 flex flex-col transform transition-transform duration-300">
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/20">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-white text-lg font-bold">My Profile</h2>
              <p className="text-gray-400 text-sm">@{user?.username}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden p-6">
          <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-4">Your Purchases</h3>
          
          {loading ? (
            <div className="flex justify-center py-10">
              <span className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
            </div>
          ) : purchases.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-800 rounded-2xl">
              <span className="text-4xl mb-3 block opacity-50">🛍️</span>
              <p className="text-gray-400 font-medium">No purchases yet</p>
              <p className="text-gray-600 text-sm mt-1">Check out the live drops!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {purchases.map(purchase => (
                <div key={purchase.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex gap-4">
                  {purchase.drop.imageUrl ? (
                    <img src={purchase.drop.imageUrl} alt={purchase.drop.name} className="w-20 h-20 rounded-lg object-cover bg-gray-800" />
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-indigo-900 via-purple-900 to-gray-900 flex items-center justify-center text-3xl">
                      👟
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="text-white font-bold">{purchase.drop.name}</h4>
                    <p className="text-indigo-400 font-semibold mb-2">${parseFloat(purchase.pricePaid).toFixed(2)}</p>
                    <div className="text-xs text-gray-500 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {new Date(purchase.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
