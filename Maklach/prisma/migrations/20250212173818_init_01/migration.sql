/*
  Warnings:

  - A unique constraint covering the columns `[ultravoxCallId]` on the table `CallHistory` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "CallHistory_ultravoxCallId_key" ON "CallHistory"("ultravoxCallId");
