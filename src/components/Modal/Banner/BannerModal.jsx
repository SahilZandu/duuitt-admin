import { useState, useEffect, useRef } from "react";
import Icon from "@mdi/react";
import { mdiClose, mdiPlus, mdiTrashCan } from "@mdi/js";
import Button from "@/components/Button/Button";
import { toast } from "react-toastify";

const BannerModal = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [backgroundColorText, setBackgroundColorText] = useState("#000000");
  const [expireAt, setExpireAt] = useState("");
  const [files, setFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [additionalDetails, setAdditionalDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const objectUrlsRef = useRef([]);

  const MAX_BANNER_IMAGES = 1;
  const MAX_DETAILS = 2;

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setTitle(initialData.title || "");
        setDescription(initialData.description || "");
        setBackgroundColor(initialData.backgroundColor || "#ffffff");
        setBackgroundColorText(initialData.backgroundColorText || "#000000");
        setExpireAt(
          initialData.expireAt
            ? new Date(initialData.expireAt).toISOString().slice(0, 16)
            : ""
        );
        if (initialData.image_urls?.length) {
          setImagePreviews(initialData.image_urls.map((url) => `${url}`));
          setFiles([]); // Clear files when loading existing data
        } else {
          setImagePreviews([]);
          setFiles([]);
        }
        setAdditionalDetails(initialData.additional_details || []);
      } else {
        setTitle("");
        setDescription("");
        setBackgroundColor("#ffffff");
        setBackgroundColorText("#000000");
        setExpireAt("");
        setFiles([]);
        setImagePreviews([]);
        setAdditionalDetails([]);
      }
    }
  }, [isOpen, initialData]);

  // Cleanup object URLs when component unmounts
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });
      objectUrlsRef.current = [];
    };
  }, []);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length === 0) return;

    // Revoke old URLs to prevent memory leaks
    objectUrlsRef.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });
    objectUrlsRef.current = [];

    // Replace old files with new ones (don't append)
    const newFiles = selectedFiles.slice(0, MAX_BANNER_IMAGES);
    const newPreviews = newFiles.map((file) => {
      const url = URL.createObjectURL(file);
      objectUrlsRef.current.push(url);
      return url;
    });

    setFiles(newFiles);
    setImagePreviews(newPreviews);
  };

  const handleRemoveImage = () => {
    // Revoke object URLs
    objectUrlsRef.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });
    objectUrlsRef.current = [];

    setFiles([]);
    setImagePreviews([]);
  };

  const handleDetailChange = (index, field, value) => {
    const newDetails = [...additionalDetails];

    // Special handling for image field to create preview URL
    if (field === "image" && value instanceof File) {
      const url = URL.createObjectURL(value);
      objectUrlsRef.current.push(url);
      newDetails[index] = {
        ...newDetails[index],
        [field]: value,
        imagePreview: url, // Store preview URL separately
      };
    } else {
      newDetails[index] = { ...newDetails[index], [field]: value };
    }

    setAdditionalDetails(newDetails);
  };

  const addDetail = () => {
    if (additionalDetails.length < MAX_DETAILS) {
      setAdditionalDetails([
        ...additionalDetails,
        { name: "", details: "", image: null, box_type: "" },
      ]);
    }
  };

  const removeDetail = (index) => {
    const newDetails = [...additionalDetails];
    newDetails.splice(index, 1);
    setAdditionalDetails(newDetails);
  };

  const handleSubmit = async () => {
    // Validate that at least one image is present (either new file or existing preview)
    if (imagePreviews.length === 0) {
      toast.error("Please upload at least one banner image");
      return;
    }

    for (let i = 0; i < additionalDetails.length; i++) {
      if (!additionalDetails[i].box_type) {
        toast.error(`Box type is required for Detail ${i + 1}.`);
        return;
      }
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("backgroundColor", backgroundColor);
    formData.append("backgroundColorText", backgroundColorText);
    formData.append("expireAt", expireAt);

    // Only append new files if they exist (for new upload or replacement)
    if (files.length > 0) {
      files.forEach((file) => formData.append("banner_images", file));
    }

    if (additionalDetails.length) {
      const detailsPayload = additionalDetails.map((d, i) => ({
        name: d.name,
        details: d.details,
        box_type: d.box_type,
        image: d.image ? `file_${i}` : null,
      }));

      formData.append("additional_details", JSON.stringify(detailsPayload));

      additionalDetails.forEach((d, i) => {
        if (d.image instanceof File) {
          formData.append(`file_${i}`, d.image);
        }
      });
    }

    // Pass the FormData + id if editing
    try {
      await onSubmit(formData, initialData?._id);
      // Close modal after successful submission
      onClose();
    } catch (err) {
      console.error(err);
      // Don't show toast here as parent already shows it
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999] px-4">
      <div className="bg-white p-6 rounded-lg w-full max-w-[767px] relative max-h-[85vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <Icon path={mdiClose} size={1} />
        </button>

        <h2 className="text-xl font-semibold mb-4">
          {initialData ? "Edit Banner" : "Add New Banner"}
        </h2>

        {/* Title */}
        <div className="mb-4">
          <label className="block text-sm font-medium">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-gray-300 px-3 py-2 rounded mt-1"
            placeholder="Enter banner title"
          />
        </div>

        {/* Description */}
        <div className="mb-4">
          <label className="block text-sm font-medium">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-gray-300 px-3 py-2 rounded mt-1"
            placeholder="Enter description"
          />
        </div>

        {/* Background + Text Color */}
        <div
          style={{
            backgroundColor: backgroundColor,
            color: backgroundColorText,
            padding: "20px",
            borderRadius: "8px",
          }}
        >
          <div className="flex items-center gap-6 mb-4">
            <div>
              <label className="block text-sm font-medium">Background</label>
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="w-16 h-10 border border-gray-300 rounded mt-1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Text</label>
              <input
                type="color"
                value={backgroundColorText}
                onChange={(e) => setBackgroundColorText(e.target.value)}
                className="w-16 h-10 border border-gray-300 rounded mt-1"
              />
            </div>
          </div>
          <p>This is a preview text 🎨</p>
        </div>

        {/* Expire At */}
        {/* <div className="mb-4">
          <label className="block text-sm font-medium">Expire At</label>
          <input
            type="datetime-local"
            value={expireAt}
            onChange={(e) => setExpireAt(e.target.value)}
            className="w-full border border-gray-300 px-3 py-2 rounded mt-1"
            min={new Date().toISOString().slice(0, 16)}
          />
        </div> */}

        {/* Banner Images */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">
            Banner Images (max {MAX_BANNER_IMAGES})
          </label>
          {imagePreviews.length === 0 ? (
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="mb-2"
            />
          ) : (
            <div className="flex gap-3 flex-wrap items-start">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative">
                  <img
                    src={preview}
                    alt={`preview-${index}`}
                    className="w-24 h-24 object-cover rounded"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                    title="Remove image"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Additional Details */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium">
              Additional Details (max {MAX_DETAILS})
            </label>

            {/* Only show Add button if limit not reached */}
            {additionalDetails.length < MAX_DETAILS && (
              <Button
                type="button"
                onClick={addDetail}
                className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded flex items-center gap-1"
              >
                <Icon path={mdiPlus} size={0.8} />
                Add Detail
              </Button>
            )}
          </div>

          {additionalDetails.map((detail, index) => (
            <div
              key={index}
              className="border rounded p-4 mb-3 relative bg-gray-50"
            >
              <button
                type="button"
                onClick={() => removeDetail(index)}
                className="absolute top-2 right-2 text-red-600 hover:text-red-800"
              >
                <Icon path={mdiTrashCan} size={1} />
              </button>

              {/* Name */}
              <div className="mb-3">
                <input
                  type="text"
                  placeholder="Name"
                  value={detail.name}
                  onChange={(e) =>
                    handleDetailChange(index, "name", e.target.value)
                  }
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                />
              </div>

              {/* Details */}
              <div className="mb-3">
                <textarea
                  placeholder="Details"
                  value={detail.details}
                  onChange={(e) =>
                    handleDetailChange(index, "details", e.target.value)
                  }
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                />
              </div>

              {/* Box Type */}
              <div className="mb-3">
                <select
                  value={detail.box_type}
                  onChange={(e) =>
                    handleDetailChange(index, "box_type", e.target.value)
                  }
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                >
                  <option value="">Select Box Type</option>
                  <option value="square">Square</option>
                  <option value="circle">Circle</option>
                </select>
              </div>

              {/* Image */}
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleDetailChange(
                      index,
                      "image",
                      e.target.files ? e.target.files[0] : null
                    )
                  }
                />

                {detail.image && (
                  <img
                    src={
                      detail.imagePreview || detail.image // Use stored preview URL or existing DB URL
                    }
                    alt="detail preview"
                    className="w-24 h-24 object-cover rounded mt-2 border border-gray-300 shadow-sm"
                    onError={(e) =>
                      (e.currentTarget.src = "/fallback-dish.png")
                    } // fallback if image is broken
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button
            onClick={onClose}
            className="bg-gray-300 hover:bg-gray-400 text-black px-4 py-2 rounded"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : initialData
              ? "Update Banner"
              : "Save Banner"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BannerModal;
