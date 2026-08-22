import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { createReservation } from '../services/api';
import { useUser } from '../contexts/UserContext';
import CountdownTimer from './CountdownTimer';

export default function DropCard({ drop, reservation, onReserved, onOpenCart, onReservationExpired }) {
  const { user } = useUser();
  const [reserving, setReserving] = useState(false);

  const handleReserve = async () => {
    setReserving(true);
    try {
      const res = await createReservation(drop.id, user.id);
      onReserved(drop.id, res);
      onOpenCart();
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'OUT_OF_STOCK') toast.error('Item just sold out — try another!');
      else if (code === 'ALREADY_RESERVED') toast.error('Already in your cart.');
      else toast.error(err.response?.data?.error || 'Reservation failed. Try again.');
    } finally {
      setReserving(false);
    }
  };

  const handleExpire = useCallback(() => onReservationExpired(drop.id), [drop.id, onReservationExpired]);

  const stockPercent = drop.totalStock > 0 ? (drop.availableStock / drop.totalStock) * 100 : 0;
  const isSoldOut = drop.availableStock === 0;
  const isLowStock = drop.availableStock > 0 && drop.availableStock <= 5;
  const isReserved = !!reservation;

  return (
    <div className={`bg-gray-900 border rounded-2xl overflow-hidden flex flex-col shadow-xl transition-all duration-300 ${isReserved ? 'border-indigo-500/60 ring-1 ring-indigo-500/20' : 'border-gray-800'}`}>
      <div className="relative">
        {drop.imageUrl ? (
          <img src={drop.imageUrl} alt={drop.name} className="w-full h-52 object-cover" />
        ) : (
          <div className="w-full h-52 bg-gradient-to-br from-indigo-900 via-purple-900 to-gray-900 flex items-center justify-center">
            <span className="text-7xl">👟</span>
          </div>
        )}

        {isReserved && (
          <div className="absolute top-3 left-3 bg-indigo-600 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-lg">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            In Cart
          </div>
        )}

        {isLowStock && !isSoldOut && !isReserved && (
          <div className="absolute top-3 right-3 bg-yellow-500 text-black text-xs font-bold px-2 py-1 rounded-full">
            LOW STOCK
          </div>
        )}

        {isSoldOut && !isReserved && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-bold text-xl tracking-widest uppercase">Sold Out</span>
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1 gap-4">
        <div>
          <h2 className="text-white font-bold text-lg leading-snug">{drop.name}</h2>
          {drop.description && (
            <p className="text-gray-400 text-sm mt-1 line-clamp-2">{drop.description}</p>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-white">
            ${parseFloat(drop.price).toFixed(2)}
          </span>
          <span className={`text-sm font-semibold ${isSoldOut && !isReserved ? 'text-red-400' : isLowStock ? 'text-yellow-400' : 'text-green-400'}`}>
            {isSoldOut && !isReserved ? 'Sold out' : `${drop.availableStock} remaining`}
          </span>
        </div>

        <div className="space-y-1">
          <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${stockPercent > 50 ? 'bg-green-500' : stockPercent > 20 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${stockPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-600">
            <span>0</span>
            <span>{drop.totalStock} total</span>
          </div>
        </div>

        {isReserved ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between bg-gray-800/80 rounded-lg px-3 py-2">
              <span className="text-gray-400 text-xs">Expires in</span>
              <CountdownTimer expiresAt={reservation.expiresAt} onExpire={handleExpire} />
            </div>
            <button
              onClick={onOpenCart}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg py-3 transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
              </svg>
              Go to Cart & Purchase
            </button>
          </div>
        ) : (
          <button
            onClick={handleReserve}
            disabled={reserving || isSoldOut}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-3 transition-colors flex items-center justify-center gap-2"
          >
            {reserving ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Reserving...
              </>
            ) : isSoldOut ? (
              'Sold Out'
            ) : (
              'Reserve Now'
            )}
          </button>
        )}


      </div>
    </div>
  );
}
