import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { getActiveDrops, getUserReservations } from "../../services/api";
import { useSocket } from "../../contexts/SocketContext";
import { SOCKET_ENABLED } from "../../config";
import { useUser } from "../../contexts/UserContext";
import DropCard from "../../components/DropCard";
import CartPanel from "../../components/CartPanel";
import ProfilePanel from "../../components/ProfilePanel";

export default function Dashboard() {
    const [drops, setDrops] = useState([]);
    const [reservations, setReservations] = useState({});
    const [loading, setLoading] = useState(true);
    const [cartOpen, setCartOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const socket = useSocket();
    const { user, logout } = useUser();

    useEffect(() => {
        const load = async () => {
            try {
                const [dropsData, reservationsData] = await Promise.all([
                    getActiveDrops(),
                    getUserReservations(user.id),
                ]);
                setDrops(dropsData);
                const resMap = {};
                reservationsData.forEach((r) => {
                    resMap[r.dropId] = r;
                });
                setReservations(resMap);
            } catch {
                toast.error("Failed to load drops");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [user.id]);

    useEffect(() => {
        if (!socket) return;

        socket.on("stock:updated", ({ dropId, availableStock }) => {
            setDrops((prev) =>
                prev.map((d) =>
                    d.id === dropId ? { ...d, availableStock } : d,
                ),
            );
        });

        socket.on(
            "purchase:completed",
            ({ dropId, availableStock, purchaser, purchaseId }) => {
                setDrops((prev) =>
                    prev.map((d) => {
                        if (d.id !== dropId) return d;
                        const newEntry = {
                            id: purchaseId,
                            createdAt: new Date().toISOString(),
                            user: { username: purchaser.username },
                        };
                        const updatedPurchases = [
                            newEntry,
                            ...(d.purchases || []),
                        ].slice(0, 3);
                        return {
                            ...d,
                            availableStock,
                            purchases: updatedPurchases,
                        };
                    }),
                );
            },
        );

        socket.on("reservation:expired", ({ dropId, userId }) => {
            if (userId === user?.id) {
                setReservations((prev) => {
                    const next = { ...prev };
                    delete next[dropId];
                    return next;
                });
                toast("Your reservation expired", { icon: "⏰" });
            }
        });

        return () => {
            socket.off("stock:updated");
            socket.off("purchase:completed");
            socket.off("reservation:expired");
        };
    }, [socket, user]);

    const handleReserved = useCallback((dropId, reservation) => {
        setReservations((prev) => ({ ...prev, [dropId]: reservation }));
    }, []);

    const handlePurchased = useCallback((dropId) => {
        setReservations((prev) => {
            const next = { ...prev };
            delete next[dropId];
            return next;
        });
    }, []);

    const handleExpired = useCallback((dropId) => {
        setReservations((prev) => {
            const next = { ...prev };
            delete next[dropId];
            return next;
        });
    }, []);

    const cartCount = Object.keys(reservations).length;

    return (
        <div className="min-h-screen bg-gray-950">
            <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-30 backdrop-blur-sm">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">👟</span>
                        <h1 className="text-white font-bold text-xl">
                            Sneaker Drop
                        </h1>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-4">
                        {SOCKET_ENABLED && (
                            <div className="flex items-center gap-2">
                                <span
                                    className={`w-2 h-2 rounded-full ${socket?.connected ? "bg-green-400 animate-pulse" : "bg-red-400"}`}
                                />
                                <span className="text-gray-400 text-sm hidden sm:inline">
                                    {socket?.connected ? "Live" : "Reconnecting..."}
                                </span>
                            </div>
                        )}

                        <div className="h-5 w-px bg-gray-700" />

                        <button
                            onClick={() => setCartOpen(true)}
                            className="relative flex items-center gap-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm font-medium transition-colors"
                        >
                            <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
                                />
                            </svg>
                            <span className="hidden sm:inline">Cart</span>
                            {cartCount > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-indigo-600 text-white text-xs font-bold rounded-full flex items-center justify-center leading-none">
                                    {cartCount}
                                </span>
                            )}
                        </button>

                        <div className="h-5 w-px bg-gray-700" />

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setProfileOpen(true)}
                                className="text-gray-300 hover:text-white text-sm font-medium hidden sm:inline flex items-center gap-2 bg-gray-800/50 hover:bg-gray-800 px-3 py-1.5 rounded-full transition-colors"
                            >
                                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-[10px] text-white font-bold">
                                    {user?.username?.[0]?.toUpperCase()}
                                </div>
                                {user?.username}
                            </button>
                            <button
                                onClick={logout}
                                className="text-gray-500 hover:text-gray-300 text-sm transition-colors"
                            >
                                Sign out
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
                <div className="mb-8 flex items-end justify-between">
                    <div>
                        <h2 className="text-white text-2xl font-bold">
                            Live Drops
                        </h2>
                        <p className="text-gray-500 text-sm mt-1">
                            Reserve items before they sell out — you have 60
                            seconds to purchase
                        </p>
                    </div>
                    {cartCount > 0 && (
                        <button
                            onClick={() => setCartOpen(true)}
                            className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors flex items-center gap-1.5"
                        >
                            {cartCount} item{cartCount > 1 ? "s" : ""} in cart
                            <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                                />
                            </svg>
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className="bg-gray-900 border border-gray-800 rounded-2xl h-96 animate-pulse"
                            />
                        ))}
                    </div>
                ) : drops.length === 0 ? (
                    <div className="text-center py-32 border border-dashed border-gray-800 rounded-2xl">
                        <div className="text-5xl mb-4">📭</div>
                        <p className="text-gray-400 text-lg font-medium">
                            No active drops right now
                        </p>
                        <p className="text-gray-600 text-sm mt-2">
                            Check back soon for the next drop
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {drops.map((drop) => (
                            <DropCard
                                key={drop.id}
                                drop={drop}
                                reservation={reservations[drop.id]}
                                onReserved={handleReserved}
                                onOpenCart={() => setCartOpen(true)}
                                onReservationExpired={handleExpired}
                            />
                        ))}
                    </div>
                )}
            </main>

            <CartPanel
                isOpen={cartOpen}
                onClose={() => setCartOpen(false)}
                reservations={reservations}
                drops={drops}
                onPurchased={handlePurchased}
                onExpired={handleExpired}
            />

            <ProfilePanel 
                isOpen={profileOpen}
                onClose={() => setProfileOpen(false)}
            />
        </div>
    );
}
