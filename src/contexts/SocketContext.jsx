import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { BACKEND_URL, SOCKET_ENABLED } from "../config";

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        if (!SOCKET_ENABLED) return;

        const s = io(BACKEND_URL, {
            transports: ["polling", "websocket"],
        });
        setSocket(s);
        return () => s.disconnect();
    }, []);

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
}

export const useSocket = () => useContext(SocketContext);
