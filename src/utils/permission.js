// START HERE
// permission.js

import axios from "axios";

/**
 * Fetch user data (including permissions) from API or localStorage
 */
export const fetchUserPermissions = async () => {
  try {
    console.log("Fetching user data from API...");

    const accessToken = localStorage.getItem("accessToken"); // Adjust if your token key is different
    const userId = localStorage.getItem("user_id");

    if (!accessToken || !userId) {
      console.warn("No access token or userId found in localStorage.");
      return {};
    }

    // Call API to get user details
    const res = await axios.get(
      `${
        import.meta.env.VITE_BACKEND_BASE_URL
      }admin/edit-admin-team-member/${userId}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    console.log("API response object:", res);
    // console.log("API response data:", res.data);

    // Response structure may vary, so handle both cases
    const fetchedUser = res.data?.data || res.data?.admin;
    console.log("Fetched user object:", fetchedUser);

    // Extract permissions from the nested role structure
    const userPermissions =
      fetchedUser?.role?.permissions || fetchedUser?.permissions || {};
    console.log("User Permissions (from API):", userPermissions);

    // Save in localStorage for later use
    localStorage.setItem(
      "user",
      JSON.stringify({ ...fetchedUser, permissions: userPermissions })
    );

    return userPermissions;
  } catch (error) {
    console.error("Error fetching user permissions from API:", error);

    // Fallback to localStorage if API fails
    const fallbackUser = JSON.parse(localStorage.getItem("user"));
    const fallbackPermissions =
      fallbackUser?.role?.permissions || fallbackUser?.permissions || {};
    console.log(
      "User Permissions (from localStorage fallback):",
      fallbackPermissions
    );

    return fallbackPermissions;
  }
};

/**
 * Check if user has specific permission for a module
 * @param {object} permissions - userPermissions object
 * @param {string} module - e.g. "Vendors"
 * @param {string} action - e.g. "vendor_list", "vendor_add"
 * @returns {boolean}
 */
export const hasPermission = (permissions, module, action) => {
  if (!permissions) return false;

  const actionMatches = (entry) => {
    if (!entry) return false;
    if (Array.isArray(entry)) {
      return entry.some((p) =>
        typeof p === "string" ? p === action : p?.name === action
      );
    }
    return false;
  };

  // 1) Direct exact-key lookup
  if (permissions[module] && actionMatches(permissions[module])) return true;

  // 2) Case-insensitive module key lookup
  const key = Object.keys(permissions).find(
    (k) => k && typeof k === "string" && k.toLowerCase() === module.toLowerCase()
  );
  if (key && actionMatches(permissions[key])) return true;

  // 3) Fallback: search across all groups (when server groups by type)
  for (const value of Object.values(permissions)) {
    if (actionMatches(value)) return true;
  }

  return false;
};

// END HERE
