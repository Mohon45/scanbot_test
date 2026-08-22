# Inventory System Frontend

This is the frontend application for the Sneaker Drop Inventory System. It is built using **React** and **Vite**, with **TailwindCSS** for styling. It features real-time stock updates via **Socket.io**.

## Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)

## Setup & Installation

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

## Development

To start the development server with hot-module replacement (HMR), run:

```bash
npm run dev
```

The application will typically be available at `http://localhost:5173/` or `http://localhost:3000/`.

**Note:** The frontend expects the backend server to be running. If the backend is running on a different port, make sure your Vite proxy configuration in `vite.config.js` properly routes `/api` and `/socket.io` requests to the backend server. The default proxy URL is usually set up for `http://localhost:5000` or `http://localhost:4000`.

## Production Build

To build the application for production, run:

```bash
npm run build
```

The compiled assets will be placed in the `dist` directory. You can preview the production build locally by running:

```bash
npm run preview
```

## Technologies Used

- **React 18**
- **Vite** (Build tool)
- **TailwindCSS** (Styling)
- **Axios** (HTTP client for API requests)
- **Socket.io-client** (Real-time updates)
- **React Hot Toast** (Notifications)
