import React, { useState, useEffect } from "react";
import Header from "../../../components/Header/Header";
import apiRequest from "../../../lib/utils/apiInstance";
import { fetchUserPermissions, hasPermission } from "../../../utils/permission";

const RolePermission = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [groupedPermissions, setGroupedPermissions] = useState({});
  const [availableTypes, setAvailableTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [userPermissions, setUserPermissions] = useState({});
  const [activeTab, setActiveTab] = useState("roles");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState(null);

  // Make loggedInUser available in the component scope
  const userString = localStorage.getItem("user");
  const loggedInUser = userString ? JSON.parse(userString) : null;

  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    permissions: [],
  });

  // Permission form state
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [permissionFormData, setPermissionFormData] = useState({
    name: "",
    type: "",
    customType: "",
  });

  // Fetch roles and permissions on component mount
  useEffect(() => {
    fetchRoles();
    fetchPermissions();
    loadUserPermissions();
  }, []);

  const loadUserPermissions = async () => {
    try {
      const permissions = await fetchUserPermissions();
      setUserPermissions(permissions);
    } catch (error) {
      console.error("Error loading user permissions:", error);
      // Set empty permissions object as fallback
      setUserPermissions({});
    }
  };

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await apiRequest("GET", "/roles/list");
      if (
        response.data &&
        response.data.statusCode === 200 &&
        response.data.status === "success"
      ) {
        let roleData = response.data.data || [];

        // Get logged-in user
        const userString = localStorage.getItem("user");
        const loggedInUser = userString ? JSON.parse(userString) : null;

        if (loggedInUser) {
          if (loggedInUser.type !== "super_admin") {
            // Filter out super_admin and the logged-in user themselves
            roleData = roleData.filter(
              (role) =>
                role.name !== "super_admin" && role.name !== loggedInUser.type
            );
          }
          // If super_admin, show everything (no filtering)
        }
        setRoles(roleData);
      }
    } catch (error) {
      console.error("Error fetching roles:", error);
      setError("Failed to fetch roles");
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      // Get logged-in user
      const userString = localStorage.getItem("user");
      const loggedInUser = userString ? JSON.parse(userString) : null;

      if (!loggedInUser) {
        setError("User not logged in");
        return;
      }

      let permissionsData = [];

      // If super_admin, fetch everything from API
      if (loggedInUser.type === "super_admin") {
        const response = await apiRequest("GET", "/permissions/list");
        if (
          response.data &&
          response.data.statusCode === 200 &&
          response.data.status === "success"
        ) {
          permissionsData = response.data.data || [];
        }
      } else {
        // For other admins, take permissions from role.permissions
        const rolePerms = loggedInUser.role?.permissions || {};
        permissionsData = Object.values(rolePerms).flat();
      }

      // Group permissions by type
      const grouped = permissionsData.reduce((acc, permission) => {
        const type = permission.type || "other";
        if (!acc[type]) acc[type] = [];
        acc[type].push(permission);
        return acc;
      }, {});
      setGroupedPermissions(grouped);

      // Extract unique types
      const types = [
        ...new Set(permissionsData.map((p) => p.type).filter(Boolean)),
      ];
      setAvailableTypes(types);

      setPermissions(permissionsData);
    } catch (error) {
      console.error("Error fetching permissions:", error);
      setError("Failed to fetch permissions");
    }
  };

  const handleEdit = async (role) => {
    try {
      console.log("handleEdit called with role:", role);

      const response = await apiRequest("GET", `/roles/edit/${role._id}`);
      console.log("API response:", response);

      if (
        response.data &&
        response.data.statusCode === 200 &&
        response.data.status === "success"
      ) {
        const roleData = response.data.data;
        console.log("Fetched roleData:", roleData);

        // Extract permission IDs from nested structure
        let permissionIds = [];
        if (roleData.permissions && typeof roleData.permissions === "object") {
          // Handle nested permissions structure
          Object.values(roleData.permissions).forEach((permissionArray) => {
            if (Array.isArray(permissionArray)) {
              permissionArray.forEach((permission) => {
                if (permission._id) {
                  permissionIds.push(permission._id);
                }
              });
            }
          });
        } else if (Array.isArray(roleData.permissions)) {
          // Handle flat array structure
          permissionIds = roleData.permissions;
        }

        console.log("Extracted permission IDs:", permissionIds);

        setEditingRole(roleData);
        setFormData({
          name: roleData.name || "",
          permissions: permissionIds,
        });
        setShowModal(true);
        console.log("Form data set and modal opened");
      } else {
        console.warn("Unexpected API response:", response.data);
      }
    } catch (error) {
      console.error("Error fetching role details:", error);
      setError("Failed to fetch role details");
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setError("Role name is required");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingRole) {
        // Update existing role
        const response = await apiRequest(
          "POST",
          `/roles/update/${editingRole._id}`,
          {
            name: formData.name.trim(),
            permissions: formData.permissions,
          }
        );

        if (
          response.data &&
          response.data.statusCode === 200 &&
          response.data.status === "success"
        ) {
          setSuccess("Role updated successfully!");
          await fetchRoles();
          setShowModal(false);
          setEditingRole(null);
          setFormData({
            name: "",
            permissions: [],
          });
        } else {
          setError(response.data?.message || "Failed to update role");
        }
      } else {
        // Create new role
        const response = await apiRequest("POST", "/roles", {
          name: formData.name.trim(),
          permissions: formData.permissions,
        });

        if (
          response.data &&
          response.data.statusCode === 200 &&
          response.data.status === "success"
        ) {
          setSuccess("Role created successfully!");
          await fetchRoles();
          setShowModal(false);
          setEditingRole(null);
          setFormData({
            name: "",
            permissions: [],
          });
        } else {
          setError(response.data?.message || "Failed to create role");
        }
      }
    } catch (error) {
      console.error("Error saving role:", error);
      setError(
        error.response?.data?.message || "An error occurred while saving"
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePermissionChange = (permissionId) => {
    setFormData((prev) => ({
      ...prev,
      permissions:
        Array.isArray(prev.permissions) &&
        prev.permissions.includes(permissionId)
          ? prev.permissions.filter((p) => p !== permissionId)
          : [
              ...(Array.isArray(prev.permissions) ? prev.permissions : []),
              permissionId,
            ],
    }));
  };

  // Select all permissions for a specific type
  const handleSelectAllForType = (type) => {
    const typePermissions = groupedPermissions[type] || [];
    const typePermissionIds = typePermissions.map((p) => p._id || p.id);
    const allSelected = typePermissionIds.every(
      (id) =>
        Array.isArray(formData.permissions) && formData.permissions.includes(id)
    );

    setFormData((prev) => ({
      ...prev,
      permissions: allSelected
        ? (Array.isArray(prev.permissions) ? prev.permissions : []).filter(
            (id) => !typePermissionIds.includes(id)
          )
        : [
            ...(Array.isArray(prev.permissions) ? prev.permissions : []),
            ...typePermissionIds.filter(
              (id) =>
                !(
                  Array.isArray(prev.permissions) ? prev.permissions : []
                ).includes(id)
            ),
          ],
    }));
  };

  // Select all permissions
  const handleSelectAll = () => {
    const allPermissionIds = permissions.map((p) => p._id || p.id);
    const allSelected = allPermissionIds.every(
      (id) =>
        Array.isArray(formData.permissions) && formData.permissions.includes(id)
    );

    setFormData((prev) => ({
      ...prev,
      permissions: allSelected ? [] : allPermissionIds,
    }));
  };

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  // Permission management functions
  const handleCreatePermission = async () => {
    const permissionType =
      permissionFormData.type === "other"
        ? permissionFormData.customType.trim()
        : permissionFormData.type.trim();

    if (!permissionFormData.name.trim() || !permissionType) {
      setError("Permission name and type are required");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await apiRequest("POST", "/permissions/create", {
        name: permissionFormData.name.trim(),
        type: permissionType,
      });

      if (
        response.data &&
        response.data.statusCode === 200 &&
        response.data.status === "success"
      ) {
        setSuccess("Permission created successfully!");
        await fetchPermissions();
        setShowPermissionModal(false);
        setPermissionFormData({
          name: "",
          type: "",
          customType: "",
        });
      } else {
        setError(response.data?.message || "Failed to create permission");
      }
    } catch (error) {
      console.error("Error creating permission:", error);
      setError(
        error.response?.data?.message ||
          "An error occurred while creating permission"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePermission = async (permissionId) => {
    if (window.confirm("Are you sure you want to delete this permission?")) {
      try {
        setSaving(true);
        const response = await apiRequest(
          "DELETE",
          `/permissions/delete/${permissionId}`
        );
        if (
          response.data &&
          response.data.statusCode === 200 &&
          response.data.status === "success"
        ) {
          setSuccess("Permission deleted successfully!");
          await fetchPermissions();
        } else {
          setError(response.data?.message || "Failed to delete permission");
        }
      } catch (error) {
        console.error("Error deleting permission:", error);
        setError(
          error.response?.data?.message ||
            "An error occurred while deleting permission"
        );
      } finally {
        setSaving(false);
      }
    }
  };

  const handleDelete = (role) => {
    setRoleToDelete(role);
    setShowDeleteModal(true);
  };

  //  DELETE FUNCTION - Try DELETE first, then GET
  const confirmDelete = async () => {
    if (!roleToDelete) return;

    try {
      setSaving(true);
      setError("");

      let response;
      const roleId = roleToDelete._id;

      // Try DELETE method first (REST compliant)
      try {
        // console.log(`Attempting DELETE /roles/delete/${roleId}`);
        response = await apiRequest("DELETE", `/roles/delete/${roleId}`);
      } catch (deleteError) {
        // If DELETE fails, try GET method as fallback
        console.log(
          `DELETE failed, trying GET /roles/delete/${roleId}`,
          deleteError.message
        );
        response = await apiRequest("GET", `/roles/delete/${roleId}`);
      }

      if (
        response.data &&
        response.data.statusCode === 200 &&
        response.data.status === "success"
      ) {
        setSuccess("Role deleted successfully!");
        await fetchRoles();
        setShowDeleteModal(false);
        setRoleToDelete(null);
      } else {
        setError(
          response.data?.message || "Failed to delete role. Please try again."
        );
      }
    } catch (error) {
      console.error("Error deleting role:", error);
      setError(
        error.response?.data?.message ||
          error.message ||
          "An error occurred while deleting the role"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6">
        <div className="mt-4 sm:mt-6 bg-white rounded-lg shadow p-4 sm:p-6">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="p-4 sm:p-6">
        {/* Success/Error Messages */}
        {success && (
          <div className="mb-4 bg-green-100 border border-green-400 text-green-700 px-3 sm:px-4 py-2 sm:py-3 rounded-lg flex items-center justify-between text-sm sm:text-base">
            <div className="flex items-center flex-1 mr-2">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 mr-2 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="break-words">{success}</span>
            </div>
            <button
              onClick={() => setSuccess("")}
              className="text-green-700 hover:text-green-900 flex-shrink-0"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded-lg flex items-center justify-between text-sm sm:text-base">
            <div className="flex items-center flex-1 mr-2">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 mr-2 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="break-words">{error}</span>
            </div>
            <button
              onClick={() => setError("")}
              className="text-red-700 hover:text-red-900 flex-shrink-0"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="mt-4 sm:mt-6 bg-white rounded-xl sm:rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-4 sm:p-6 md:p-8 bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold mb-2">Roles & Permissions</h2>
                <p className="text-indigo-100 text-sm sm:text-base md:text-lg">
                  Manage user roles and their permissions
                </p>
              </div>
            </div>

            {/* Tab Buttons */}
            <div className="mt-4 sm:mt-6 flex flex-wrap gap-2 sm:gap-0 sm:space-x-4">
              {hasPermission(
                userPermissions,
                "Role Permission",
                "role_list"
              ) && (
                <button
                  onClick={() => setActiveTab("roles")}
                  className={`px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-bold text-sm sm:text-base md:text-lg transition-all duration-200 whitespace-nowrap ${
                    activeTab === "roles"
                      ? "bg-indigo-600 text-white shadow-lg"
                      : "bg-indigo-200 text-gray-700 hover:bg-indigo-300"
                  }`}
                >
                  Roles
                </button>
              )}
              {hasPermission(
                userPermissions,
                "Role Permission",
                "permission_list"
              ) && (
                <button
                  onClick={() => setActiveTab("permissions")}
                  className={`px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-bold text-sm sm:text-base md:text-lg transition-all duration-200 whitespace-nowrap ${
                    activeTab === "permissions"
                      ? "bg-indigo-600 text-white shadow-lg"
                      : "bg-indigo-200 text-gray-700 hover:bg-indigo-300"
                  }`}
                >
                  Permissions
                </button>
              )}
            </div>
          </div>

          {/* Content Section */}
          {activeTab === "roles" && (
            <div>
              {/* Roles Header */}
              <div className="p-4 sm:p-6 border-b border-gray-200 bg-gray-50">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                    Roles Management
                  </h3>
                  {hasPermission(
                    userPermissions,
                    "Role Permission",
                    "role_add"
                  ) && (
                    <button
                      onClick={() => {
                        setEditingRole(null);
                        setFormData({
                          name: "",
                          permissions: [],
                        });
                        clearMessages();
                        setShowModal(true);
                      }}
                      className="bg-green-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-2 font-bold text-sm sm:text-base whitespace-nowrap"
                    >
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                      Add New Role
                    </button>
                  )}
                </div>
              </div>

              {/* Roles Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-indigo-50 to-purple-50">
                    <tr>
                      <th className="px-2 sm:px-4 md:px-8 py-3 sm:py-4 md:py-6 text-left text-xs sm:text-sm font-bold text-indigo-800 uppercase tracking-wider">
                        Role Name
                      </th>
                      <th className="px-2 sm:px-4 md:px-8 py-3 sm:py-4 md:py-6 text-left text-xs sm:text-sm font-bold text-indigo-800 uppercase tracking-wider">
                        Permissions
                      </th>
                      <th className="hidden md:table-cell px-2 sm:px-4 md:px-8 py-3 sm:py-4 md:py-6 text-left text-xs sm:text-sm font-bold text-indigo-800 uppercase tracking-wider">
                        Created At
                      </th>
                      <th className="hidden lg:table-cell px-2 sm:px-4 md:px-8 py-3 sm:py-4 md:py-6 text-left text-xs sm:text-sm font-bold text-indigo-800 uppercase tracking-wider">
                        Updated At
                      </th>
                      <th className="px-2 sm:px-4 md:px-8 py-3 sm:py-4 md:py-6 text-left text-xs sm:text-sm font-bold text-indigo-800 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {roles.map((role, index) => (
                      <tr
                        key={role._id || role.id}
                        className={`hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all duration-200 ${
                          index % 2 === 0 ? "bg-white" : "bg-gray-50"
                        }`}
                      >
                        <td className="px-2 sm:px-4 md:px-8 py-3 sm:py-4 md:py-6 whitespace-nowrap">
                          <div className="text-sm sm:text-base md:text-lg font-bold text-gray-900">
                            {role.name}
                          </div>
                        </td>
                        <td className="px-2 sm:px-4 md:px-8 py-3 sm:py-4 md:py-6">
                          <div className="flex flex-wrap gap-1 sm:gap-2">
                            {(() => {
                              // Extract permissions from nested structure
                              let rolePermissions = [];
                              if (
                                role.permissions &&
                                typeof role.permissions === "object"
                              ) {
                                Object.values(role.permissions).forEach(
                                  (permissionArray) => {
                                    if (Array.isArray(permissionArray)) {
                                      rolePermissions = [
                                        ...rolePermissions,
                                        ...permissionArray,
                                      ];
                                    }
                                  }
                                );
                              } else if (Array.isArray(role.permissions)) {
                                rolePermissions = role.permissions;
                              }

                              if (rolePermissions.length > 0) {
                                // Extract types and keep only unique
                                const uniqueTypes = [
                                  ...new Set(
                                    rolePermissions.map((permission) => {
                                      const permissionObj =
                                        typeof permission === "object"
                                          ? permission
                                          : permissions.find(
                                              (p) =>
                                                p._id === permission ||
                                                p.id === permission
                                            );
                                      return permissionObj?.type || "unknown";
                                    })
                                  ),
                                ];

                                return uniqueTypes.map((type) => (
                                  <span
                                    key={type}
                                    className="inline-flex items-center px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-800 border border-indigo-200"
                                    title={`Type: ${type}`}
                                  >
                                    {type}
                                  </span>
                                ));
                              } else {
                                return (
                                  <span className="text-gray-500 text-xs sm:text-sm italic">
                                    No permissions assigned
                                  </span>
                                );
                              }
                            })()}
                          </div>
                        </td>

                        <td className="hidden md:table-cell px-2 sm:px-4 md:px-8 py-3 sm:py-4 md:py-6 whitespace-nowrap text-xs sm:text-sm text-gray-600">
                          {role.createdAt
                            ? new Date(role.createdAt).toLocaleDateString(
                                "en-US",
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )
                            : "N/A"}
                        </td>
                        <td className="hidden lg:table-cell px-2 sm:px-4 md:px-8 py-3 sm:py-4 md:py-6 whitespace-nowrap text-xs sm:text-sm text-gray-600">
                          {role.updatedAt
                            ? new Date(role.updatedAt).toLocaleDateString(
                                "en-US",
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )
                            : "N/A"}
                        </td>
                        <td className="px-2 sm:px-4 md:px-8 py-3 sm:py-4 md:py-6 whitespace-nowrap text-xs sm:text-sm font-medium">
                          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                            {hasPermission(
                              userPermissions,
                              "Role Permission",
                              "role_update"
                            ) && (
                              <button
                                onClick={() => handleEdit(role)}
                                className="bg-indigo-600 text-white px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg hover:bg-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-1 sm:gap-2 font-semibold text-xs sm:text-sm"
                              >
                                <svg
                                  className="w-3 h-3 sm:w-4 sm:h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                  />
                                </svg>
                                Edit
                              </button>
                            )}
                            {hasPermission(
                              userPermissions,
                              "Role Permission",
                              "role_delete"
                            ) && (
                              <button
                                onClick={() => handleDelete(role)}
                                className="bg-red-600 text-white px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg hover:bg-red-700 transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-1 sm:gap-2 font-semibold text-xs sm:text-sm"
                              >
                                <svg
                                  className="w-3 h-3 sm:w-4 sm:h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {showDeleteModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-[9999] flex items-center justify-center p-2 sm:p-4">
              <div className="relative bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-md max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
                <div className="p-4 sm:p-6 md:p-8 text-center">
                  <div className="mx-auto flex items-center justify-center h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 rounded-full bg-red-100 mb-4 sm:mb-5 md:mb-6">
                    <svg
                      className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-red-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                      />
                    </svg>
                  </div>

                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">
                    Delete Team Member
                  </h3>
                  <p className="text-sm sm:text-base md:text-lg text-gray-600 mb-6 sm:mb-7 md:mb-8">
                    Are you sure you want to delete{" "}
                    <span className="font-bold text-indigo-600">
                      {roleToDelete?.name || roleToDelete?.email}
                    </span>
                    ? This action cannot be undone.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                    <button
                      onClick={() => {
                        setShowDeleteModal(false);
                        setRoleToDelete(null);
                      }}
                      disabled={saving}
                      className="flex-1 px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 md:py-3 text-sm sm:text-base md:text-lg font-bold text-gray-800 bg-gray-200 rounded-lg sm:rounded-xl hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 border-2 border-gray-300"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={confirmDelete}
                      disabled={saving}
                      className="flex-1 px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 md:py-3 text-sm sm:text-base md:text-lg font-bold text-white bg-red-600 rounded-lg sm:rounded-xl hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200 border-2 border-red-700"
                    >
                      {saving && (
                        <svg
                          className="animate-spin h-4 w-4 sm:h-5 sm:w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                      )}
                      {saving ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "permissions" && (
            <div>
              {/* Permissions Header */}
              <div className="p-4 sm:p-5 md:p-6 border-b border-gray-200 bg-gray-50">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                    Permissions Management
                  </h3>
                  {hasPermission(
                    userPermissions,
                    "Role Permission",
                    "permission_add"
                  ) && (
                    <button
                      onClick={() => {
                        setPermissionFormData({
                          name: "",
                          type: "",
                          customType: "",
                        });
                        clearMessages();
                        setShowPermissionModal(true);
                      }}
                      className="w-full sm:w-auto bg-green-600 text-white px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 md:py-3 rounded-lg sm:rounded-xl hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 font-bold text-sm sm:text-base"
                    >
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                      Add New Permission
                    </button>
                  )}
                </div>
              </div>

              {/* Grouped Permissions Display */}
              <div className="p-4 sm:p-5 md:p-6">
                {permissions.length > 0 ? (
                  <div className="space-y-4 sm:space-y-5 md:space-y-6">
                    {Object.keys(groupedPermissions).length > 0 ? (
                      Object.entries(groupedPermissions).map(
                        ([type, typePermissions]) => (
                          <div
                            key={type}
                            className="bg-white rounded-lg sm:rounded-xl border border-gray-200 shadow-sm"
                          >
                            <div className="p-3 sm:p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                              <h4 className="text-base sm:text-lg font-bold text-indigo-800 capitalize">
                                {type} Permissions ({typePermissions.length})
                              </h4>
                            </div>
                            <div className="p-3 sm:p-4">
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
                                {typePermissions.map((permission) => (
                                  <div
                                    key={permission._id || permission.id}
                                    className="flex items-center justify-between p-2 sm:p-3 bg-gray-50 rounded-lg border border-gray-200"
                                  >
                                    <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                                      <div className="w-2 h-2 sm:w-3 sm:h-3 bg-indigo-500 rounded-full flex-shrink-0"></div>
                                      <div className="min-w-0">
                                        <span className="text-xs sm:text-sm font-medium text-gray-800 break-words">
                                          {permission.name}
                                        </span>
                                        <div className="text-xs text-gray-500 truncate">
                                          ID: {permission._id || permission.id}
                                        </div>
                                      </div>
                                    </div>
                                    {/* <button
                                      onClick={() =>
                                        handleDeletePermission(
                                          permission._id || permission.id
                                        )
                                      }
                                      className="text-red-600 hover:text-red-800 p-1"
                                      title="Delete permission"
                                    >
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                        />
                                      </svg>
                                    </button> */}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )
                      )
                    ) : (
                      <div className="bg-white rounded-lg sm:rounded-xl border border-gray-200 shadow-sm">
                        <div className="p-3 sm:p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                          <h4 className="text-base sm:text-lg font-bold text-indigo-800">
                            All Permissions ({permissions.length})
                          </h4>
                        </div>
                        <div className="p-3 sm:p-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
                            {permissions.map((permission) => (
                              <div
                                key={permission._id || permission.id}
                                className="flex items-center justify-between p-2 sm:p-3 bg-gray-50 rounded-lg border border-gray-200"
                              >
                                <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                                  <div className="w-2 h-2 sm:w-3 sm:h-3 bg-indigo-500 rounded-full flex-shrink-0"></div>
                                  <div className="min-w-0">
                                    <span className="text-xs sm:text-sm font-medium text-gray-800 break-words">
                                      {permission.name}
                                    </span>
                                    <div className="text-xs text-gray-500 truncate">
                                      Type: {permission.type || "N/A"} | ID:{" "}
                                      {permission._id || permission.id}
                                    </div>
                                  </div>
                                </div>
                                <button
                                  onClick={() =>
                                    handleDeletePermission(
                                      permission._id || permission.id
                                    )
                                  }
                                  className="text-red-600 hover:text-red-800 p-1 flex-shrink-0"
                                  title="Delete permission"
                                >
                                  <svg
                                    className="w-3 h-3 sm:w-4 sm:h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                  </svg>
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 sm:py-10 md:py-12">
                    <div className="text-gray-500 text-base sm:text-lg">
                      No permissions found
                    </div>
                    <p className="text-gray-400 mt-2 text-sm sm:text-base">
                      Create your first permission to get started
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-[9999] flex items-start sm:items-center justify-center p-2 sm:p-4">
            <div className="relative bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-2xl my-4 sm:my-0 max-h-[calc(100vh-2rem)] sm:max-h-[90vh] flex flex-col">
              <div className="p-4 sm:p-6 md:p-8 flex-shrink-0">
                <div className="flex items-center justify-between mb-4 sm:mb-6 md:mb-8">
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
                    {editingRole ? "Edit Role" : "Add New Role"}
                  </h3>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      clearMessages();
                      setFormData({
                        name: "",
                        permissions: [],
                      });
                    }}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <svg
                      className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="px-4 sm:px-6 md:px-8 pb-4 sm:pb-6 md:pb-8 flex-1 overflow-y-auto">
                <div className="space-y-4 sm:space-y-5 md:space-y-6">
                  <div>
                    <label className="block text-sm sm:text-base md:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                      Role Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full border-2 border-indigo-200 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                      placeholder="Enter role name"
                      disabled={formData.name === "super_admin"} // disable if super_admin
                    />
                  </div>

                  <div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2 sm:mb-3 gap-2">
                      <label className="block text-sm sm:text-base md:text-lg font-bold text-gray-800">
                        Permissions
                      </label>
                      {Object.keys(groupedPermissions).length > 0 && (
                        <button
                          type="button"
                          onClick={handleSelectAll}
                          className="text-xs sm:text-sm bg-indigo-100 text-indigo-700 px-2 sm:px-3 py-1 rounded-lg hover:bg-indigo-200 transition-colors font-medium"
                        >
                          {Array.isArray(formData.permissions) &&
                          formData.permissions.length === permissions.length
                            ? "Deselect All"
                            : "Select All"}
                        </button>
                      )}
                    </div>
                    <div className="max-h-[40vh] overflow-y-auto border-2 border-indigo-200 rounded-lg sm:rounded-xl p-3 sm:p-4">
                      {Object.keys(groupedPermissions).length > 0 ? (
                        <div className="space-y-3 sm:space-y-4">
                          {Object.entries(groupedPermissions).map(
                            ([type, typePermissions]) => {
                              const typePermissionIds = typePermissions.map(
                                (p) => p._id || p.id
                              );
                              const allTypeSelected = typePermissionIds.every(
                                (id) =>
                                  Array.isArray(formData.permissions) &&
                                  formData.permissions.includes(id)
                              );
                              const someTypeSelected = typePermissionIds.some(
                                (id) =>
                                  Array.isArray(formData.permissions) &&
                                  formData.permissions.includes(id)
                              );

                              return (
                                <div
                                  key={type}
                                  className="border border-gray-200 rounded-lg p-2 sm:p-3"
                                >
                                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2 border-b border-gray-200 pb-2 gap-2">
                                    <h5 className="text-xs sm:text-sm font-bold text-indigo-800 capitalize">
                                      {type} Permissions (
                                      {typePermissions.length})
                                    </h5>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleSelectAllForType(type)
                                      }
                                      className={`text-xs px-2 py-1 rounded transition-colors font-medium whitespace-nowrap ${
                                        allTypeSelected
                                          ? "bg-red-100 text-red-700 hover:bg-red-200"
                                          : "bg-indigo-100 text-indigo-700 hover:bg-indigo-200"
                                      }`}
                                    >
                                      {allTypeSelected
                                        ? "Deselect All"
                                        : "Select All"}
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {typePermissions.map((permission) => (
                                      <label
                                        key={permission._id || permission.id}
                                        className="flex items-center p-1.5 sm:p-2 hover:bg-indigo-50 rounded-lg transition-colors"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={
                                            Array.isArray(
                                              formData.permissions
                                            ) &&
                                            formData.permissions.includes(
                                              permission._id || permission.id
                                            )
                                          }
                                          onChange={() =>
                                            handlePermissionChange(
                                              permission._id || permission.id
                                            )
                                          }
                                          className="w-3 h-3 sm:w-4 sm:h-4 text-indigo-600 border-2 border-indigo-300 rounded focus:ring-indigo-500 flex-shrink-0"
                                        />
                                        <span className="ml-2 text-xs sm:text-sm font-medium text-gray-700 break-words">
                                          {permission.name}
                                        </span>
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              );
                            }
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <div className="text-gray-500 text-sm">
                            No permissions available
                          </div>
                          <p className="text-gray-400 text-xs mt-1">
                            Create permissions first to assign them to roles
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-4 sm:px-6 md:px-8 pb-4 sm:pb-6 md:pb-8 border-t border-gray-200 flex-shrink-0">
                <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 mt-4">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      clearMessages();
                      setFormData({
                        name: "",
                        permissions: [],
                      });
                    }}
                    disabled={saving}
                    className="px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg font-bold text-gray-800 bg-gray-200 rounded-lg sm:rounded-xl hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 border-2 border-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg font-bold text-white bg-indigo-600 rounded-lg sm:rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 sm:gap-3 shadow-lg hover:shadow-xl transition-all duration-200 border-2 border-indigo-700"
                  >
                    {saving && (
                      <svg
                        className="animate-spin h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                    )}
                    {saving
                      ? "Saving..."
                      : editingRole
                      ? "Update Role"
                      : "Create Role"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Permission Creation Modal */}
        {showPermissionModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-[9999] flex items-center justify-center p-2 sm:p-4">
            <div className="relative bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-md max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
              <div className="p-4 sm:p-6 md:p-8">
                <div className="flex items-center justify-between mb-4 sm:mb-6 md:mb-8">
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
                    Create New Permission
                  </h3>
                  <button
                    onClick={() => {
                      setShowPermissionModal(false);
                      clearMessages();
                      setPermissionFormData({
                        name: "",
                        type: "",
                        customType: "",
                      });
                    }}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <svg
                      className="w-5 h-5 sm:w-6 sm:h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <div className="space-y-4 sm:space-y-5 md:space-y-6">
                  <div>
                    <label className="block text-sm sm:text-base md:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                      Permission Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={permissionFormData.name}
                      onChange={(e) =>
                        setPermissionFormData({
                          ...permissionFormData,
                          name: e.target.value,
                        })
                      }
                      className="w-full border-2 border-indigo-200 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                      placeholder="e.g., view_customer, banner_add"
                    />
                  </div>

                  <div>
                    <label className="block text-sm sm:text-base md:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                      Permission Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={permissionFormData.type}
                      onChange={(e) =>
                        setPermissionFormData({
                          ...permissionFormData,
                          type: e.target.value,
                          customType: "",
                        })
                      }
                      className="w-full border-2 border-indigo-200 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                    >
                      <option value="">Select permission type</option>
                      {/* Existing types from API */}
                      {availableTypes.map((type) => (
                        <option key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </option>
                      ))}

                      {/* Custom type option only for super_admin */}
                      {loggedInUser?.type === "super_admin" && (
                        <option value="other">Other (Custom)</option>
                      )}
                    </select>
                  </div>

                  {permissionFormData.type === "other" && (
                    <div>
                      <label className="block text-sm sm:text-base md:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                        Custom Permission Type{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={permissionFormData.customType}
                        onChange={(e) =>
                          setPermissionFormData({
                            ...permissionFormData,
                            customType: e.target.value,
                          })
                        }
                        className="w-full border-2 border-indigo-200 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                        placeholder="Enter custom permission type (e.g., analytics, notifications)"
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 mt-4 sm:mt-6 md:mt-8">
                  <button
                    onClick={() => {
                      setShowPermissionModal(false);
                      clearMessages();
                      setPermissionFormData({
                        name: "",
                        type: "",
                        customType: "",
                      });
                    }}
                    disabled={saving}
                    className="px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 md:py-3 text-sm sm:text-base md:text-lg font-bold text-gray-800 bg-gray-200 rounded-lg sm:rounded-xl hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 border-2 border-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreatePermission}
                    disabled={saving}
                    className="px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 md:py-3 text-sm sm:text-base md:text-lg font-bold text-white bg-indigo-600 rounded-lg sm:rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 sm:gap-3 shadow-lg hover:shadow-xl transition-all duration-200 border-2 border-indigo-700"
                  >
                    {saving && (
                      <svg
                        className="animate-spin h-4 w-4 sm:h-5 sm:w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                    )}
                    {saving ? "Creating..." : "Create Permission"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RolePermission;
