import { useState, useEffect } from 'react';
import Icon from '@mdi/react';
import { mdiClose } from '@mdi/js';
import Button from '@/components/Button/Button';
import apiRequest from '@/lib/utils/apiInstance';

const BannerModal = ({ isOpen, onClose, onSubmit }) => {
    const [title, setTitle] = useState('');
    const [files, setFiles] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [expireAt, setExpireAt] = useState('');


    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        setFiles(selectedFiles);
        const previews = selectedFiles.map((file) => URL.createObjectURL(file));
        setImagePreviews(previews);
    };

    const handleSubmit = async () => {
        if (!title || files.length === 0) return;

        setLoading(true);
        const formData = new FormData();
        formData.append('title', title);
        if (expireAt) formData.append('expireAt', expireAt); 
        files.forEach((file) => formData.append('banner_images', file));

        try {
            await onSubmit(formData);
            onClose();
            setTitle('');
            setFiles([]);
            setImagePreviews([]);
            setExpireAt('');

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999] px-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-[767px] relative max-h-[80vh] overflow-y-auto">
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                >
                    <Icon path={mdiClose} size={1} />
                </button>

                <h2 className="text-xl font-semibold mb-4">Add New Banner</h2>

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
                <div className="mb-4">
                    <label className="block text-sm font-medium">Expire At</label>
                    <input
                        type="datetime-local"
                        value={expireAt}
                        onChange={(e) => setExpireAt(e.target.value)}
                        className="w-full border border-gray-300 px-3 py-2 rounded mt-1"
                    />
                </div>

                {/* Image Upload + Preview */}
                <div className="mb-6">
                    <label className="block text-sm font-medium mb-2">Banner Images</label>
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileChange}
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

                {/* Action Buttons */}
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
                        {loading ? 'Saving...' : 'Save'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default BannerModal;
