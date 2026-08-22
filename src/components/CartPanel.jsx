import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { completePurchase } from '../services/api';
import { useUser } from '../contexts/UserContext';
import CountdownTimer from './CountdownTimer';

function CartItem({ drop, reservation, onPurchased, onExpired }) {
  const { user } = useUser();
  const [purchasing, setPurchasing] = useState(false);

  const timeLeft = new Date(reservation.expiresAt).getTime() - Date.now();
  const totalDuration = 60 * 1000;
  const progress = Math.max(0, Math.min(100, (timeLeft / totalDuration) * 100));

  const handlePurchase = async () => {
    setPurchasing(true);
    try {
      await completePurchase(reservation.id, user.id);
      onPurchased(drop.id);
      toast.success(`${drop.name} — purchase complete! 🎉`);
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'RESERVATION_EXPIRED') {
        toast.error('Reservation expired before purchase.');
        onExpired(drop.id);
      } else {
        toast.error(err.response?.data?.error || 'Purchase failed. Try again.');
      }
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <div className="bg-gray-800/60 border border-gray-700/50 rounded-xl overflow-hidden">
      <div className="flex gap-4 p-4">
        <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-indigo-900 to-purple-900 flex items-center justify-center flex-shrink-0 overflow-hidden">
          {drop.imageUrl ? (
            <img src={drop.imageUrl} alt={drop.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-2xl">👟</span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm leading-snug truncate">{drop.name}</p>
          <p className="text-indigo-400 font-bold text-base mt-0.5">
            ${parseFloat(drop.price).toFixed(2)}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-gray-500 text-xs">Expires in</span>
            <CountdownTimer expiresAt={reservation.expiresAt} onExpire={() => onExpired(drop.id)} />
          </div>
        </div>
      </div>

      <div className="px-4 pb-1">
        <div className="w-full bg-gray-700 rounded-full h-1 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${progress > 50 ? 'bg-green-500' : progress > 20 ? 'bg-yellow-500' : 'bg-red-500'}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="p-4 pt-3">
        <button
          onClick={handlePurchase}
          disabled={purchasing}
          className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-2.5 text-sm transition-colors flex items-center justify-center gap-2"
        >
          {purchasing ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Complete Purchase
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default function CartPanel({ isOpen, onClose, reservations, drops, onPurchased, onExpired }) {
  const cartItems = Object.entries(reservations)
    .map(([dropId, reservation]) => ({
      drop: drops.find((d) => d.id === dropId),
      reservation,
    }))
    .filter((item) => item.drop);

  const total = cartItems.reduce((sum, { drop }) => sum + parseFloat(drop.price), 0);

  const handlePurchased = useCallback(
    (dropId) => {
      onPurchased(dropId);
      const remaining = cartItems.filter((i) => i.drop.id !== dropId);
      if (remaining.length === 0) onClose();
    },
    [cartItems, onPurchased, onClose]
  );

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-gray-900 border-l border-gray-800 z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-800">
          <div>
            <h2 className="text-white font-bold text-lg">Your Cart</h2>
            <p className="text-gray-400 text-sm">
              {cartItems.length === 0
                ? 'No reserved items'
                : `${cartItems.length} item${cartItems.length > 1 ? 's' : ''} reserved`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full pb-16 text-center">
              <div className="w-20 h-20 rounded-full bg-gray-800 flex items-center justify-center mb-4">
                <svg className="w-9 h-9 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                </svg>
              </div>
              <p className="text-gray-400 font-medium">Your cart is empty</p>
              <p className="text-gray-600 text-sm mt-1">Reserve an item to get started</p>
              <button
                onClick={onClose}
                className="mt-6 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Browse Drops
              </button>
            </div>
          ) : (
            cartItems.map(({ drop, reservation }) => (
              <CartItem
                key={reservation.id}
                drop={drop}
                reservation={reservation}
                onPurchased={handlePurchased}
                onExpired={onExpired}
              />
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="border-t border-gray-800 px-6 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">Order total</span>
              <span className="text-white font-bold text-xl">${total.toFixed(2)}</span>
            </div>

            <div className="bg-yellow-900/20 border border-yellow-800/40 rounded-lg px-3 py-2.5 flex items-start gap-2">
              <svg className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
              <p className="text-yellow-400 text-xs leading-relaxed">
                Each item must be purchased individually before its timer expires. Unpurchased items are returned to stock.
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
