CREATE TABLE "StripeCreditGrant" (
  "sessionId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "credits" DOUBLE PRECISION NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StripeCreditGrant_pkey" PRIMARY KEY ("sessionId")
);
