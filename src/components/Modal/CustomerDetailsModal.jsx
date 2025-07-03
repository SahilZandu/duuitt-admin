import React from "react";

const CustomerDetailsModal = ({ isOpen, onClose, data }) => {
  if (!isOpen || !data) return null;

  const { name, email, phone, profile_pic, gender, address, createdAt } = data;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Customer Details</h2>
          <button onClick={onClose} className="text-red-500 text-xl">
            ✕
          </button>
        </div>

        <div className="flex flex-col items-center text-center space-y-4">
          <img
            src={
              profile_pic
                ? `https://duuitt.hashsoftware.com//${profile_pic}`
                : "/assets/Images/profile.jpg"
            }
            alt="Customer"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/assets/Images/profile.jpg";
            }}
            className="w-24 h-24 rounded-full object-cover"
          />
          <div className="space-y-1 text-sm w-full">
            <p>
              <strong>Name:</strong> {name || "N/A"}
            </p>
            <p>
              <strong>Email:</strong> {email || "N/A"}
            </p>
            <p>
              <strong>Phone:</strong> {phone || "N/A"}
            </p>
            <p>
              <strong>Gender:</strong> {gender || "N/A"}
            </p>
            <p>
              <strong>Address:</strong> {address || "N/A"}
            </p>
            <p>
              <strong>Created At:</strong>{" "}
              {new Date(createdAt).toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetailsModal;
