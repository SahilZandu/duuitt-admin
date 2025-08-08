import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import apiRequest from "../../lib/utils/apiInstance";

const BlockSuspendModal = ({
  isOpen,
  onClose,
  entityId,
  entityType = "vendor",
  existingData = {},
}) => {
  const [formData, setFormData] = useState({
    is_blocked: "",
    blocked_reason: "",
    is_suspended: "",
    suspended_reason: "",
    suspended_until: "",
  });

  const [errors, setErrors] = useState({});

  /* -------------------- NEW CODE START HERE -------------------- */
  const [blockLoading, setBlockLoading] = useState(false);
  const [suspendLoading, setSuspendLoading] = useState(false);
  /* -------------------- NEW CODE END HERE -------------------- */

  useEffect(() => {
    if (isOpen) {
      setFormData({
        is_blocked:
          existingData.is_blocked === true
            ? "true"
            : existingData.is_blocked === false
            ? "false"
            : "",
        blocked_reason: existingData.blocked_reason || "",
        is_suspended:
          existingData.is_suspended === true
            ? "true"
            : existingData.is_suspended === false
            ? "false"
            : "",
        suspended_reason: existingData.suspended_reason || "",
        suspended_until: existingData.suspended_until
          ? existingData.suspended_until.split("T")[0]
          : "",
      });
    } else {
      setFormData({
        is_blocked: "",
        blocked_reason: "",
        is_suspended: "",
        suspended_reason: "",
        suspended_until: "",
      });
      setErrors({});
    }
  }, [isOpen, existingData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "is_blocked" || name === "is_suspended") {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        ...(name === "is_blocked" && value === "true"
          ? { is_suspended: "", suspended_reason: "", suspended_until: "" }
          : {}),
        ...(name === "is_suspended" && value === "true"
          ? { is_blocked: "", blocked_reason: "" }
          : {}),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  /* -------------------- NEW CODE START HERE -------------------- */
  const handleBlockSubmit = async () => {
    const newErrors = {};
    if (formData.is_blocked === "") {
      newErrors.general = "Please select Block or Unblock.";
    }
    if (formData.is_blocked === "true" && !formData.blocked_reason.trim()) {
      newErrors.blocked_reason = "Blocked reason is required.";
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setBlockLoading(true); // separate loader for block

    const payload = {
      ...(entityType === "vendor"
        ? { vendor_id: entityId }
        : { rider_id: entityId }),
      is_blocked: formData.is_blocked === "true",
      blocked_reason: formData.blocked_reason,
    };

    try {
      const response = await apiRequest(
        "POST",
        entityType === "vendor"
          ? "/vendor/change-vendor-status"
          : "/riders/change-rider-status",
        payload
      );
      if (response?.data) {
        toast.success("Block status updated successfully");
        onClose();
      } else {
        toast.error("Failed to update block status.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    } finally {
      setBlockLoading(false);
    }
  };

  const handleSuspendSubmit = async () => {
    const newErrors = {};
    if (formData.is_suspended === "") {
      newErrors.general = "Please select Suspend or Re-Activate.";
    }
    if (formData.is_suspended === "true") {
      if (!formData.suspended_reason.trim()) {
        newErrors.suspended_reason = "Suspended reason is required.";
      }
      if (!formData.suspended_until) {
        newErrors.suspended_until = "Suspended until date is required.";
      }
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSuspendLoading(true); // separate loader for suspend

    const payload = {
      ...(entityType === "vendor"
        ? { vendor_id: entityId }
        : { rider_id: entityId }),
      is_suspended: formData.is_suspended === "true",
      suspended_reason: formData.suspended_reason,
      suspended_until:
        formData.is_suspended === "true" && formData.suspended_until
          ? new Date(formData.suspended_until).toISOString()
          : null,
    };

    try {
      const response = await apiRequest(
        "POST",
        entityType === "vendor"
          ? "/vendor/change-vendor-status"
          : "/riders/change-rider-status",
        payload
      );
      if (response?.data) {
        toast.success("Suspend status updated successfully");
        onClose();
      } else {
        toast.error("Failed to update suspend status.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    } finally {
      setSuspendLoading(false);
    }
  };
  /* -------------------- NEW CODE END HERE -------------------- */

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg w-full max-w-md relative">
        <h2 className="text-lg font-semibold mb-4 capitalize">
          {entityType} - Block or Suspend
        </h2>

        {errors.general && (
          <p className="text-red-500 text-sm mb-2">{errors.general}</p>
        )}

        {/* Block Section */}
        <div className="mb-4">
          <label className="block font-semibold mb-1">Block Account</label>
          <select
            name="is_blocked"
            value={formData.is_blocked}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            disabled={blockLoading}
          >
            <option value="">Select One Option</option>
            <option value="true">Block</option>
            <option value="false">Unblock</option>
          </select>

          <input
            type="text"
            name="blocked_reason"
            placeholder="Blocked reason"
            value={formData.blocked_reason}
            onChange={handleChange}
            className="w-full mt-2 border px-3 py-2 rounded"
            disabled={blockLoading}
          />
          {errors.blocked_reason && (
            <p className="text-red-500 text-sm">{errors.blocked_reason}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={onClose}
            className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
            disabled={blockLoading}
          >
            Cancel
          </button>
          <button
            onClick={handleBlockSubmit}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center justify-center min-w-[90px]"
            disabled={blockLoading}
          >
            {blockLoading ? (
              <span className="loader border-t-2 border-white w-4 h-4 rounded-full animate-spin" />
            ) : (
              "Save Block"
            )}
          </button>
        </div>

        {/* Suspend Section */}
        <div className="mb-4 mt-6">
          <label className="block font-semibold mb-1">Suspend Account</label>
          <select
            name="is_suspended"
            value={formData.is_suspended}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            disabled={suspendLoading}
          >
            <option value="">Select One Option</option>
            <option value="true">Suspend</option>
            <option value="false">Re-Activate</option>
          </select>

          <input
            type="text"
            name="suspended_reason"
            placeholder="Suspended reason"
            value={formData.suspended_reason}
            onChange={handleChange}
            className="w-full mt-2 border px-3 py-2 rounded"
            disabled={suspendLoading}
          />

          <input
            type="date"
            name="suspended_until"
            value={formData.suspended_until}
            onChange={handleChange}
            className="w-full mt-2 border px-3 py-2 rounded"
            disabled={suspendLoading}
          />

          {errors.suspended_reason && (
            <p className="text-red-500 text-sm">{errors.suspended_reason}</p>
          )}
          {errors.suspended_until && (
            <p className="text-red-500 text-sm">{errors.suspended_until}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={onClose}
            className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
            disabled={suspendLoading}
          >
            Cancel
          </button>
          <button
            onClick={handleSuspendSubmit}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center justify-center min-w-[90px]"
            disabled={suspendLoading}
          >
            {suspendLoading ? (
              <span className="loader border-t-2 border-white w-4 h-4 rounded-full animate-spin" />
            ) : (
              "Save Suspend"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BlockSuspendModal;
