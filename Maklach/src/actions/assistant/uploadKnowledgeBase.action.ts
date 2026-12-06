"use server"

import { auth } from "@/lib/auth"
import db from "@/lib/db"
import { extractTextFromPDF, extractTextFromDOCX } from "@/lib/pdf-extractor"

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export async function uploadKnowledgeBase(files: File[], assistantId: string) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw new Error("Unauthorized")
    }

    const assistant = await db.assistant.findUnique({
      where: { id: assistantId, userId: session.user.id }
    });
    if (!assistant) throw new Error("Assistant not found");

    const knowledgeBaseEntries = await Promise.all(
      files.map(async (file) => {
        // Check file size
        if (file.size > MAX_FILE_SIZE) {
          throw new Error(`File ${file.name} exceeds maximum size of 10MB`)
        }

        let content = ""

        try {
          if (file.type === "application/pdf") {
            content = await extractTextFromPDF(file)
          } else if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
            content = await extractTextFromDOCX(file)
          } else {
            throw new Error(`Unsupported file type: ${file.type}`)
          }

          // Check if content was extracted
          if (!content.trim()) {
            throw new Error(`No text content could be extracted from ${file.name}`)
          }

          return await db.knowledgeBase.create({
            data: {
              name: file.name,
              content,
              assistantId,
            }
          })
        } catch (error) {
          console.error(`Error processing file ${file.name}:`, error)
          throw new Error(`Failed to process ${file.name}: ${error instanceof Error ? error.message : "Unknown error"}`)
        }
      })
    )

    return { success: true, data: knowledgeBaseEntries }
  } catch (error) {
    console.error("Error uploading knowledge base:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to upload knowledge base"
    }
  }
}
