import { mdiClose } from "@mdi/js";
import Icon from "@mdi/react";
import { useState, useEffect } from "react";
import apiRequest from "../../lib/utils/apiInstance";
import { toast } from "react-toastify";

const RideInfoModal = ({ isOpen, onClose, user, docType, userID, onUpdate }) => {

    const [status, setStatus] = useState("pending");
    const [validationErrors, setValidationErrors] = useState([]);
    const [isValidating, setIsValidating] = useState(false);
    const [documentData, setDocumentData] = useState({
        profile: null,
        imageFront: null,
        imageBack: null,
        vehicleDetails: "",
        aadharDetails: "",
        vehicle_info: "",
        licenseNumber: "",
        expiryDate: "",
        aadharImageFront: null,
        aadharImageBack: null,
        panDetails: "",
        panImageFront: "",
        panImageBack: "",
        rcDetails: "",
        rcImageFront: "",
        rcImageBack: "",
        insuranceDetails: "",
        insuranceImageFront: "",
        pccDetails: "",
        pccImageFront: "",
        bankDetails: "",
    });

    // Validation patterns
    const validationPatterns = {
        aadhar: /^\d{12}$/,
        pan: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
        vehicleNumber: /^[A-Z]{2}\d{2}[A-Z]{1,2}\d{4}$/i,
    };

    // Helper function to validate image files
    const isValidImage = (file) => {
        if (!(file instanceof File)) return false;

        const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        const maxSize = 5 * 1024 * 1024; // 5MB
        const minSize = 10 * 1024; // 10KB

        return validTypes.includes(file.type) &&
            file.size >= minSize &&
            file.size <= maxSize;
    };

    // Helper function to validate dates
    const validateDate = (dateString, type) => {
        if (!dateString) return false;

        const date = new Date(dateString);
        const today = new Date();

        // Check if date is valid
        if (isNaN(date.getTime())) return false;

        if (type === 'expiry') {
            return date > today;
        }

        return true;
    };

    const extractTextFromImage = async (file) => {
        try {

            console.log('OCR extraction needed for:', file.name);
            return "";

            // Example with Tesseract.js (you'd need to install it):
            // const { createWorker } = require('tesseract.js');
            // const worker = createWorker();
            // await worker.load();
            // await worker.loadLanguage('eng');
            // await worker.initialize('eng');
            // const { data: { text } } = await worker.recognize(file);
            // await worker.terminate();
            // return text;
        } catch (error) {
            console.error('OCR extraction failed:', error);
            return "";
        }
    };

    const formatImageUrl = (url) => {
        if (!url) return null;
        return url.startsWith("http") ? url : `https://duuitt.hashsoft.io/${url}`;
    };

    useEffect(() => {
        if (!user || !docType) return;

        setStatus(user?.[docType]?.status || "pending");

        const newData = { ...documentData };
        switch (docType) {
            case "profile":
                newData.profile = formatImageUrl(user.profile_pic);
                break;
            case "vehicle_info":
                newData.vehicleDetails = user || "";
                newData.vehicle_info = user.vehicle_info?.toLowerCase() || "";
                break;
            case "vehicle_license":
                newData.licenseNumber = user.license_number || "";
                newData.expiryDate = user.expiry_date || "";
                newData.imageFront = formatImageUrl(user.front);
                newData.imageBack = formatImageUrl(user.back);
                break;
            case "aadhar":
                newData.aadharDetails = user || "";
                newData.aadharImageFront = formatImageUrl(user.front);
                newData.aadharImageBack = formatImageUrl(user.back);
                break;
            case "pan":
                newData.panDetails = user || "";
                newData.panImageFront = formatImageUrl(user.front);
                newData.panImageBack = formatImageUrl(user.back);
                break;
            case "rc":
                newData.rcDetails = user || "";
                newData.rcImageFront = formatImageUrl(user.front);
                newData.rcImageBack = formatImageUrl(user.back);
                break;
            case "vehicle_insurance":
                newData.insuranceDetails = user || "";
                newData.insuranceImageFront = formatImageUrl(user.front);
                break;
            case "pcc":
                newData.pccDetails = user || "";
                newData.pccImageFront = formatImageUrl(user.front);
                break;
            case "bank_detail":
                newData.bankDetails = user || "";
                break;
            default:
                break;
        }
        setDocumentData(newData);
    }, [user, docType]);


    const validateDocumentData = async (docType, documentData) => {
        setIsValidating(true);
        const errors = [];

        const validateFile = (file, label) => {
            if (!file) {
                errors.push(`${label} is required.`);
            } else if (file instanceof File && !isValidImage(file)) {
                errors.push(`${label} must be a valid image (JPEG/PNG, 10KB–5MB).`);
            }
        };

        try {
            switch (docType) {
                case "profile":
                    console.log(documentData, 'this is the data', docType)

                    validateFile(documentData.profile, "Profile image");
                    break;

                case "vehicle_info":
                    console.log(documentData, 'this is the data', docType)
                    if (!documentData.vehicleDetails?.vehicle_type) {
                        errors.push("Vehicle type is required.");
                    }

                    if (!documentData.vehicleDetails?.vehicle_number) {
                        errors.push("Vehicle number is required.");
                    }
                    // } else if (
                    //     !validationPatterns.vehicleNumber.test(
                    //         documentData.vehicleDetails.vehicle_number.replace(/\s+/g, '').toUpperCase()
                    //     )
                    // ) {
                    //     errors.push("Invalid vehicle number format (e.g., MH12AB1234).");
                    // }
                    break;


                case "vehicle_license":
                    console.log(documentData, 'this is the data', docType)

                    if (!documentData.licenseNumber) errors.push("License number is required.");
                    if (!documentData.expiryDate || !validateDate(documentData.expiryDate, 'expiry')) {
                        errors.push("Valid expiry date is required.");
                    }
                    validateFile(documentData.imageFront, "License front image");
                    validateFile(documentData.imageBack, "License back image");

                    if (documentData.imageFront instanceof File) {
                        const text = await extractTextFromImage(documentData.imageFront);
                        if (text && !text.replace(/\s/g, '').includes(documentData.licenseNumber?.replace(/\s/g, ''))) {
                            errors.push("License number mismatch with image.");
                        }
                    }
                    break;

                case "aadhar":
                    if (!documentData.aadharDetails?.aadhar_number) {
                        errors.push("Aadhar number is required.");
                    }
                    // } else if (!validationPatterns.aadhar.test(documentData.aadharDetails.aadhar_number.replace(/\s/g, ''))) {
                    //     errors.push("Invalid Aadhar number format.");
                    // }
                    validateFile(documentData.aadharImageFront, "Aadhar front image");
                    validateFile(documentData.aadharImageBack, "Aadhar back image");

                    // if (documentData.aadharImageFront instanceof File) {
                    //     const text = await extractTextFromImage(documentData.aadharImageFront);
                    //     const aadharNo = documentData.aadharDetails.aadhar_number.replace(/\s/g, '');
                    //     if (text && !text.replace(/\s/g, '').includes(aadharNo)) {
                    //         errors.push("Aadhar number mismatch with image.");
                    //     }
                    // }
                    break;

                case "pan":
                    console.log(documentData, 'this is the data', docType)

                    if (!documentData.panDetails?.pan_number) {
                        errors.push("PAN number is required.");
                    }
                    // } else if (!validationPatterns.pan.test(documentData.panDetails.pan_number)) {
                    //     errors.push("Invalid PAN number format.");
                    // }
                    validateFile(documentData.panImageFront, "PAN image");

                    // if (documentData.panImageFront instanceof File) {
                    //     const text = await extractTextFromImage(documentData.panImageFront);
                    //     if (text && !text.toUpperCase().includes(documentData.panDetails.pan_number.toUpperCase())) {
                    //         errors.push("PAN number mismatch with image.");
                    //     }
                    // }
                    break;

                case "rc":
                    console.log(documentData, 'this is the data', docType)
                    if (!documentData.rcDetails.expiry_date || !validateDate(documentData.rcDetails.expiry_date, 'expiry')) {
                        errors.push("Valid expiry date is required.");
                    }

                    // if (!documentData.rcDetails?.registration_number) {
                    //     errors.push("Vehicle registration number is required.");
                    // }
                    validateFile(documentData.rcImageFront, "RC front image");
                    validateFile(documentData.rcImageBack, "RC back image");

                    // if (documentData.rcImageFront instanceof File) {
                    //     const text = await extractTextFromImage(documentData.rcImageFront);
                    //     const regNum = documentData.rcDetails.registration_number?.replace(/\s/g, '').toUpperCase();
                    //     if (text && !text.replace(/\s/g, '').toUpperCase().includes(regNum)) {
                    //         errors.push("Registration number mismatch with image.");
                    //     }
                    // }
                    break;

                case "vehicle_insurance":
                    console.log(documentData, 'this is the data', docType)

                    if (!documentData.insuranceDetails.expiry_date || !validateDate(documentData.insuranceDetails.expiry_date, 'expiry')) {
                        errors.push("Valid expiry date is required.");
                    }
                    validateFile(documentData.insuranceImageFront, "Insurance image");
                    break;

                case "pcc":
                    // if (!documentData.pccDetails?.certificate_number) {
                    //     errors.push("Certificate number is required.");
                    // }
                    if (!documentData.pccDetails.expiry_date || !validateDate(documentData.pccDetails.expiry_date, 'expiry')) {
                        errors.push("Valid expiry date is required.");
                    }
                    validateFile(documentData.pccImageFront, "PCC image");
                    break;

                case "bank_detail":
                    if (!documentData.bankDetails?.account_number) {
                        errors.push("Account number is required.");
                    }
                    if (!documentData.bankDetails?.ifsc_code) {
                        errors.push("IFSC code is required.");
                    }
                    break;

                default:
                    errors.push("Unknown document type.");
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
        setDocumentData((prevData) => {
            const newData = { ...prevData };
            switch (docType) {
                case "vehicle_info":
                    newData.vehicleDetails = {
                        ...newData.vehicleDetails,
                        status: newStatus,
                    };
                    break;
                case "vehicle_insurance":
                    newData.insuranceDetails = {
                        ...newData.insuranceDetails,
                        status: newStatus,
                    };
                    break;
                case "rc":
                    newData.rcDetails = {
                        ...newData.rcDetails,
                        status: newStatus,
                    };
                    break;
                case "aadhar":
                    newData.aadharDetails = {
                        ...newData.aadharDetails,
                        status: newStatus,
                    };
                    break;
                case "pan":
                    newData.panDetails = {
                        ...newData.panDetails,
                        status: newStatus,
                    };
                    break;
                case "pcc":
                    newData.pccDetails = {
                        ...newData.pccDetails,
                        status: newStatus,
                    };
                    break;
                case "bank_detail":
                    newData.bankDetails = {
                        ...newData.bankDetails,
                        status: newStatus,
                    };
                    break;
                default:
                    newData.status = newStatus;
                    break;
            }

            return newData;
        });
    };

    const handleSave = async () => {
        const errorMessage = await validateDocumentData(docType, documentData);

        if (errorMessage) {
            toast.error(errorMessage);
            return;
        }

        const formData = {
            rider_id: userID,
            key: docType,
            status,
        };

        try {
            const response = await apiRequest('POST', '/riders/admin/update-status', formData);

            if (response?.success || response?.statusCode === 200 || response?.status === 201) {
                toast.success(response?.message || "Status updated successfully");
                onUpdate(userID, docType, { status });
                onClose();
            } else {
                toast.error(response?.message || "Failed to update status");
                console.error("Failed to update status:", response);
            }
        } catch (error) {
            toast.error("An error occurred while updating status");
            console.error("Error updating status:", error);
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
                            crossOrigin="annonymous"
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
                                        crossOrigin="annonymous"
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
            case "vehicle_info":
                return (
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5">
                        <div>
                            <label className="block py-1 text-sm font-semibold">Status</label>
                            <select
                                className="w-full p-2 border rounded"
                                value={documentData.vehicleDetails?.status || "pending"}
                                onChange={handleStatusChange}
                            >
                                <option value="approved">Approve</option>
                                <option value="pending">Pending</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>

                        <div>
                            <label className="block py-1 text-sm font-semibold">Vehicle Number</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.vehicleDetails.vehicle_number || ""}
                                disabled
                            />
                        </div>

                        <div className="col-span-2">
                            <label className="block font-medium mt-2">Vehicle Type</label>
                            <div className="grid grid-cols-2 gap-4">
                                <div
                                    className={`px-3 py-4 border-2 rounded flex flex-col items-center justify-center transition-all 
                                    ${documentData.vehicleDetails?.vehicle_type === "scooty" ? "border-blue-500 bg-blue-100" : "border-gray-300"}`}
                                >
                                    <input type="radio" name="vehicle_type" value="scooty" checked={documentData.vehicleDetails?.vehicle_type === "scooty"} disabled className="hidden" />
                                    <span className="text-6xl">🛵</span>
                                    <span className="block text-center mt-4 font-semibold">scooty</span>
                                </div>

                                <div
                                    className={`px-3 py-4 border-2 rounded flex flex-col items-center justify-center transition-all 
                                    ${documentData.vehicleDetails?.vehicle_type === "bike" ? "border-blue-500 bg-blue-100" : "border-gray-300"}`}
                                >
                                    <input type="radio" name="vehicle_type" value="bike" checked={documentData.vehicleDetails?.vehicle_type === "bike"} disabled className="hidden" />
                                    <span className="text-6xl">🏍️</span>
                                    <span className="block text-center mt-4 font-semibold">Bike</span>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case "vehicle_insurance":
                return (
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5 mt-4">
                        <div>
                            <label className="block font-medium mt-2">Expiry Date</label>
                            <input
                                type="date"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.insuranceDetails?.expiry_date || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Status</label>
                            <select className="w-full p-2 border rounded" value={documentData.insuranceDetails?.status || "pending"} onChange={handleStatusChange}>
                                <option value="approved">Approve</option>
                                <option value="pending">Pending</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>
                        {renderDocumentImage(documentData.insuranceImageFront, "Insurance Document (Front)")}
                    </div>
                );
            case "vehicle_license":
                return (
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5 mt-4">
                        <div>
                            <label className="block py-1 text-sm font-semibold">Status</label>
                            <select className="w-full p-2 border rounded" value={status} onChange={handleStatusChange}>
                                <option value="approved">Approve</option>
                                <option value="pending">Pending</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>
                        <div>
                            <label className="block font-medium mt-2">License Number</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.licenseNumber || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block font-medium mt-2">Expiry Date</label>
                            <input
                                type="date"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.expiryDate || ""}
                                disabled
                            />
                        </div>
                        {renderDocumentImage(documentData.imageFront, "DL Front Side")}
                        {renderDocumentImage(documentData.imageBack, "DL Back Side")}
                    </div>
                );
            case "aadhar":
                return (
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5 mt-4">
                        <div>
                            <label className="block font-medium mt-2">Aadhar Number</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.aadharDetails?.aadhar_number || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Status</label>
                            <select className="w-full p-2 border rounded" value={documentData.aadharDetails?.status || "pending"} onChange={handleStatusChange}>
                                <option value="approved">Approve</option>
                                <option value="pending">Pending</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>
                        {renderDocumentImage(documentData.aadharImageFront, "Aadhar Front Side")}
                        {renderDocumentImage(documentData.aadharImageBack, "Aadhar Back Side")}
                    </div>
                );
            case "pan":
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
                            <select className="w-full p-2 border rounded" value={documentData.panDetails?.status || "pending"} onChange={handleStatusChange}>
                                <option value="approved">Approve</option>
                                <option value="pending">Pending</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>
                        {renderDocumentImage(documentData.panImageFront, "PAN Front Side")}
                        {renderDocumentImage(documentData.panImageBack, "PAN Back Side")}
                    </div>
                );
            case "rc":
                return (
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5 mt-4">
                        <div>
                            <label className="block font-medium mt-2">Expiry Date</label>
                            <input
                                type="date"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.rcDetails?.expiry_date || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Status</label>
                            <select className="w-full p-2 border rounded" value={documentData.rcDetails?.status || "pending"} onChange={handleStatusChange}>
                                <option value="approved">Approve</option>
                                <option value="pending">Pending</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>
                        {renderDocumentImage(documentData.rcImageFront, "RC Front Side")}
                        {renderDocumentImage(documentData.rcImageBack, "RC Back Side")}
                    </div>
                );
            case "pcc":
                return (
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5 mt-4">
                        <div>
                            <label className="block font-medium mt-2">Expiry Date</label>
                            <input
                                type="date"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.pccDetails?.expiry_date || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Status</label>
                            <select className="w-full p-2 border rounded" value={documentData.pccDetails?.status || "pending"} onChange={handleStatusChange}>
                                <option value="approved">Approve</option>
                                <option value="pending">Pending</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>
                        {renderDocumentImage(documentData.pccImageFront, "PCC Document")}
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
                            <label className="block font-medium mt-2">IFSC Number</label>
                            <input
                                type="text"
                                className="w-full p-2 border rounded bg-gray-100"
                                value={documentData.bankDetails?.ifsc_code || ""}
                                disabled
                            />
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Status</label>
                            <select className="w-full p-2 border rounded" value={documentData.bankDetails?.status || "pending"} onChange={handleStatusChange}>
                                <option value="approved">Approve</option>
                                <option value="pending">Pending</option>
                                <option value="declined">Declined</option>
                            </select>
                        </div>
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

                {/* Conditionally render save/cancel buttons only if not in profile mode */}
                {docType !== "profile" && (
                    <div className="flex justify-end mt-4">
                        <button className="mr-2 bg-gray-500 text-white py-2 px-4 rounded" onClick={onClose}>Cancel</button>
                        <button className="bg-green-500 text-white py-2 px-4 rounded" onClick={handleSave} disabled={isValidating}>
                            {isValidating ? "Validating..." : "Save"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RideInfoModal;