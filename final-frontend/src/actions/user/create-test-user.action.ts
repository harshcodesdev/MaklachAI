"use server";
import db from "@/lib/db";

async function createTestUser() {
    try{

        const user = await db.user.create({
            data: {
                email: "test@example.com",
                name: "Test User",
            },
        });

        console.log("Test User ID:", user.id);
       
        return user;
        
    } catch (error: any) {
    console.log(error);
    return { error: error.message };
    }
}

export default createTestUser;
