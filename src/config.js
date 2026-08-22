export const BACKEND_URL = import.meta.env.PROD 
    ? "https://inventory-system-backend-six.vercel.app" 
    : "http://localhost:4000";

export const SOCKET_ENABLED = !import.meta.env.PROD; // Disable socket on Vercel production

export const SCANBOT_LICENSE_KEY =
    import.meta.env.VITE_SCANBOT_LICENSE_KEY ||
    "hKByD3qrwcOTvD4ysfmhaSsJZGgdNx" +
    "UrCJg0dXxD6gdanO6jmwhOfpt/mViH" +
    "+z5Bhf4ohQSxHsiTvpl6lNEJ21qYZu" +
    "sTeU77dqJ+QXddJhvg7xIXak2czRvU" +
    "FWj+4OHj94+B8RXmw1ZQ8GYBR64suM" +
    "jM46+UB3z5Rf8CQ1NtH6diECM8/EBQ" +
    "S/y1Tubvsydr+yrsafuOew9sr1Wrc+" +
    "vuSJCtTDkPqN5PbR7OhFKcboUgfkJF" +
    "d9EQiRBpcD07Z+qoN5mtpT5ga12Y/n" +
    "7A6PWhZOq5jRf8oHPFsdkHaK+GLj7f" +
    "n8l0unZ4+06YN7MuDAW5A8IiBHMXIl" +
    "oNTwaJTOaulQ==\nU2NhbmJvdFNESw" +
    "psb2NhbGhvc3R8c3VzaGktcHJhaXNp" +
    "bmctcGVkb21ldGVyLm5ncm9rLWZyZW" +
    "UuZGV2CjE3ODc5NjE1OTkKODM4ODYw" +
    "Nwo4\n";
