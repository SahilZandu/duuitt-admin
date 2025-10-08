// utils/auth.js
export const logOut = (navigate) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user_id");
    localStorage.removeItem("user");
    localStorage.removeItem("openSubMenu");
    console.log("Logged out successfully");
  } else {
    console.warn("No token found in localStorage.");
  }
  navigate("/");
};
