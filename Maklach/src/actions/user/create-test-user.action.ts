"use server";
// Retired diagnostic action. Never create users outside the signup flow.
export default async function createTestUser() {
  return { error: "Test user creation is disabled. Use signup instead." };
}
