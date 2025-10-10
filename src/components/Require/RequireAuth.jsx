import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { isAuthenticated } from "../../lib/utils/auth";

const RequireAuth = () => {
  const location = useLocation();
  const token = localStorage.getItem("accessToken");
  const userString = localStorage.getItem("user");
  try {
    const user = userString ? JSON.parse(userString) : null;
    //  console.log("[RequireAuth] token?", Boolean(token), "user:", user);
  } catch (e) {
    console.log("[RequireAuth] failed to parse user from localStorage", e);
  }

  if (!isAuthenticated()) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }
  return <Outlet />;
};

export default RequireAuth;
