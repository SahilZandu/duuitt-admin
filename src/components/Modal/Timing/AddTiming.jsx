import { useState } from "react";
import { mdiClose } from "@mdi/js";
import Icon from "@mdi/react";
import { toast } from "react-toastify";
import apiRequest from "../../../lib/utils/apiInstance";
import { Navigate, useNavigate } from "react-router-dom";

const AddTiming = ({ isOpen, onClose, restaurant_id, vendor_id }) => {
    if (!isOpen) return null; // Prevent unnecessary rendering
    const [errors, setErrors] = useState({});
    const navigate=useNavigate();
    const [isAllDays, setIsAllDays] = useState(true); // New state for radio buttons

    const [timingData, setTimingData] = useState({
        day: "Sunday",
        openTime: "",
        closeTime: "",
        status: "Active",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setTimingData((prev) => ({ ...prev, [name]: value }));
    };

    const handleRadioChange = (e) => {
        const value = e.target.value === "All Days";
        setIsAllDays(value);
        if (value) {
            setTimingData((prev) => ({ ...prev, day: "All Days" }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setErrors({}); // Reset previous errors

        if (!timingData.openTime || !timingData.closeTime) {
            setErrors({ openTime: "Required", closeTime: "Required" });
            return;
        }

        if (timingData.openTime >= timingData.closeTime) {
            setErrors({ closeTime: "Close time must be after open time" });
            return;
        }

        const timingsPayload = {
            is_all_day: isAllDays,
        };

        if (isAllDays) {
            // All days have the same timings
            timingsPayload.all_days = {
                outlet_status: timingData.status === "Active",
                timings: [
                    {
                        days_of_week: [0, 1, 2, 3, 4, 5, 6], // All days
                        is_edit_delete: true,
                        open_times: timingData.openTime,
                        close_time: timingData.closeTime,
                    },
                ],
            };
        } else {
            const dayIndex = getDayIndex(timingData.day);

            // Initialize an array with empty objects for all days
            const specifiedTimings = Array(7).fill(null).map((_, index) => ({
                outlet_status: false, // Default to inactive
                timings: [],
            }));

            // Assign the selected day's data
            specifiedTimings[dayIndex] = {
                outlet_status: timingData.status === "Active",
                timings: [
                    {
                        days_of_week: dayIndex, // Single number instead of array
                        is_edit_delete: true,
                        open_times: timingData.openTime,
                        close_time: timingData.closeTime,
                    },
                ],
            };

            timingsPayload.specified = specifiedTimings;
        }

        try {
            const response = await apiRequest("POST", `/restaurant/add-restaurant-timings`, {
                restaurant_id,
                vendor_id,
                timings: timingsPayload,
            });
            if (response?.statusCode === 200 || response?.status === 201) {
                toast.success(response.data.message ?? 'Restaurant updated successfully');
                onClose();
                navigate('/organization/list')
            } else {
                toast.error(response?.message || "Failed to save product group");
            }
        } catch (error) {
            console.error("Error submitting timing:", error);
            setErrors({ general: "Something went wrong, please try again later." });
        }
    };




    const getDayIndex = (day) => ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].indexOf(day);

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 z-50">
            <div className="bg-white w-full max-w-lg p-6 rounded-xl shadow-lg">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Add Restaurant Timing</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <Icon path={mdiClose} size={1} />
                    </button>
                </div>
                {errors.general && (
                    <p className="text-red-500 text-sm text-center mt-2">{errors.general}</p>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        {/* Radio buttons for All Days / Specified Day */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Timing Type</label>
                            <div className="flex items-center space-x-4 mt-1">
                                <label className="flex items-center space-x-2">
                                    <input
                                        type="radio"
                                        name="timingType"
                                        value="All Days"
                                        checked={isAllDays}
                                        onChange={handleRadioChange}
                                    />
                                    <span>All Days</span>
                                </label>
                                <label className="flex items-center space-x-2">
                                    <input
                                        type="radio"
                                        name="timingType"
                                        value="Specified Day"
                                        checked={!isAllDays}
                                        onChange={handleRadioChange}
                                    />
                                    <span>Specified Day</span>
                                </label>
                            </div>
                        </div>

                        {/* Day selection (only if Specified Day is selected) */}
                        {!isAllDays && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Select Day</label>
                                <select
                                    name="day"
                                    value={timingData.day}
                                    onChange={handleChange}
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                                >
                                    {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day) => (
                                        <option key={day} value={day}>{day}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Open Time */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Open Time</label>
                            <input
                                type="time"
                                name="openTime"
                                value={timingData.openTime}
                                onChange={handleChange}
                                className={`mt-1 block w-full p-2 border ${errors.openTime ? "border-red-500" : "border-gray-300"} rounded-lg`}
                                required
                            />
                            {errors.openTime && <p className="text-red-500 text-sm">{errors.openTime}</p>}
                        </div>

                        {/* Close Time */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Close Time</label>
                            <input
                                type="time"
                                name="closeTime"
                                value={timingData.closeTime}
                                onChange={handleChange}
                                className={`mt-1 block w-full p-2 border ${errors.closeTime ? "border-red-500" : "border-gray-300"} rounded-lg`}
                                required
                            />
                            {errors.closeTime && <p className="text-red-500 text-sm">{errors.closeTime}</p>}
                        </div>

                        {/* Status Dropdown */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Status</label>
                            <select
                                name="status"
                                value={timingData.status}
                                onChange={handleChange}
                                className="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end md:col-span-2">
                            <button onClick={onClose} className="mr-4 px-4 py-2 bg-gray-500 text-white rounded-md">Cancel</button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                            >
                                Add Timing
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddTiming;
