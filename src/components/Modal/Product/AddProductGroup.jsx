import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "@mdi/react";
import { mdiClose } from "@mdi/js";
import apiRequest from "../../../lib/utils/apiInstance";
import { toast } from "react-toastify";

const AddProductGroup = ({ isOpen, onClose, handleAddgroupSubmit, restaurant_id, vendor_id, editGroupData }) => {


    const [isActive, setIsActive] = useState(false);
    const [groupTitle, setGroupTitle] = useState("");
    const [errors, setErrors] = useState({});

    // Populate fields when editGroupData is available
    useEffect(() => {
        if (editGroupData) {
            setGroupTitle(editGroupData.name || "");
            setIsActive(editGroupData.status || false);
        } else {
            setGroupTitle(""); // Reset when adding new
            setIsActive(false);
        }
    }, [editGroupData]);

    const handleToggle = () => {
        setIsActive((prevState) => !prevState);
    };

    const handleModalClose = () => {
        setGroupTitle("");
        setIsActive(false);
        setErrors({});
        onClose();
    };

    const handleSubmit = async () => {
        let newErrors = {};

        if (!groupTitle.trim()) {
            newErrors.groupTitle = "Group Title is required.";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        const payload = {
            restaurant_id,
            status: isActive,
            name: groupTitle,
        };

        try {
            let response;
            if (editGroupData) {
                if (editGroupData && editGroupData._id) {
                    payload.category_id = editGroupData._id;
                }
                response = await apiRequest("POST", `/food-item/category/update`, payload);
            } else {
                // **Create new product group**
                response = await apiRequest("POST", "/food-item/category", payload);
            }

            if (response?.statusCode === 200 || response?.status === 201) {
                toast.success(response?.message || (editGroupData ? "Product group updated successfully" : "Product group created successfully"));
                handleAddgroupSubmit();
                handleModalClose(); // Close modal after success
            } else {
                toast.error(response?.message || "Failed to save product group");
            }
        } catch (error) {
            console.error("Error submitting form:", error);
            toast.error("An error occurred. Please try again.");
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999] px-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-[767px] relative max-h-[80vh] overflow-y-auto">
                {/* Close Button */}
                <button
                    onClick={handleModalClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                >
                    <Icon path={mdiClose} size={1} />
                </button>

                <h2 className="text-xl font-semibold mb-4">{editGroupData ? "Edit Product Group" : "Add Product Group"}</h2>

                <div className="grid md:grid-cols-2 grid-cols-1 gap-5 mb-4 p-4 rounded-md relative">
                    <div className="d-flex flex-col">
                        <label className="block py-1 text-sm font-semibold">Group Title</label>
                        <input
                            type="text"
                            value={groupTitle}
                            onChange={(e) => setGroupTitle(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                        />
                        {errors.groupTitle && <p className="text-red-500 text-xs mt-1">{errors.groupTitle}</p>}
                    </div>

                    <div className="d-flex flex-col">
                        <label className="block text-sm font-medium text-gray-700">
                            Inactive/Active
                        </label>
                        <div
                            className={`w-16 h-8 flex items-center rounded-full p-1 cursor-pointer transition duration-300 ${isActive ? "bg-green-500" : "bg-gray-300"}`}
                            onClick={handleToggle}
                        >
                            <div
                                className={`w-6 h-6 bg-white rounded-full shadow-md transform duration-300 ${isActive ? "translate-x-6" : "translate-x-0"}`}
                            ></div>
                        </div>
                        <span className="ml-2">{isActive ? "Active" : "Inactive"}</span>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        className="px-4 py-2 float-end bg-green-600 text-white rounded-md"
                        onClick={handleSubmit}
                    >
                        {editGroupData ? "Update Group" : "Add Group"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddProductGroup;
