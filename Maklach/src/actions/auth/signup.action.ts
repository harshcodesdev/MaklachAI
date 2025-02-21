"use server";
import db from "@/lib/db";
import { hash } from "bcryptjs";
import { z } from "zod";

const signUpSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

interface SignUpParams {
  name: string;
  email: string;
  password: string;
}

export async function signUp(params: SignUpParams) {
  try {
    // Validate input
    const validatedFields = signUpSchema.safeParse(params);

    if (!validatedFields.success) {
      return {
        success: false,
        error: "Invalid input data",
      };
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email: params.email },
    });

    if (existingUser) {
      return {
        success: false,
        error: "Email already registered",
      };
    }

    // Hash password
    const hashedPassword = await hash(params.password, 12);

    // Create user
    const user = await db.user.create({
      data: {
        name: params.name,
        email: params.email,
        password: hashedPassword,
      },
    });

    console.log("User created:", user);

    return {
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  } catch (error) {
    console.error("Signup error:", error);
    return {
      success: false,
      error: "Failed to create account",
    };
  }
} 