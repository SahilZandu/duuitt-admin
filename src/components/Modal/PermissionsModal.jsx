import { Dialog } from '@headlessui/react';
import { CheckCircle } from 'lucide-react'; // Optional icon library

const PermissionsModal = ({ isOpen, onClose, permissions }) => {
    const activePermissions = (permissions || []).filter(p => p.active);

    return (
        <Dialog open={isOpen} onClose={onClose} className="fixed z-50 inset-0 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 py-8 bg-black bg-opacity-30">
                <Dialog.Panel className="bg-white rounded-2xl p-6 shadow-xl w-full max-w-xl overflow-hidden">
                    <Dialog.Title className="text-2xl font-bold mb-5 text-gray-800">🔐 Permissions</Dialog.Title>

                    {activePermissions.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-2 custom-scroll">
                            {activePermissions.map((perm) => (
                                <div
                                    key={perm.id}
                                    className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-3 py-2 rounded-lg text-sm shadow-sm"
                                >
                                    <CheckCircle className="w-4 h-4 text-blue-600" />
                                    <span>{perm.name}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500">No active permissions</p>
                    )}

                    <div className="mt-6 flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                        >
                            Close
                        </button>
                    </div>
                </Dialog.Panel>
            </div>
        </Dialog>
    );
};

export default PermissionsModal;
