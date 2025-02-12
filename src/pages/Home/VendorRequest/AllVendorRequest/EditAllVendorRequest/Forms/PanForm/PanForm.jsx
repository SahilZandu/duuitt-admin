import React, { useState, useEffect, useCallback } from "react";
import Button from "@/components/Button/Button";
import FormControl from "@/components/FormControl/FormControl";
import Input from "@/components/Input/Input";
import Switcher from "@/components/Switcher/Switcher";
import { useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import apiRequest from "../../../../../../../lib/utils/apiInstance";
import { toast } from "react-toastify";

const PanForm = ({ vendorData, requestID }) => {
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    pan_number: "", // GST Number
    image: null, // Uploaded File
    status: false, // Approve/Reject status
    request_id: "",
    vendor_id: "",
  });
  const navigate = useNavigate();
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    if (vendorData && Array.isArray(vendorData) && vendorData.length > 0) {
      const panDetail = vendorData[0]?.vendor?.pan_detail || {};
      const requestIDFromData = vendorData[0]?._id || "";

      setFormData((prevFormData) => ({
        ...prevFormData,
        pan_number: panDetail.pan_number || "",
        status: panDetail.status ?? false,
        image: panDetail.image || null,
        request_id: requestID || requestIDFromData,
        vendor_id: vendorData[0]?.vendor._id || "",
      }));

      if (panDetail.image) {
        setImagePreview(panDetail.image);
      }
    }
  }, [vendorData, requestID]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const status = formData.status ? "approved" : "declined";
    const payload = {
      vendor_id: formData.vendor_id,
      request_id: formData.request_id,
      status,
      type: 'pan_detail',
    };
    try {
      const response = await apiRequest("POST", "/admin/requests/update", payload);
      toast.success(response?.data?.message);

      navigate("/vendor-requests/all");
    } catch (error) {
      console.error("Error updating vendor data:", error);
      toast.error("Failed to update vendor data. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const redirectBack = () => {
    navigate('/vendor-requests/all');
  }

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setFormData((prev) => ({
        ...prev,
        image: file,
      }));
      setImagePreview(URL.createObjectURL(file));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: "image/pdf/*",
    maxFiles: 1,
  });

  return (
    <div className="max-w-full">
      <div className="page-header">
        <div className="row align-items-center">
          <div className="col">
            <div className="header-title mb-2">
              <button className="px-6 py-2 bg-gray-500 text-white font-semibold rounded-full shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500" onClick={redirectBack}>
                <i className="mdi mdi-arrow-left"></i>
                <span>Back</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-20 px-4 py-4 bg-white">
        <div className="grid grid-cols-1 gap-12">
          <h4 className="text-[24px] 2xl:text-[32px] font-semibold text-left">
            Edit request
          </h4>
          <form className="block" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-5">
              {/* Pre-filled Fields */}
              <FormControl label="PAN Card Number">
                <Input
                  name="name"
                  type="text"
                  className="bg-gray-300"
                  placeholder="Enter your pan card number"
                  value={formData.pan_number}
                  disabled
                />
              </FormControl>

              <FormControl label="Uploaded File" disabled>
                <div
                  {...getRootProps()}
                  className={`border border-dashed p-4 rounded-md text-center  bg-gray-200 ${isDragActive
                    ? "border-blue-600 bg-blue-100"
                    : "border-gray-300"
                    }`}
                >
                  <input {...getInputProps()} disabled className="bg-gray-200" />
                  {isDragActive ? (
                    <p>Drop the file here...</p>
                  ) : (
                    <p>
                      <i className="mdi mdi-cloud-download text-blue-600 mr-2"></i>
                      Drag & drop a file, or click to select one
                    </p>
                  )}
                </div>
                {imagePreview && (
                  <div className="mt-4">
                    <img
                      src={imagePreview}
                      alt="Uploaded Preview"
                      className="w-full h-48 object-contain"
                      disabled
                    />
                  </div>
                )}
              </FormControl>

              <div className="flex items-center mt-4 gap-[10px]">
                <div
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, status: !prev.status }))
                  }
                  className={`w-16 h-8 flex items-center bg-gray-300 rounded-full p-1 cursor-pointer ${formData.status ? "bg-green-500" : "bg-red-500"
                    }`}
                >
                  <div
                    className={`w-8 h-8 bg-white rounded-full shadow-md transform duration-300 ${formData.status ? "translate-x-6" : ""
                      }`}
                  ></div>
                </div>
                <span>{formData.status ? "Approved" : "Rejected"}</span>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              isloading={isSubmitting}
              disabled={isSubmitting}
              className="px-6 py-2 bg-gray-500 float-end text-white font-semibold rounded-full shadow-sm hover:bg-green-500 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PanForm;
