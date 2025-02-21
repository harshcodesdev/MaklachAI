// 'use client';

// import { useState, useEffect } from 'react';
// import { createCampaign, } from '../../actions/campaign/createCampaign.actions';
// import { getAssistants } from '../../actions/assistant/getAssistants.action';
// import { getPhoneNumbers } from '../../actions/user-phone-no/getPhoneNumbers.action';
// import { getContactLists } from '../../actions/contactList/getContactList.action';

// interface Assistant {
//   id: string;
//   name: string;
// }

// interface PhoneNumber {
//   id: string;
//   number: string;
// }

// interface ContactList {
//   id: string;
//   name: string;
//   _count: {
//     contacts: number;
//   };
// }

// export default function CampaignForm() {
//   const [isLoading, setIsLoading] = useState(false);
//   const [status, setStatus] = useState('');
//   const [assistants, setAssistants] = useState<Assistant[]>([]);
//   const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>([]);
//   const [contactLists, setContactLists] = useState<ContactList[]>([]);
//   const [isDataLoading, setIsDataLoading] = useState(true);

//   useEffect(() => {
//     async function loadFormData() {
//       try {
//         const [assistantsData, numbersData, listsData] = await Promise.all([
//           getAssistants(),
//           getPhoneNumbers(),
//           getContactLists()
//         ]);

//         setAssistants(assistantsData);
//         setPhoneNumbers(numbersData);
//         setContactLists(listsData);
//       } catch (error) {
//         setStatus('Failed to load form data. Please refresh the page.');
//       } finally {
//         setIsDataLoading(false);
//       }
//     }

//     loadFormData();
//   }, []);

//   async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setIsLoading(true);
//     setStatus('');

//     try {
//       const formData = new FormData(event.currentTarget);
      
//       // Validate time inputs
//       const scheduleStart = formData.get('scheduleStart') as string;
//       const scheduleEnd = formData.get('scheduleEnd') as string;
      
//       if (scheduleStart && scheduleEnd && scheduleStart >= scheduleEnd) {
//         throw new Error('End time must be after start time');
//       }

//       const result = await createCampaign(formData);
      
//       if (result.success) {
//         setStatus('Campaign created successfully!');
//         (event.target as HTMLFormElement).reset();
//       } else {
//         setStatus(`Error: ${result.message}`);
//       }
//     } catch (error) {
//       setStatus(error instanceof Error ? error.message : 'Failed to create campaign');
//     } finally {
//       setIsLoading(false);
//     }
//   }

//   if (isDataLoading) {
//     return (
//       <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
//         <div className="flex items-center justify-center py-8">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
//           <span className="ml-2">Loading form data...</span>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
//       <h1 className="text-2xl font-bold mb-6">Create New Campaign</h1>
      
//       <form onSubmit={handleSubmit} className="space-y-4">
//         <div>
//           <label className="block text-sm font-medium mb-1">Name</label>
//           <input
//             type="text"
//             name="name"
//             required
//             className="w-full px-3 py-2 border rounded-md"
//             placeholder="Campaign Name"
//           />
//         </div>

//         <div>
//           <label className="block text-sm font-medium mb-1">Description</label>
//           <textarea
//             name="description"
//             rows={3}
//             className="w-full px-3 py-2 border rounded-md"
//             placeholder="Campaign Description"
//           />
//         </div>

//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label className="block text-sm font-medium mb-1">Assistant</label>
//             <select
//               name="assistantId"
//               required
//               className="w-full px-3 py-2 border rounded-md"
//             >
//               <option value="">Select Assistant</option>
//               {assistants.map((assistant) => (
//                 <option key={assistant.id} value={assistant.id}>
//                   {assistant.name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-1">Phone Number</label>
//             <select
//               name="numberId"
//               required
//               className="w-full px-3 py-2 border rounded-md"
//             >
//               <option value="">Select Number</option>
//               {phoneNumbers.map((number) => (
//                 <option key={number.id} value={number.id}>
//                   {number.number}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>

//         <div>
//           <label className="block text-sm font-medium mb-1">Contact List</label>
//           <select
//             name="contactListId"
//             required
//             className="w-full px-3 py-2 border rounded-md"
//           >
//             <option value="">Select Contact List</option>
//             {contactLists.map((list) => (
//               <option key={list.id} value={list.id}>
//                 {list.name} ({list._count.contacts} contacts)
//               </option>
//             ))}
//           </select>
//         </div>

//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label className="block text-sm font-medium mb-1">Max Attempts</label>
//             <input
//               type="number"
//               name="maxAttempts"
//               min="1"
//               max="10"
//               defaultValue="3"
//               className="w-full px-3 py-2 border rounded-md"
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-1">Calls Per Day</label>
//             <input
//               type="number"
//               name="callsPerDay"
//               min="1"
//               max="1000"
//               defaultValue="100"
//               className="w-full px-3 py-2 border rounded-md"
//             />
//           </div>
//         </div>

//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label className="block text-sm font-medium mb-1">Schedule Start</label>
//             <input
//               type="time"
//               name="scheduleStart"
//               className="w-full px-3 py-2 border rounded-md"
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-1">Schedule End</label>
//             <input
//               type="time"
//               name="scheduleEnd"
//               className="w-full px-3 py-2 border rounded-md"
//             />
//           </div>
//         </div>

//         <div>
//           <label className="block text-sm font-medium mb-1">Campaign Type</label>
//           <select
//             name="type"
//             required
//             className="w-full px-3 py-2 border rounded-md"
//           >
//             <option value="OUTBOUND_CALLS">Outbound Calls</option>
//             <option value="SMS">SMS</option>
//             <option value="MIXED">Mixed (Calls & SMS)</option>
//           </select>
//         </div>

//         <div>
//           <label className="block text-sm font-medium mb-1">Timezone</label>
//           <select
//             name="timezone"
//             defaultValue="UTC"
//             className="w-full px-3 py-2 border rounded-md"
//           >
//             <option value="UTC">UTC</option>
//             <option value="America/New_York">Eastern Time</option>
//             <option value="America/Chicago">Central Time</option>
//             <option value="America/Denver">Mountain Time</option>
//             <option value="America/Los_Angeles">Pacific Time</option>
//           </select>
//         </div>

//         <button
//           type="submit"
//           disabled={isLoading}
//           className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
//         >
//           {isLoading ? 'Creating Campaign...' : 'Create Campaign'}
//         </button>

//         {status && (
//           <div className={`p-3 rounded-md ${
//             status.includes('successfully') 
//               ? 'bg-green-100 text-green-800' 
//               : 'bg-red-100 text-red-800'
//           }`}>
//             {status}
//           </div>
//         )}
//       </form>
//     </div>
//   );
// }