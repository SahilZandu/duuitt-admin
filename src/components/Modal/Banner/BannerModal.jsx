import { useState } from "react";
import Icon from "@mdi/react";
import { mdiClose, mdiPlus, mdiTrashCan } from "@mdi/js";
import Button from "@/components/Button/Button";
import { toast } from "react-toastify";

const BannerModal = ({ isOpen, onClose, onSubmit }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [expireAt, setExpireAt] = useState("");
  const [files, setFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [additionalDetails, setAdditionalDetails] = useState([]);
  const [loading, setLoading] = useState(false);

  // Max limits
  const MAX_BANNER_IMAGES = 1;
  const MAX_DETAILS = 2;

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const newFiles = [...files, ...selectedFiles].slice(0, MAX_BANNER_IMAGES); // limit 3
    setFiles(newFiles);
    setImagePreviews(newFiles.map((file) => URL.createObjectURL(file)));
  };

  const handleDetailChange = (index, field, value) => {
    const newDetails = [...additionalDetails];
    newDetails[index][field] = value;
    setAdditionalDetails(newDetails);
  };

  const addDetail = () => {
    if (additionalDetails.length < MAX_DETAILS) {
      setAdditionalDetails([
        ...additionalDetails,
        { name: null, details: null, image: null, box_type: null },
      ]);
    }
  };

  const removeDetail = (index) => {
    const newDetails = [...additionalDetails];
    newDetails.splice(index, 1);
    setAdditionalDetails(newDetails);
  };

  const handleSubmit = async () => {
    // ✅ Require at least 1 banner image
    // if (files.length === 0) {
    //   toast.error("Please upload at least one banner image.");
    //   return;
    // }

    // ✅ Require expire date
    if (!expireAt) {
      toast.error("Expire date is required.");
      return;
    }

    // ✅ Require box_type only if details are added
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
    formData.append("expireAt", expireAt);

    // Banner images
    files.forEach((file) => formData.append("banner_images", file));

    // Additional details
    if (additionalDetails.length) {
      const detailsPayload = additionalDetails.map((d, i) => ({
        name: d.name,
        details: d.details,
        box_type: d.box_type,
        image: d.image ? `file_${i}` : null,
      }));

      formData.append("additional_details", JSON.stringify(detailsPayload));

      additionalDetails.forEach((d, i) => {
        if (d.image) {
          formData.append(`file_${i}`, d.image);
        }
      });
    }

    try {
      await onSubmit(formData);
      onClose();
      setTitle("");
      setDescription("");
      setBackgroundColor("#ffffff");
      setExpireAt("");
      setFiles([]);
      setImagePreviews([]);
      setAdditionalDetails([]);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong while saving.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999] px-4">
      <div className="bg-white p-6 rounded-lg w-full max-w-[767px] relative max-h-[85vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <Icon path={mdiClose} size={1} />
        </button>

        <h2 className="text-xl font-semibold mb-4">Add New Banner</h2>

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

        {/* Background Color */}
        <div className="mb-4">
          <label className="block text-sm font-medium">Background Color</label>
          <input
            type="color"
            value={backgroundColor}
            onChange={(e) => setBackgroundColor(e.target.value)}
            className="w-16 h-10 border border-gray-300 rounded mt-1"
          />
        </div>

        {/* Expire At */}
        <div className="mb-4">
          <label className="block text-sm font-medium">Expire At</label>
          <input
            type="datetime-local"
            value={expireAt}
            onChange={(e) => setExpireAt(e.target.value)}
            className="w-full border border-gray-300 px-3 py-2 rounded mt-1"
            min={new Date().toISOString().slice(0, 16)} // ✅ Prevent past dates
          />
        </div>

        {/* Banner Images */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">
            Banner Images (max {MAX_BANNER_IMAGES})
          </label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileChange}
            disabled={files.length >= MAX_BANNER_IMAGES}
            className="mb-2"
          />
          <div className="flex gap-3 flex-wrap">
            {imagePreviews.map((preview, index) => (
              <img
                key={index}
                src={preview}
                alt={`preview-${index}`}
                className="w-24 h-24 object-cover rounded"
              />
            ))}
          </div>
        </div>

        {/* Additional Details */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium">
              Additional Details (max {MAX_DETAILS})
            </label>
            {additionalDetails.length < MAX_DETAILS && (
              <button
                type="button"
                onClick={addDetail}
                className="flex items-center text-blue-600 hover:text-blue-800"
              >
                <Icon path={mdiPlus} size={0.8} className="mr-1" /> Add Detail
              </button>
            )}
          </div>

          {additionalDetails.map((detail, index) => (
            <div key={index} className="border p-3 rounded mb-3">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">Detail {index + 1}</span>
                <button
                  type="button"
                  onClick={() => removeDetail(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Icon path={mdiTrashCan} size={0.8} />
                </button>
              </div>

              {/* Name */}
              <input
                type="text"
                placeholder="Name"
                value={detail.name}
                onChange={(e) =>
                  handleDetailChange(index, "name", e.target.value)
                }
                className="w-full border border-gray-300 px-3 py-2 rounded mb-2"
              />

              {/* Details */}
              <textarea
                placeholder="Details"
                value={detail.details}
                onChange={(e) =>
                  handleDetailChange(index, "details", e.target.value)
                }
                className="w-full border border-gray-300 px-3 py-2 rounded mb-2"
              />
              {/* Box Type */}
              <select
                value={detail.box_type}
                onChange={(e) =>
                  handleDetailChange(index, "box_type", e.target.value)
                }
                className="w-full border border-gray-300 px-3 py-2 rounded mb-2"
              >
                <option value="">Select Box Type</option>
                <option value="circle">Circle</option>
                {/* <option value="square">Square</option> */}
                <option value="rectangle">Rectangle</option>
              </select>

              {/* Image */}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  handleDetailChange(index, "image", file);
                }}
                className="mb-2"
              />

              {/* Preview */}
              {detail.image && (
                <img
                  src={URL.createObjectURL(detail.image)}
                  alt={`detail-img-${index}`}
                  className="w-24 h-24 object-cover rounded"
                />
              )}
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
            {loading ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BannerModal;
