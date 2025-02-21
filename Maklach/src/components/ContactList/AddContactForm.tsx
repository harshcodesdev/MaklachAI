'use client';

import { useState } from 'react';
import { addContact } from '../../actions/contactList/contact/addContact.action';

interface AddContactFormProps {
  contactListId: string;
}

export default function AddContactForm({ contactListId }: AddContactFormProps) {
  const [status, setStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus('');

    try {
      const formData = new FormData(event.currentTarget);
      const params = {
        name: formData.get('name') as string,
        phoneNumber: formData.get('phoneNumber') as string,
        email: formData.get('email') as string,
        context: formData.get('context') as string,
        contactListId
      };

      const result = await addContact(params);
      
      if (result.success) {
        setStatus('Contact added successfully');
        (event.target as HTMLFormElement).reset();
      } else {
        setStatus(`Failed to add contact: ${result.error}`);
      }
    } catch (error: any) {
      setStatus('Failed to add contact: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Add New Contact</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Name
          </label>
          <input
            type="text"
            name="name"
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            placeholder="John Doe"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number *
          </label>
          <input
            type="tel"
            name="phoneNumber"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            placeholder="+1234567890"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            name="email"
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            placeholder="john@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Context/Notes
          </label>
          <textarea
            name="context"
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            placeholder="Additional information about the contact..."
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Adding Contact...' : 'Add Contact'}
        </button>

        {status && (
          <div className={`mt-4 p-3 rounded-md ${
            status.includes('successfully') 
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