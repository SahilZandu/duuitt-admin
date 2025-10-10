import React, { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { fetchUserPermissions, hasPermission } from "../../utils/permission";

const RequirePermission = ({ module, action }) => {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        const userString = localStorage.getItem("user");
        const user = userString ? JSON.parse(userString) : null;
        //  console.log("[RequirePermission] module/action:", module, action);
        //  console.log("[RequirePermission] user:", user?.type, user?._id || user?.id);

        // Bypass for super_admin
        if (user?.type === "super_admin") {
          //  console.log("[RequirePermission] super_admin bypass -> allowed");
          if (mounted) {
            setAllowed(true);
            setLoading(false);
          }
          return;
        }

        const perms = await fetchUserPermissions();
        //    console.log("[RequirePermission] fetched perms:", perms);
        if (!mounted) return;
        const ok = hasPermission(perms, module, action);
        //  console.log("[RequirePermission] decision ->", ok);
        setAllowed(ok);
      } catch (e) {
        console.log("[RequirePermission] error while checking permission", e);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    run();
    return () => {
      mounted = false;
    };
  }, [module, action]);

  if (loading) {
    return null; // or a spinner if you prefer
  }

  if (!allowed) {
    return (
      <Navigate
        to="/unauthorized"
        state={{
          from: location,
          message: "Access to this page has not been granted to your role.",
        }}
        replace
      />
    );
  }

  return <Outlet />;
};

export default RequirePermission;
