import { useState } from 'react';
import { mdiClose } from '@mdi/js';
import Icon from '@mdi/react';
import { toast } from 'react-toastify';

const AddTiming = ({ isOpen, onClose, restaurant_id }) => {
    if (!isOpen) return null; // Ensures the modal only renders when open

    const [timingData, setTimingData] = useState({
        day: 'All Days',
        openTime: '',
        closeTime: '',
        status: 'Active',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setTimingData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!timingData.openTime || !timingData.closeTime) {
            toast.error('Please fill all required fields');
            return;
        }

        console.log('Submitting:', timingData);
        toast.success('Timing added successfully');
        onClose(); // Close modal after submission
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 z-50">
            <div className="bg-white w-full max-w-[767px] p-8 rounded-xl">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Add Restaurent Timing</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <Icon path={mdiClose} size={1} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Select Day</label>
                            <select
                                name="day"
                                value={timingData.day}
                                onChange={handleChange}
                                className="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                            >
                                <option value="All Days">All Days</option>
                                <option value="Monday">Monday</option>
                                <option value="Tuesday">Tuesday</option>
                                <option value="Wednesday">Wednesday</option>
                                <option value="Thursday">Thursday</option>
                                <option value="Friday">Friday</option>
                                <option value="Saturday">Saturday</option>
                                <option value="Sunday">Sunday</option>
                            </select>
                        </div>

                        {/* Open Time */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Open Time</label>
                            <input
                                type="time"
                                name="openTime"
                                value={timingData.openTime}
                                onChange={handleChange}
                                className="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                                required
                            />
                        </div>

                        {/* Close Time */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Close Time</label>
                            <input
                                type="time"
                                name="closeTime"
                                value={timingData.closeTime}
                                onChange={handleChange}
                                className="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                                required
                            />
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
