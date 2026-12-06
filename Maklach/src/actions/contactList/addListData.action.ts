"use server";

import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";
import { contact } from "@prisma/client";
import { read, utils } from "xlsx";

// E.164 format validation regex
const e164Regex = /^\+[1-9]\d{1,14}$/;

interface ContactRow {
  [key: string]: any;
}

function extractPhoneNumber(row: ContactRow): string | null {
  const phoneColumns = [
    'phone',
    'phonenumber',
    'phone_number',
    'mobile',
    'cell',
    'contact',
    'contactnumber',
    'contact_number',
    'tel',
    'telephone',
    'customernumber',
    'customer_number',
    'number'
  ];

  for (const key of Object.keys(row)) {
    const normalizedKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (phoneColumns.includes(normalizedKey) && row[key]) {
      return row[key];
    }
  }

  return null;
}

function normalizePhoneNumber(phone: string): string {
  // Convert to string in case it's a number
  let normalizedPhone = phone.toString();

  // Remove all non-numeric characters except + at the start
  normalizedPhone = normalizedPhone
    .replace(/[^\d+]/g, '')
    .replace(/^\+*/, '+');

  // Ensure it starts with +
  if (!normalizedPhone.startsWith('+')) {
    normalizedPhone = '+' + normalizedPhone;
  }

  return normalizedPhone;
}

function validatePhoneNumber(phone: string): boolean {
  return e164Regex.test(phone);
}

export async function addListData(formData: FormData) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      throw Error(USER_NOT_AUTHENTICATED);
    }

    const file = formData.get("file") as File;
    const contactListId = formData.get("contactListId") as string;

    if (!file || !contactListId) {
      throw new Error("File and contact list ID are required");
    }

    const list = await db.contactList.findUnique({
      where: { id: contactListId, userId: session.user.id }
    });
    if (!list) throw new Error("Contact list not found");

    // Read the Excel file
    const buffer = await file.arrayBuffer();
    const workbook = read(buffer);

    // Get the first worksheet
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = utils.sheet_to_json<ContactRow>(worksheet);

    const validContacts: any[] = [];
    const invalidRows: { row: number; reason: string }[] = [];

    data.forEach((row: ContactRow, index: number) => {
      const phoneNumber = extractPhoneNumber(row);

      if (!phoneNumber) {
        invalidRows.push({
          row: index + 2,
          reason: 'No phone number found'
        });
        return;
      }

      const normalizedPhone = normalizePhoneNumber(phoneNumber);

      if (!validatePhoneNumber(normalizedPhone)) {
        invalidRows.push({
          row: index + 2,
          reason: `Invalid phone number format: ${phoneNumber} (must be in E.164 format, e.g., +14155552671)`
        });
        return;
      }

      validContacts.push({
        name: row.name || null,
        phoneNumber: normalizedPhone,
        email: row.email || null,
        context: row.context || null,
        contactListId: contactListId,
      });
    });

    if (validContacts.length === 0) {
      return {
        success: false,
        message: 'No valid contacts found in the file',
        invalidRows,
        totalProcessed: data.length,
        validContacts: 0
      };
    }

    // Create contacts in bulk
    const result = await db.contact.createMany({
      data: validContacts,
    });

    return {
      success: true,
      message: `Successfully added ${result.count} contacts`,
      invalidRows: invalidRows.length > 0 ? invalidRows : undefined,
      totalProcessed: data.length,
      validContacts: validContacts.length,
    };

  } catch (error) {
    console.error("Error uploading contacts:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to upload contacts",
    };
  }
}