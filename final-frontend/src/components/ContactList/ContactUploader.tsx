'use client';

import { useState } from 'react';
import { addListData } from '../../../actions/contactList/addListData.action';


export default function ContactUploader({ contactListId }: any) {
  const [status, setStatus] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  async function handleSubmit(event: any) {
    event.preventDefault();
    setIsUploading(true);
    setStatus('');

    try {
      const formData = new FormData(event.target);
      const result = await addListData(formData);
      
      setStatus(result.message);
    } catch (error: any) {
      setStatus('Failed to upload contacts: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Upload Contacts</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <input 
          type="hidden" 
          name="contactListId" 
          value={contactListId} 
        />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Excel File (.xlsx)
          </label>
          <input
            type="file"
            name="file"
            accept=".xlsx"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>

        <button
          type="submit"
          disabled={isUploading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {isUploading ? 'Uploading...' : 'Upload Contacts'}
        </button>

        {status && (
          <div className={`mt-4 p-3 rounded-md ${
            status.includes('Successfully') 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {status}
          </div>
        )}
      </form>
    </div>
  );
}