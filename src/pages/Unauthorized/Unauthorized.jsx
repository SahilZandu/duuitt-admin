import React from "react";
import { useLocation, Link } from "react-router-dom";

const Unauthorized = () => {
  const location = useLocation();
  const message = location.state?.message || "You do not have permission to view this page.";

  // Debug log to inspect state and storage
  try {
    const userString = localStorage.getItem("user");
    const user = userString ? JSON.parse(userString) : null;
    const token = localStorage.getItem("accessToken");
    console.log("[Unauthorized] state:", location.state, "user:", user, "token?", Boolean(token));
  } catch (e) {
    console.log("[Unauthorized] error parsing stored user", e);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="max-w-lg w-full bg-white shadow rounded-xl p-8 text-center">
        <div className="mx-auto mb-4 h-16 w-16 flex items-center justify-center rounded-full bg-red-100 text-red-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" d="M12 2a10 10 0 100 20 10 10 0 000-20zM9.172 8.757a1 1 0 011.414 0L12 10.172l1.414-1.415a1 1 0 011.414 1.415L13.414 11.586l1.414 1.414a1 1 0 01-1.414 1.415L12 13l-1.414 1.415a1 1 0 01-1.414-1.415l1.414-1.414-1.414-1.414a1 1 0 010-1.415z" clipRule="evenodd" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex items-center justify-center gap-3">
          <Link to="/dashboard" className="px-5 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">Go to Dashboard</Link>
          <Link to="/" className="px-5 py-2 rounded-lg bg-gray-100 text-gray-800 hover:bg-gray-200">Login</Link>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
