/*
  Warnings:

  - You are about to drop the `callHistory` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "callHistory";

-- CreateTable
CREATE TABLE "CallHistory" (
    "id" TEXT NOT NULL,
    "assistantName" TEXT NOT NULL,
    "campaignName" TEXT NOT NULL,
    "customerName" TEXT,
    "customerNumber" TEXT NOT NULL,
    "callAnswered" BOOLEAN NOT NULL DEFAULT false,
    "callStartedAt" TIMESTAMP(3),
    "callEndedAt" TIMESTAMP(3),
    "callDuration" INTEGER,
    "callSummary" TEXT,
    "transcript" JSONB,
    "callSid" TEXT,
    "ultravoxCallId" TEXT,
    "shortSummary" TEXT,
    "metrics" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CallHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CallHistory_callSid_key" ON "CallHistory"("callSid");
