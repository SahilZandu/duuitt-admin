import React, { useState } from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import Button from '@/components/Button/Button';

const userTypes = ['customer', 'rider', 'vendor'];

const PrivacyTermsTabs = ({ pageContent, handleEditorChange, handleStaticPageSubmit, loading }) => {
    const [activeTab, setActiveTab] = useState('customer');

    return (
        <div className="mt-8">
            {/* Tab Headers */}
            <div className="flex space-x-4 border-b pb-2">
                {userTypes.map(type => (
                    <button
                        key={type}
                        onClick={() => setActiveTab(type)}
                        className={`px-4 py-2 font-medium capitalize ${
                            activeTab === type ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'
                        }`}
                    >
                        {type}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="mt-4 p-4 border rounded-md bg-gray-50">
                <h3 className="text-lg font-semibold capitalize mb-4">
                    {activeTab} Privacy Policy & Terms
                </h3>

                {/* Privacy Policy */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">Privacy Policy</label>
                    <CKEditor
                        editor={ClassicEditor}
                        data={pageContent[activeTab].privacy_policy}
                        onChange={(_, editor) =>
                            handleEditorChange(activeTab, 'privacy_policy', editor.getData())
                        }
                    />
                </div>

                {/* Terms */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">Terms & Conditions</label>
                    <CKEditor
                        editor={ClassicEditor}
                        data={pageContent[activeTab].terms}
                        onChange={(_, editor) =>
                            handleEditorChange(activeTab, 'terms', editor.getData())
                        }
                    />
                </div>

                {/* Save Button */}
                <Button
                    type="button"
                    onClick={() => handleStaticPageSubmit(activeTab)}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-md"
                >
                    {loading ? 'Saving...' : `Save ${activeTab} Policy`}
                </Button>
            </div>
        </div>
    );
};

export default PrivacyTermsTabs;
