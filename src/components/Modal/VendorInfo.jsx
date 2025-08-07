import { mdiClose } from "@mdi/js";
import Icon from "@mdi/react";
import { useState, useEffect } from "react";
import apiRequest from "../../lib/utils/apiInstance";
import { toast } from "react-toastify";

const VendorInfo = ({ isOpen, onClose, user, docType, userID, onUpdate }) => {
    const baseURL = import.meta.env.VITE_BACKEND_BASE_URL;
    const [status, setStatus] = useState("pending");
    const [reason, setReason] = useState("");
    const [validationErrors, setValidationErrors] = useState([]);
    const [isValidating, setIsValidating] = useState(false);
    const [documentData, setDocumentData] = useState({});
    const formatImageUrl = (url) => {
        if (!url) return null;
        return url.startsWith("http") ? url : `https://duuitt.hashsoftware.com//${url}`;
    };

    useEffect(() => {
        if (!user || !docType) return;

        // Set status and reason from the main document
        setStatus(user.status || "pending");
        setReason(user.vendor?.[docType]?.reason || "");
        console.log(user, ' hi ginny')


        const newData = {};

        // Handle different document types based on your data structure
        switch (docType) {
            case "profile":
                newData.profile = formatImageUrl(user.vendor?.profile_pic);
                break;
            case "pan_detail":
                newData.panDetails = user.vendor?.pan_detail || {};
                newData.panImageFront = formatImageUrl(user.vendor?.pan_detail?.image);
                break;
            case "bank_detail":
                newData.bankDetails = user.vendor?.bank_detail || {};
                break;
            case "fssai_detail":
                newData.fssaiDetails = user.vendor?.fssai_detail || {};
                newData.fssaiImage = formatImageUrl(user.vendor?.fssai_detail?.image);
                break;
            case "gstn_detail":
                newData.gstnDetails = user.vendor?.gstn_detail || {};
                newData.gstnImage = formatImageUrl(user.vendor?.gstn_detail?.image);
                break;
            case "restaurant_profile":
                newData.restaurent_details = user.request || {};

                break;
            default:
                break;
        }

        setDocumentData(newData);
    }, [user, docType]);

    const validateDocumentData = async (docType, documentData) => {
        setIsValidating(true);
        const errors = [];

        try {
            switch (docType) {
                case "pan_detail":
                    if (!documentData.panDetails?.pan_number) {
                        errors.push("PAN number is required.");
                    }
                    if (!documentData.panImageFront) {
                        errors.push("PAN image is required.");
                    }
                    break;
                case "bank_detail":
                    if (!documentData.bankDetails?.account_number) {
                        errors.push("Account number is required.");
                    }
                    if (!documentData.bankDetails?.ifsc_code) {
                        errors.push("IFSC code is required.");
                    }
                    break;
                case "fssai_detail":
                    if (!documentData.fssaiDetails?.account_number) {
                        errors.push("FSSAI number is required.");
                    }
                    if (!documentData.fssaiImage) {
                        errors.push("FSSAI image is required.");
                    }
                    break;
                case "gstn_detail":
                    if (!documentData.gstnDetails?.gstn_number) {
                        errors.push("GSTN number is required.");
                    }
                    if (!documentData.gstnImage) {
                        errors.push("GSTN image is required.");
                    }
                    break;
                default:
                    break;
            }
        } catch (err) {
            console.error("Validation error:", err);
            errors.push("Something went wrong during validation.");
        } finally {
            setIsValidating(false);
        }

        setValidationErrors(errors);
        return errors.length ? errors.join(". ") : null;
    };

    const handleStatusChange = (e) => {
        const newStatus = e.target.value;
        setStatus(newStatus);

        // Clear reason if status is not declined
        if (newStatus !== "declined") {
            setReason("");
        }
    };

    const handleReasonChange = (e) => {
        setReason(e.target.value);
    };

    const handleSave = async () => {
        if (status === "declined" && !reason.trim()) {
            toast.error("Please provide a reason for declining the document");
            return;
        }

        const errorMessage = await validateDocumentData(docType, documentData);
        if (errorMessage) {
            return toast.error(errorMessage); // don't proceed further
        }

        const payload = {
            vendor_id: user.vendor_id || userID,
            request_id: user._id,
            status,
            type: docType,
            restaurant_id:localStorage.getItem('restaurant_id'),
            reason: status === "declined" ? reason : "",
        };

        try {
            const response = await apiRequest("POST", "/admin/requests/update", payload);

            if (
                response?.success ||
                response?.statusCode === 200 ||
                response?.status === 201
            ) {
                toast.success(
                    response?.data?.message ||
                    response?.message ||
                    "Status updated successfully"
                );

                if (onUpdate) {
                    await onUpdate(userID, docType, {
                        status,
                        reason: status === "declined" ? reason : "",
                    });
                }

                onClose(); // ✅ move this after onUpdate
            } else {
                toast.error(
                    response?.data?.message ||
                    response?.message ||
                    "Failed to update status"
                );
            }
        } catch (error) {
            console.error("Error updating vendor data:", error);
            toast.error("Failed to update vendor data. Please try again.");
        }
    };


    if (!isOpen) return null;

    // Render document image component
    const renderDocumentImage = (image, label) => {
        return (
            <div className="col-span-2">
                <label className="block font-medium mt-2">{label}</label>
                {image ? (
                    <div className="border border-gray-200 rounded-xl overflow-hidden mt-2">
                        <img
                            src={image}
                            alt={label}
                            crossOrigin="anonymous"
                            className="w-full h-60 object-contain rounded"
                        />
                    </div>
                ) : (
                    <div className="w-full h-60 flex items-center justify-center bg-gray-200 text-gray-500 rounded mt-2">
                        No Image
                    </div>
                )}
            </div>
        );
    };

    // Render reason field when status is declined
    const renderReasonField = () => {
        if (status !== "declined") return null;

        return (
            <div className="col-span-2 mt-4">
                <label className="block py-1 text-sm font-semibold text-red-600">Reason for Declining *</label>
                <textarea
                    className="w-full p-2 border border-red-300 rounded focus:border-red-500 focus:outline-none"
                    rows="3"
                    placeholder="Please provide a reason for declining this document..."
                    value={reason}
                    onChange={handleReasonChange}
                    required
                />
            </div>
        );
    };

    // Render document form based on docType
    const renderDocumentForm = () => {
        switch (docType) {
            case "profile":
                return (
                    <div className="mt-4 flex justify-center">
                        <div className="relative w-60 h-60">
                            {documentData.profile ? (
                                <div className="w-full h-full border-2 border-gray-300 rounded-full overflow-hidden">
                                    <img
                                        src={documentData.profile}
                                        alt="Profile"
                                        crossOrigin="anonymous"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-500 rounded-full">
                                    No Image
                                </div>
                            )}
                        </div>
                    </div>
                );

            case "pan_detail":
                return (
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5 mt-4">
                        <div>
                            <label className="block font-medium mt-2">PAN Number</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.panDetails?.pan_number || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Status</label>
                            <select className="w-full p-2 border rounded" value={status} onChange={handleStatusChange}>
                                {/* <option value="pending">Pending</option> */}
                                <option value="">Select Status</option>
                                <option value="approved">Approved</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>
                        {renderReasonField()}
                        {renderDocumentImage(documentData.panImageFront, "PAN Card")}
                    </div>
                );

            case "bank_detail":
                return (
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5 mt-4">
                        <div>
                            <label className="block font-medium mt-2">Bank Name</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.bankDetails?.bank_name || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Account Number</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.bankDetails?.account_number || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">IFSC Code</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.bankDetails?.ifsc_code || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Status</label>
                            <select className="w-full p-2 border rounded" value={status} onChange={handleStatusChange}>
                                {/* <option value="pending">Pending</option> */}
                                <option value="">Select Status</option>
                                <option value="approved">Approved</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>
                        {renderReasonField()}
                    </div>
                );

            case "fssai_detail":
                return (
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5 mt-4">
                        <div>
                            <label className="block font-medium mt-2">FSSAI Number</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.fssaiDetails?.account_number || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Expiry Date</label>
                            <input
                                type="date"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.fssaiDetails?.expiration_date || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Status</label>
                            <select className="w-full p-2 border rounded" value={status} onChange={handleStatusChange}>
                                {/* <option value="pending">Pending</option> */}
                                <option value="">Select Status</option>
                                <option value="approved">Approved</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>
                        <div></div>
                        {renderReasonField()}
                        {renderDocumentImage(documentData.fssaiImage, "FSSAI Certificate")}
                    </div>
                );

            case "gstn_detail":
                return (
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5 mt-4">
                        <div>
                            <label className="block font-medium mt-2">GSTN Number</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.gstnDetails?.gstn_number || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Expiry Date</label>
                            <input
                                type="date"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.gstnDetails?.expiration_date || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Status</label>
                            <select className="w-full p-2 border rounded" value={status} onChange={handleStatusChange}>
                                {/* <option value="pending">Pending</option> */}
                                <option value="">Select Status</option>
                                <option value="approved">Approved</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>
                        <div></div>
                        {renderReasonField()}
                        {renderDocumentImage(documentData.gstnImage, "GSTN Certificate")}
                    </div>
                );
            case "restaurant_profile":
                return (
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5 mt-4">

                        <div>
                            <label className="block font-medium mt-2">Name</label>
                            <input type="text" className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.name || ""} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">About</label>
                            <textarea className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.about || ""} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Address</label>
                            <textarea className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.address || ""} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Landmark</label>
                            <input type="text" className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.landmark || ""} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Phone</label>
                            <input type="text" className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.phone || ""} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Email</label>
                            <input type="email" className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.email || ""} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Date of Founding</label>
                            <input type="date" className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.date_of_founding || ""} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Veg / Non-Veg</label>
                            <input type="text" className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.veg_non_veg || ""} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Minimum Order Value</label>
                            <input type="number" className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.minimum_order_value || ""} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Preparation Time (minutes)</label>
                            <input type="number" className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.minimum_order_preparation_time || ""} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Online Status</label>
                            <input type="text" className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.is_online ? "Online" : "Offline"} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">GST %</label>
                            <input type="number" className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.gst_percentage || ""} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Restaurant Charge %</label>
                            <input type="number" className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.restaurant_charge || ""} disabled />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Reason to Offline</label>
                            <textarea className="w-full p-2 border rounded bg-gray-100" value={documentData.restaurent_details?.reason_to_offline || ""} disabled />
                        </div>

                        {/* Coordinates */}
                        <div>
                            <label className="block font-medium mt-2">Coordinates</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.restaurent_details?.location?.coordinates?.join(", ") || ""}
                                disabled
                            />
                        </div>

                        {/* Status */}
                        <div>
                            <label className="block py-1 text-sm font-semibold">Status</label>
                            <select className="w-full p-2 border rounded" value={status} onChange={handleStatusChange}>
                                <option value="">Select Status</option>
                                <option value="approved">Approved</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>
                        <div></div>

                        {/* Reason + GSTN Image */}
                        {renderReasonField()}
                        {/* {renderDocumentImage(documentData.restaurent_details.assets, "Banner")} */}

                        {/* Banner Image */}
                        <div className="md:col-span-2">
                            <label className="block font-medium mt-2">Banner</label>
                            <img
                                src={`${baseURL}${documentData.restaurent_details?.banner}`}
                                crossOrigin="annonymous"
                                alt="Restaurant Banner"
                                className="max-w-full h-auto rounded border"
                            />
                        </div>

                        {/* Assets Images */}
                        {documentData.restaurent_details?.assets && documentData.restaurent_details?.assets.length > 0 && (
                            <div className="md:col-span-2">
                                <label className="block font-medium mt-2">Assets</label>
                                <div className="flex flex-wrap gap-4 mt-2">
                                    {documentData.restaurent_details?.assets.map((asset, index) => (
                                        <img
                                            key={index}
                                            src={`${baseURL}${asset}`}
                                            alt={`Asset ${index + 1}`}
                                            crossOrigin="annonymous"
                                            className="w-32 h-32 object-cover rounded border"
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                );

            default:
                return <p>Unknown document type</p>;
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999] px-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-[767px] relative max-h-[80vh] overflow-y-auto">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                >
                    <Icon path={mdiClose} size={1} />
                </button>
                <h2 className="text-xl font-semibold mb-4 capitalize">{docType.replace(/_/g, " ")}</h2>

                {validationErrors.length > 0 && (
                    <div className="text-red-600 text-sm mt-2">
                        <ul className="list-disc list-inside">
                            {validationErrors.map((err, i) => (
                                <li key={i}>{err}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {renderDocumentForm()}

                {docType !== "profile" && (
                    <div className="flex justify-end mt-4">
                        <button className="mr-2 bg-gray-500 text-white py-2 px-4 rounded" onClick={onClose}>
                            Cancel
                        </button>
                        <button
                            className="bg-green-500 text-white py-2 px-4 rounded"
                            onClick={handleSave}
                            disabled={isValidating}
                        >
                            {isValidating ? "Validating..." : "Save"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VendorInfo;