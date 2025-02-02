"use client";
import { useState } from "react";
import createTestUser from "../../../actions/user/create-test-user.action";
import { createAssistant } from "../../../actions/assistant/createAssistant.action";
import { speakFirstType } from "@prisma/client";
import { updateAssistant } from "../../../actions/assistant/updateAssistant.action";
import { deleteAssistant } from "../../../actions/assistant/deleteAssistant.action";
import { createPhoneNumber } from "../../../actions/user-phone-no/createPhoneNumber.action";
import { updatePhoneNumber } from "../../../actions/user-phone-no/updatePhoneNumber.action";
import { deletePhoneNumber } from "../../../actions/user-phone-no/deletePhoneNumber.action";
import ContactUploader from "@/components/ContactList/ContactUploader";
import { createContactList } from "../../../actions/contactList/createContactList.action";
import AddContactForm from "@/components/ContactList/AddContactForm";
import CampaignForm from "@/components/Campaign/CampaignForm";
import { createCampaign } from "../../../actions/campaign/createCampaign.actions";
import CampaignManager from "@/components/Campaign/CampaignManager.action";

export default function Test() {
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

    async function handleClick() {
      const res = await createTestUser(); // ✅ Now works as a Server Action
      setUser(res);
    }

  async function handlecreateAssistant() {
    const params = {
      name: "Anjali",
      companyName: "Tata",
      speakFirst: speakFirstType.CLIENT,
      systemPrompt: "you are a fridnly bot",
      model: "random",
      voice: "random",
      language: "english",
      temprature: 0.5,
      maxCallDuration: 30,
    };
    const res = await createAssistant(params); // ✅ Now works as a Server Action
    setUser(res);
  }

  async function handleUpdateAssistant() {
    const params = {
      assistantId: "cm6nj464500017aene54pc5im",
      name: "Anjali Arora",
      companyName: "Tata",
      speakFirst: speakFirstType.CLIENT,
      systemPrompt: "you are a fridnly bot",
      model: "random",
      voice: "random",
      language: "english",
      temprature: 0.5,
      maxCallDuration: 30,
    };
    const res = await updateAssistant(params);
    setUser(res);
  }

  async function handleDeleteAssistant() {
    const params = {
      assistantId: "cm6nj464500017aene54pc5im",
    };
    const res = await deleteAssistant(params);
    setUser(res);
  }

  async function handleCreatePhoneNumber() {
    const params = {
      name: "lol",
      number: "+7017446342",
      sid: "23432323",
      authToken: "56789",
    };

    const res = await createPhoneNumber(params);
    setUser(res);
  }

  async function handleUpdatePhoneNumber() {
    const params = {
      phoneNumberId: "cm6nl5mdl00037aen5df32y2z",
      name: "lolbhaishab",
      number: "+7017446342",
      sid: "23432323",
      authToken: "56789",
    };

    const res = await updatePhoneNumber(params);
    setUser(res);
  }

  async function handleDeletePhoneNumber() {
    const params = {
      phoneNumberId: "cm6nl5mdl00037aen5df32y2z",
    };

    const res = await deletePhoneNumber(params);
    setUser(res);
  }

  async function handleCreateContactList(){
    const params = {
      name: "SampleList",
      description: "List of vc Funding people"
    };
    const res = await createContactList(params);
    setUser(res);
  }

  const handleSubmit = async (formData: FormData) => {
    try {
      setError(null);
      const response = await createCampaign(formData);
      
      if (!response.success) {
        setError(response.message!);
        return;
      }
      
      setUser(response.campaign);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Campaign creation error:', err);
    }
  };

  return (
    <div>
      {/* // user creation */}
      <button onClick={handleClick}>Create User</button>

      {/* // Assistant crreation */}
      <button onClick={handlecreateAssistant}>Create Assistant</button>
      {/* <button onClick={handleUpdateAssistant}>update Assistant</button> */}
      {/* <button onClick={handleDeleteAssistant}>delete Assistant</button> */}

      <button onClick={handleCreatePhoneNumber}>Create Phone Number</button>
      {/* <button onClick={handleUpdatePhoneNumber}>Update Phone Number</button>
      <button onClick={handleDeletePhoneNumber}>Delete Phone Number</button> */}

      {/* <button onClick={handleCreateContactList}>Create Contact List</button> */}

      {error && (
        <div style={{ color: 'red', margin: '10px 0' }}>
          {error}
        </div>
      )}
      
      {/* <CampaignForm onSubmit={handleSubmit} /> */}
      <CampaignManager />
      {user && <pre>{JSON.stringify(user, null, 2)}</pre>}
      {/* <ContactUploader contactListId="cm6nmhake00047aenh24edu11" /> */}
      {/* <AddContactForm contactListId="cm6nopcba00057aew9jxzsctt"  /> */}
    </div>
  );
}
