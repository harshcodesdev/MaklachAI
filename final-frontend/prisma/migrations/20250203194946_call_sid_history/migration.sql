/*
  Warnings:

  - A unique constraint covering the columns `[callSid]` on the table `callHistory` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "callHistory" ADD COLUMN     "callSid" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "callHistory_callSid_key" ON "callHistory"("callSid");
