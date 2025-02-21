-- DropForeignKey
ALTER TABLE "contact" DROP CONSTRAINT "contact_contactListId_fkey";

-- AddForeignKey
ALTER TABLE "contact" ADD CONSTRAINT "contact_contactListId_fkey" FOREIGN KEY ("contactListId") REFERENCES "contactList"("id") ON DELETE CASCADE ON UPDATE CASCADE;
