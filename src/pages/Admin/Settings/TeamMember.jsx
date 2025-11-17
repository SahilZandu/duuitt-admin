import React, { useState, useEffect, useMemo } from "react";
import Header from "../../../components/Header/Header";
import apiRequest from "../../../lib/utils/apiInstance";
import { fetchUserPermissions, hasPermission } from "../../../utils/permission";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { toast } from "react-toastify";

const TeamMember = () => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [memberToToggle, setMemberToToggle] = useState(null);

  const [userPermissions, setUserPermissions] = useState({});

  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "",
  });
  // Get logged-in user from localStorage
  const userString = localStorage.getItem("user");
  const loggedInUser = userString ? JSON.parse(userString) : null;

  // Fetch team members on component mount
  useEffect(() => {
    fetchTeamMembers();
    fetchRoles();
    loadUserPermissions();
  }, []);

  // Debug team members state
  useEffect(() => {
    console.log("Team members state updated:", teamMembers);
    console.log("Loading state:", loading);
  }, [teamMembers, loading]);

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

  // Filter and paginate team members using useMemo for reactivity
  const filteredMembers = useMemo(() => {
    console.log("Filtering team members:", teamMembers);
    return teamMembers.filter(
      (member) =>
        member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.role?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [teamMembers, searchTerm]);

  const totalPages = useMemo(() => Math.ceil(filteredMembers.length / itemsPerPage), [filteredMembers.length, itemsPerPage]);
  
  const currentMembers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const result = filteredMembers.slice(startIndex, endIndex);
    console.log("Calculating current members:", {
      filteredMembers: filteredMembers.length,
      startIndex,
      endIndex,
      result: result.length
    });
    return result;
  }, [filteredMembers, currentPage, itemsPerPage]);

  // Debug current members after they're defined
  useEffect(() => {
    console.log("Current members updated:", currentMembers);
  }, [currentMembers]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(parseInt(value));
    setCurrentPage(1);
  };

  // Validation functions
  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!formData.phone || !String(formData.phone).trim()) {
      errors.phone = "Phone number is required";
    } else if (!/^[0-9]{10}$/.test(String(formData.phone).replace(/\D/g, ""))) {
      errors.phone = "Please enter a valid 10-digit phone number";
    }

    if (!formData.role) {
      errors.role = "Role is required";
    }

    if (!editingMember && !formData.password.trim()) {
      errors.password = "Password is required";
    } else if (formData.password && formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const clearMessages = () => {
    setError("");
    setSuccess("");
    setFormErrors({});
  };

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);

      const response = await apiRequest("GET", "/admin/get-admin-team-members");
      console.log("Team Members Response:", response);

      if (
        response.data &&
        (response.data.statusCode === 200 || response.data.status === "success" || response.data.data)
      ) {
        let members = response.data.data || [];

        // Get logged-in user
        const userString = localStorage.getItem("user");
        const loggedInUser = userString ? JSON.parse(userString) : null;

        if (loggedInUser) {
          if (loggedInUser.type !== "super_admin") {
            // Filter out super_admin and the logged-in user themselves
            members = members.filter(
              (member) =>
                member.type !== "super_admin" && member._id !== loggedInUser._id
            );
          }
          // If super_admin, show everything (no filtering)
        }

        console.log("Filtered Team Members:", members);
        setTeamMembers(members);
      } else {
        console.log("No team members found or invalid response structure");
        setTeamMembers([]);
      }
    } catch (error) {
      console.error("Error fetching team members:", error);
      setTeamMembers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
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

        setRoles(roleData || []);
      }
    } catch (error) {
      console.error("Error fetching roles:", error);
      // Fallback to default roles if API fails
      setRoles([
        { _id: "68da7d39bb8403690bfa8674", name: "Super Admin" },
        { _id: "68da7d39bb8403690bfa8675", name: "Admin" },
        { _id: "68da7d39bb8403690bfa8676", name: "Manager" },
        { _id: "68da7d39bb8403690bfa8677", name: "Viewer" },
      ]);
    }
  };

  const handleEdit = async (member) => {
    try {
      const response = await apiRequest(
        "GET",
        `/admin/edit-admin-team-member/${member._id}`
      );
      if (
        response.data &&
        response.data.statusCode === 200 &&
        response.data.status === "success"
      ) {
        const memberData = response.data.data;
        setEditingMember(memberData);
        setFormData({
          name: memberData.name || "",
          email: memberData.email || "",
          password: "",
          phone: String(memberData.phone || ""),
          role: memberData.role?._id || memberData.role || "",
        });
        setShowPassword(false);
        setShowNewPassword(false);
        clearMessages();
        setShowModal(true);
      }
    } catch (error) {
      console.error("Error fetching member details:", error);
      // Fallback to existing data
      setEditingMember(member);
      setFormData({
        name: member.name || "",
        email: member.email || "",
        password: "",
        phone: String(member.phone || ""),
        role: member.role?._id || member.role || "",
      });
      setShowPassword(false);
      setShowNewPassword(false);
      clearMessages();
      setShowModal(true);
    }
  };

  const handleSave = async () => {
    clearMessages();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);

      if (editingMember) {
        // Update existing member
        const updateData = {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.replace(/\D/g, ""),
          role: formData.role,
        };

        // Only include password if it's provided
        if (formData.password) {
          updateData.password = formData.password;
        }

        const response = await apiRequest(
          "POST",
          `/admin/update-admin-team-member/${editingMember._id}`,
          updateData
        );
        console.log("Update response:", response.data);
        if (
          response.data &&
          (response.data.statusCode === 200 || response.data.status === "success" || response.data.message?.includes("successfully"))
        ) {
          toast.success("Team member updated successfully!");
          setSuccess("Team member updated successfully!");
          await fetchTeamMembers(); // Refresh the list
          
          // Close modal and reset form with a small delay to ensure state updates
          setTimeout(() => {
            setShowModal(false);
            setEditingMember(null);
            setShowPassword(false);
            setShowNewPassword(false);
            setFormData({
              name: "",
              email: "",
              password: "",
              phone: "",
              role: "",
            });
          }, 100);
        } else {
          const errorMsg = response.data?.message || "Failed to update team member";
          setError(errorMsg);
          toast.error(errorMsg);
        }
      } else {
        // Create new member
        const newMemberData = {
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          phone: String(formData.phone).replace(/\D/g, ""),
          role: formData.role,
        };

        const response = await apiRequest(
          "POST",
          "/admin/create-admin-team-member",
          newMemberData
        );
        console.log("Create response:", response.data);
        if (
          response.data &&
          (response.data.statusCode === 200 || response.data.status === "success" || response.data.message?.includes("successfully"))
        ) {
          toast.success("Team member created successfully!");
          setSuccess("Team member created successfully!");
          await fetchTeamMembers(); // Refresh the list
          
          // Close modal and reset form with a small delay to ensure state updates
          setTimeout(() => {
            setShowModal(false);
            setEditingMember(null);
            setShowPassword(false);
            setShowNewPassword(false);
            setFormData({
              name: "",
              email: "",
              password: "",
              phone: "",
              role: "",
            });
          }, 100);
        } else {
          const errorMsg = response.data?.message || "Failed to create team member";
          setError(errorMsg);
          toast.error(errorMsg);
        }
      }
    } catch (error) {
      console.error("Error saving team member:", error);
      const errorMsg = error.response?.data?.message || "An error occurred while saving";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusToggle = (member) => {
    setMemberToToggle(member);
    setShowStatusModal(true);
  };

  const confirmStatusToggle = async () => {
    if (!memberToToggle) return;

    try {
      setSaving(true);
      const response = await apiRequest(
        "GET",
        `/admin/change-admin-team-member-status/${memberToToggle._id}`
      );

      if (
        response.data &&
        response.data.statusCode === 200 &&
        response.data.status === "success"
      ) {
        const updatedAdmin = response.data.data;
        console.log("Updated admin data:", updatedAdmin);

        // Update local state without refetching everything
        setTeamMembers((prev) =>
          prev.map((m) =>
            m._id === updatedAdmin._id
              ? {
                  ...m,
                  isActive: updatedAdmin.isActive,
                  status: updatedAdmin.isActive ? "active" : "inactive",
                }
              : m
          )
        );

        const statusMsg = `Team member status updated to ${
          updatedAdmin.isActive ? "active" : "inactive"
        } successfully!`;
        setSuccess(statusMsg);
        toast.success(statusMsg);
        setShowStatusModal(false);
        setMemberToToggle(null);
      }
    } catch (error) {
      console.error("Error updating member status:", error);
      const errorMsg = "Failed to update team member status";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (member) => {
    setMemberToDelete(member);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!memberToDelete) return;

    try {
      setSaving(true);
      const response = await apiRequest(
        "DELETE",
        `/admin/delete-admin-team-member/${memberToDelete._id}`
      );
      if (
        response.data &&
        response.data.statusCode === 200 &&
        response.data.status === "success"
      ) {
        const successMsg = "Team member deleted successfully!";
        setSuccess(successMsg);
        toast.success(successMsg);
        await fetchTeamMembers(); // Refresh the list
        setShowDeleteModal(false);
        setMemberToDelete(null);
      } else {
        const errorMsg = response.data?.message || "Failed to delete team member";
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (error) {
      console.error("Error deleting team member:", error);
      const errorMsg = error.response?.data?.message || "An error occurred while deleting";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <div className="flex justify-center items-center">
            <div className="text-gray-500">Loading team members...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="p-6">
        {/* Success/Error Messages */}
        {success && (
          <div className="mb-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg flex items-center justify-between">
            <div className="flex items-center">
              <svg
                className="w-5 h-5 mr-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              {success}
            </div>
            <button
              onClick={() => setSuccess("")}
              className="text-green-700 hover:text-green-900"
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
          <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-center justify-between">
            <div className="flex items-center">
              <svg
                className="w-5 h-5 mr-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              {error}
            </div>
            <button
              onClick={() => setError("")}
              className="text-red-700 hover:text-red-900"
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

        <div className="mt-4 sm:mt-6 bg-white rounded-lg sm:rounded-2xl shadow-lg sm:shadow-xl border border-gray-100 overflow-hidden">
          {/* Header Section */}
          <div className="p-4 sm:p-6 md:p-8 bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 md:gap-6">
              <div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-1 sm:mb-2">Team Members</h2>
                <p className="text-indigo-100 text-sm sm:text-base md:text-lg">
                  Manage your team members and their roles
                </p>
              </div>
              {hasPermission(
                userPermissions,
                "Team Member",
                "team_member_add"
              ) && (
                <button
                  onClick={() => {
                    setEditingMember(null);
                    setFormData({
                      name: "",
                      email: "",
                      password: "",
                      phone: "",
                      role: "",
                    });
                    setShowPassword(false);
                    setShowNewPassword(false);
                    clearMessages();
                    setShowModal(true);
                  }}
                  className="w-full sm:w-auto bg-green-600 text-white px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 rounded-lg sm:rounded-xl hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 sm:gap-3 font-semibold sm:font-bold text-sm sm:text-base md:text-lg border-2 border-green-700"
                >
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6"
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
                  Add New Member
                </button>
              )}
            </div>
          </div>

          {/* Search and Filter Section */}
          <div className="p-3 sm:p-4 md:p-6 bg-gradient-to-r from-gray-50 to-blue-50">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 md:gap-6 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-full sm:max-w-lg">
                <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                  <svg
                    className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-indigo-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search team members..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="block w-full pl-9 sm:pl-10 md:pl-12 pr-3 sm:pr-4 py-2 sm:py-3 md:py-4 border-2 border-indigo-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 text-xs sm:text-sm md:text-base lg:text-lg shadow-sm"
                />
              </div>
              <div className="flex items-center gap-2 sm:gap-3 bg-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl shadow-sm border border-indigo-200">
                <span className="text-xs sm:text-sm font-medium text-gray-700 whitespace-nowrap">Show:</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => handleItemsPerPageChange(e.target.value)}
                  className="border-2 border-indigo-200 rounded-md sm:rounded-lg px-2 sm:px-4 md:px-6 lg:px-8 py-1 sm:py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-xs sm:text-sm"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
                <span className="text-xs sm:text-sm text-gray-600 whitespace-nowrap hidden sm:inline">per page</span>
              </div>
            </div>
          </div>

          {/* Table Section */}
          <div className="overflow-x-auto">
            <table className="w-full hidden md:table">
              <thead className="bg-gradient-to-r from-indigo-50 to-purple-50">
                <tr>
                  <th className="px-4 lg:px-8 py-4 lg:py-6 text-left text-xs lg:text-sm font-bold text-indigo-800 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-4 lg:px-8 py-4 lg:py-6 text-left text-xs lg:text-sm font-bold text-indigo-800 uppercase tracking-wider hidden xl:table-cell">
                    Email
                  </th>
                  <th className="px-4 lg:px-8 py-4 lg:py-6 text-left text-xs lg:text-sm font-bold text-indigo-800 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-4 lg:px-8 py-4 lg:py-6 text-left text-xs lg:text-sm font-bold text-indigo-800 uppercase tracking-wider hidden lg:table-cell">
                    Phone
                  </th>
                  <th className="px-4 lg:px-8 py-4 lg:py-6 text-left text-xs lg:text-sm font-bold text-indigo-800 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 lg:px-8 py-4 lg:py-6 text-left text-xs lg:text-sm font-bold text-indigo-800 uppercase tracking-wider hidden lg:table-cell">
                    Last Login
                  </th>
                  <th className="px-4 lg:px-8 py-4 lg:py-6 text-left text-xs lg:text-sm font-bold text-indigo-800 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {currentMembers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-4 lg:px-8 py-8 lg:py-12 text-center">
                      <div className="text-gray-500 text-sm lg:text-lg">
                        {loading ? "Loading team members..." : "No team members found"}
                      </div>
                      {!loading && (
                        <div className="text-xs lg:text-sm text-gray-400 mt-2">
                          Add your first team member using the "Add New Member" button
                        </div>
                      )}
                    </td>
                  </tr>
                ) : (
                  currentMembers.map((member, index) => (
                  <tr
                    key={member._id || member.id}
                    className={`hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all duration-200 ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    }`}
                  >
                    <td className="px-4 lg:px-8 py-4 lg:py-6 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 lg:h-14 lg:w-14">
                          <div className="h-10 w-10 lg:h-14 lg:w-14 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-md lg:shadow-lg">
                            <span className="text-sm lg:text-lg font-bold text-white">
                              {member.name
                                ? member.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                : "U"}
                            </span>
                          </div>
                        </div>
                        <div className="ml-3 lg:ml-6">
                          <div className="text-sm lg:text-lg font-bold text-gray-900">
                            {member.name || member.email || "Unknown"}
                          </div>
                          <div className="text-xs lg:text-sm text-indigo-600 font-medium xl:hidden">
                            {member.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 lg:px-8 py-4 lg:py-6 whitespace-nowrap hidden xl:table-cell">
                      <div className="text-sm lg:text-lg font-medium text-gray-900">
                        {member.email}
                      </div>
                    </td>
                    <td className="px-4 lg:px-8 py-4 lg:py-6 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 lg:px-4 py-1 lg:py-2 rounded-full text-xs lg:text-sm font-bold bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-800 border border-indigo-200">
                        {member.role?.name || member.type || "N/A"}
                      </span>
                    </td>

                    <td className="px-4 lg:px-8 py-4 lg:py-6 whitespace-nowrap hidden lg:table-cell">
                      <div className="text-sm lg:text-lg font-medium text-gray-900">
                        {member.phone}
                      </div>
                    </td>
                    <td className="px-4 lg:px-8 py-4 lg:py-6 whitespace-nowrap">
                      {hasPermission(
                        userPermissions,
                        "Team Member",
                        "team_member_change_status"
                      ) && (
                        <span
                          className={`inline-flex items-center px-2 lg:px-4 py-1 lg:py-2 rounded-full text-xs lg:text-sm font-bold cursor-pointer ${
                            (
                              member.isActive !== undefined
                                ? member.isActive
                                : member.status === "active"
                            )
                              ? "bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200"
                              : "bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border border-red-200"
                          }`}
                          onClick={() => handleStatusToggle(member)}
                        >
                          <div
                            className={`w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full mr-1.5 lg:mr-2 ${
                              (
                                member.isActive !== undefined
                                  ? member.isActive
                                  : member.status === "active"
                              )
                                ? "bg-green-500"
                                : "bg-red-500"
                            }`}
                          ></div>
                          {(
                            member.isActive !== undefined
                              ? member.isActive
                              : member.status === "active"
                          )
                            ? "active"
                            : "inactive"}
                        </span>
                      )}
                    </td>

                    <td className="px-4 lg:px-8 py-4 lg:py-6 whitespace-nowrap hidden lg:table-cell">
                      <div className="text-sm lg:text-lg font-medium text-gray-900">
                        {member.updatedAt
                          ? new Date(member.updatedAt).toLocaleDateString()
                          : "Never"}
                      </div>
                    </td>
                    <td className="px-4 lg:px-8 py-4 lg:py-6 whitespace-nowrap text-xs lg:text-sm font-medium">
                      <div className="flex space-x-1 lg:space-x-2">
                        {hasPermission(
                          userPermissions,
                          "Team Member",
                          "team_member_update"
                        ) && (
                          <button
                            onClick={() => handleEdit(member)}
                            className="bg-indigo-600 text-white px-2 lg:px-4 py-1.5 lg:py-2 rounded-md lg:rounded-lg hover:bg-indigo-700 transition-all duration-200 shadow-sm lg:shadow-md hover:shadow-md lg:hover:shadow-lg flex items-center gap-1 lg:gap-2 font-semibold"
                          >
                            <svg
                              className="w-3 h-3 lg:w-4 lg:h-4"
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
                            <span className="hidden lg:inline">Edit</span>
                          </button>
                        )}
                        {hasPermission(
                          userPermissions,
                          "Team Member",
                          "team_member_delete"
                        ) && (
                          <button
                            onClick={() => handleDelete(member)}
                            className="bg-red-600 text-white px-2 lg:px-4 py-1.5 lg:py-2 rounded-md lg:rounded-lg hover:bg-red-700 transition-all duration-200 shadow-sm lg:shadow-md hover:shadow-md lg:hover:shadow-lg flex items-center gap-1 lg:gap-2 font-semibold"
                          >
                            <svg
                              className="w-3 h-3 lg:w-4 lg:h-4"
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
                            <span className="hidden lg:inline">Delete</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-3 p-3">
              {currentMembers.length === 0 ? (
                <div className="bg-white rounded-lg p-6 text-center">
                  <div className="text-gray-500 text-sm">
                    {loading ? "Loading team members..." : "No team members found"}
                  </div>
                  {!loading && (
                    <div className="text-xs text-gray-400 mt-2">
                      Add your first team member using the "Add New Member" button
                    </div>
                  )}
                </div>
              ) : (
                currentMembers.map((member) => (
                  <div
                    key={member._id || member.id}
                    className="bg-white rounded-lg shadow-md border border-indigo-100 p-4 space-y-3"
                  >
                    {/* Member Header */}
                    <div className="flex items-center gap-3 pb-3 border-b border-gray-200">
                      <div className="flex-shrink-0 h-12 w-12">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                          <span className="text-sm font-bold text-white">
                            {member.name
                              ? member.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                              : "U"}
                          </span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-gray-900 truncate">
                          {member.name || member.email || "Unknown"}
                        </div>
                        <div className="text-xs text-indigo-600 font-medium truncate">
                          {member.email}
                        </div>
                      </div>
                      {hasPermission(
                        userPermissions,
                        "Team Member",
                        "team_member_change_status"
                      ) && (
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold cursor-pointer flex-shrink-0 ${
                            (
                              member.isActive !== undefined
                                ? member.isActive
                                : member.status === "active"
                            )
                              ? "bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200"
                              : "bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border border-red-200"
                          }`}
                          onClick={() => handleStatusToggle(member)}
                        >
                          <div
                            className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                              (
                                member.isActive !== undefined
                                  ? member.isActive
                                  : member.status === "active"
                              )
                                ? "bg-green-500"
                                : "bg-red-500"
                            }`}
                          ></div>
                          {(
                            member.isActive !== undefined
                              ? member.isActive
                              : member.status === "active"
                          )
                            ? "Active"
                            : "Inactive"}
                        </span>
                      )}
                    </div>

                    {/* Member Details */}
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <div className="text-gray-500 font-medium mb-1">Role</div>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-800 border border-indigo-200">
                          {member.role?.name || member.type || "N/A"}
                        </span>
                      </div>
                      <div>
                        <div className="text-gray-500 font-medium mb-1">Phone</div>
                        <div className="text-gray-900 font-medium">{member.phone || "N/A"}</div>
                      </div>
                      <div className="col-span-2">
                        <div className="text-gray-500 font-medium mb-1">Last Login</div>
                        <div className="text-gray-900 font-medium">
                          {member.updatedAt
                            ? new Date(member.updatedAt).toLocaleDateString()
                            : "Never"}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-3 border-t border-gray-200">
                      {hasPermission(
                        userPermissions,
                        "Team Member",
                        "team_member_update"
                      ) && (
                        <button
                          onClick={() => handleEdit(member)}
                          className="flex-1 bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 font-semibold text-xs"
                        >
                          <svg
                            className="w-3 h-3"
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
                        "Team Member",
                        "team_member_delete"
                      ) && (
                        <button
                          onClick={() => handleDelete(member)}
                          className="flex-1 bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 font-semibold text-xs"
                        >
                          <svg
                            className="w-3 h-3"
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
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Pagination Section */}
          {totalPages > 1 && (
            <div className="px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-5 md:py-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-t border-indigo-200">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 md:gap-6">
                <div className="text-xs sm:text-sm md:text-base lg:text-lg font-medium text-indigo-800">
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, filteredMembers.length)} of{" "}
                  {filteredMembers.length} results
                </div>

                <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 sm:px-4 md:px-6 py-1.5 sm:py-2 md:py-3 text-xs sm:text-sm md:text-base lg:text-lg font-bold text-indigo-700 bg-white border-2 border-indigo-300 rounded-lg sm:rounded-xl hover:bg-indigo-50 hover:border-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    <span className="hidden sm:inline">Previous</span>
                    <span className="sm:hidden">Prev</span>
                  </button>

                  <div className="flex items-center gap-1 sm:gap-2">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 md:py-3 text-xs sm:text-sm md:text-base lg:text-lg font-bold rounded-lg sm:rounded-xl transition-all duration-200 ${
                            currentPage === pageNum
                              ? "bg-indigo-600 text-white shadow-md lg:shadow-lg"
                              : "text-indigo-700 bg-white border-2 border-indigo-300 hover:bg-indigo-50 hover:border-indigo-400 shadow-sm hover:shadow-md"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 sm:px-4 md:px-6 py-1.5 sm:py-2 md:py-3 text-xs sm:text-sm md:text-base lg:text-lg font-bold text-indigo-700 bg-white border-2 border-indigo-300 rounded-lg sm:rounded-xl hover:bg-indigo-50 hover:border-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-[9999] flex items-start sm:items-center justify-center p-2 sm:p-4">
            <div className="relative bg-white rounded-lg sm:rounded-xl md:rounded-2xl shadow-xl sm:shadow-2xl w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto my-4 sm:my-0">
              <div className="p-4 sm:p-6 md:p-8">
                <div className="flex items-center justify-between mb-4 sm:mb-6 md:mb-8">
                  <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900">
                    {editingMember ? "Edit Team Member" : "Add New Team Member"}
                  </h3>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      clearMessages();
                      setFormData({
                        name: "",
                        email: "",
                        password: "",
                        phone: "",
                        role: "",
                      });
                    }}
                    className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
                  <div>
                    <label className="block text-sm sm:text-base md:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (formErrors.name) {
                          setFormErrors({ ...formErrors, name: "" });
                        }
                      }}
                      className={`w-full border-2 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                        formErrors.name
                          ? "border-red-500 bg-red-50"
                          : "border-indigo-200"
                      }`}
                      placeholder="Enter full name"
                    />
                    {formErrors.name && (
                      <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-red-600 font-medium">
                        {formErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm sm:text-base md:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (formErrors.email) {
                          setFormErrors({ ...formErrors, email: "" });
                        }
                      }}
                      className={`w-full border-2 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                        formErrors.email
                          ? "border-red-500 bg-red-50"
                          : "border-indigo-200"
                      }`}
                      placeholder="Enter email address"
                    />
                    {formErrors.email && (
                      <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-red-600 font-medium">
                        {formErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm sm:text-base md:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                      Role <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => {
                        setFormData({ ...formData, role: e.target.value });
                        if (formErrors.role) {
                          setFormErrors({ ...formErrors, role: "" });
                        }
                      }}
                      className={`w-full border-2 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                        formErrors.role
                          ? "border-red-500 bg-red-50"
                          : "border-indigo-200"
                      }`}
                    >
                      <option value="">Select a role</option>
                      {roles.map((role) => (
                        <option key={role._id || role} value={role._id || role}>
                          {role.name || role}
                        </option>
                      ))}
                    </select>
                    {formErrors.role && (
                      <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-red-600 font-medium">
                        {formErrors.role}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm sm:text-base md:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => {
                        const value = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10);
                        setFormData({ ...formData, phone: value });
                        if (formErrors.phone) {
                          setFormErrors({ ...formErrors, phone: "" });
                        }
                      }}
                      className={`w-full border-2 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                        formErrors.phone
                          ? "border-red-500 bg-red-50"
                          : "border-indigo-200"
                      }`}
                      placeholder="Enter 10-digit phone number"
                      maxLength="10"
                    />
                    {formErrors.phone && (
                      <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-red-600 font-medium">
                        {formErrors.phone}
                      </p>
                    )}
                  </div>

                  {!editingMember && (
                     <div>
                     <label className="block text-sm sm:text-base md:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                       New Password (Optional)
                     </label>
                     <div className="relative">
                       <input
                         type={showNewPassword ? "text" : "password"}
                         value={formData.password}
                         onChange={(e) => {
                           setFormData({
                             ...formData,
                             password: e.target.value,
                           });
                           if (formErrors.password) {
                             setFormErrors({ ...formErrors, password: "" });
                           }
                         }}
                         className={`w-full border-2 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 md:py-4 pr-10 sm:pr-12 text-sm sm:text-base md:text-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                           formErrors.password
                             ? "border-red-500 bg-red-50"
                             : "border-indigo-200"
                         }`}
                         placeholder="Leave blank to keep current password"
                       />
                       <button
                         type="button"
                         onClick={() => setShowNewPassword(!showNewPassword)}
                         className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-700 hover:text-indigo-600 transition-colors"
                         aria-label={showNewPassword ? "Hide password" : "Show password"}
                       >
                         {showNewPassword ? <FiEyeOff size={18} className="sm:w-5 sm:h-5" /> : <FiEye size={18} className="sm:w-5 sm:h-5" />}
                       </button>
                     </div>
                     {formErrors.password && (
                       <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-red-600 font-medium">
                         {formErrors.password}
                       </p>
                     )}
                   </div>
                  )}

                  {editingMember && loggedInUser.type === "super_admin" ? (
                    <div>
                    <label className="block text-sm sm:text-base md:text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                      New Password (Optional)
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={(e) => {
                          setFormData({
                            ...formData,
                            password: e.target.value,
                          });
                          if (formErrors.password) {
                            setFormErrors({ ...formErrors, password: "" });
                          }
                        }}
                        className={`w-full border-2 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 md:py-4 pr-10 sm:pr-12 text-sm sm:text-base md:text-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                          formErrors.password
                            ? "border-red-500 bg-red-50"
                            : "border-indigo-200"
                        }`}
                        placeholder="Leave blank to keep current password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-800 hover:text-indigo-600 transition-colors z-10"
                        aria-label={showNewPassword ? "Hide password" : "Show password"}
                      >
                        {showNewPassword ? <FiEyeOff size={18} className="sm:w-5 sm:h-5 stroke-current" /> : <FiEye size={18} className="sm:w-5 sm:h-5 stroke-current" />}
                      </button>
                    </div>
                    {formErrors.password && (
                      <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-red-600 font-medium">
                        {formErrors.password}
                      </p>
                    )}
                  </div>
                  ) : null}
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 md:gap-4 mt-4 sm:mt-6 md:mt-8">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      clearMessages();
                      setFormData({
                        name: "",
                        email: "",
                        password: "",
                        phone: "",
                        role: "",
                      });
                      setShowPassword(false);
                      setShowNewPassword(false);
                    }}
                    disabled={saving}
                    className="w-full sm:w-auto px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg font-bold text-gray-800 bg-gray-200 rounded-lg sm:rounded-xl hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 border-2 border-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full sm:w-auto px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg font-bold text-white bg-indigo-600 rounded-lg sm:rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 sm:gap-3 shadow-lg hover:shadow-xl transition-all duration-200 border-2 border-indigo-700"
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
                      : editingMember
                      ? "Update Member"
                      : "Create Member"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-8 text-center">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-6">
                  <svg
                    className="h-8 w-8 text-red-600"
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

                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Delete Team Member
                </h3>
                <p className="text-lg text-gray-600 mb-8">
                  Are you sure you want to delete{" "}
                  <span className="font-bold text-indigo-600">
                    {memberToDelete?.name || memberToDelete?.email}
                  </span>
                  ? This action cannot be undone.
                </p>

                <div className="flex space-x-4">
                  <button
                    onClick={() => {
                      setShowDeleteModal(false);
                      setMemberToDelete(null);
                    }}
                    disabled={saving}
                    className="flex-1 px-6 py-3 text-lg font-bold text-gray-800 bg-gray-200 rounded-xl hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 border-2 border-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDelete}
                    disabled={saving}
                    className="flex-1 px-6 py-3 text-lg font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200 border-2 border-red-700"
                  >
                    {saving && (
                      <svg
                        className="animate-spin h-5 w-5"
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

        {/* Status Toggle Confirmation Modal */}
        {showStatusModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-8 text-center">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-yellow-100 mb-6">
                  <svg
                    className="h-8 w-8 text-yellow-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>

                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Change Team Member Status
                </h3>
                <p className="text-lg text-gray-600 mb-8">
                  Are you sure you want to change the status of{" "}
                  <span className="font-bold text-indigo-600">
                    {memberToToggle?.name || memberToToggle?.email}
                  </span>{" "}
                  from{" "}
                  <span className="font-bold text-red-600">
                    {(
                      memberToToggle?.isActive !== undefined
                        ? memberToToggle?.isActive
                        : memberToToggle?.status === "active"
                    )
                      ? "active"
                      : "inactive"}
                  </span>{" "}
                  to{" "}
                  <span className="font-bold text-green-600">
                    {(
                      memberToToggle?.isActive !== undefined
                        ? memberToToggle?.isActive
                        : memberToToggle?.status === "active"
                    )
                      ? "inactive"
                      : "active"}
                  </span>
                  ?
                </p>

                <div className="flex space-x-4">
                  <button
                    onClick={() => {
                      setShowStatusModal(false);
                      setMemberToToggle(null);
                    }}
                    disabled={saving}
                    className="flex-1 px-6 py-3 text-lg font-bold text-gray-800 bg-gray-200 rounded-xl hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 border-2 border-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmStatusToggle}
                    disabled={saving}
                    className="flex-1 px-6 py-3 text-lg font-bold text-white bg-yellow-600 rounded-xl hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200 border-2 border-yellow-700"
                  >
                    {saving && (
                      <svg
                        className="animate-spin h-5 w-5"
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
                    {saving ? "Updating..." : "Change Status"}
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

export default TeamMember;
