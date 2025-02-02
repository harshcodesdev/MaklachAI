"use server"

import { auth } from "@/auth"
import prisma from "@/db"
import { generateBookingEmailBody } from "@/lib/email/emailBody"
import { sendEmailUsingNodemailer } from "@/lib/email/sendEmail"

type BuyEventTicketParams = {
    eventId: string
}

export const buyEventTicket = async ({ eventId }: BuyEventTicketParams) => {
    try {
        // 1. Authenticate the user
        const session = await auth();
        if (!session?.user.id) {
            return { type: "error", resultCode: "UNAUTHENTICATED", message: "Login to buy ticket" }
        }

        // 2. Find the event in the database
        const event = await prisma.event.findUnique({
            where: { id: eventId },
        })
        if (!event) {
            return { type: "error", resultCode: "EVENT_NOT_FOUND" }
        }

        // 3. Create the order in the database
		const order = await prisma.order.create({
			data: {
				eventId: event.id,
				userId: session.user.id,
				status: "COMPLETED",
				ticket: {
					create: {
						tokenId: `TICKET-${event.id}-${session.user.id}-${Date.now()}`, // Generate a unique tokenId
						eventId: event.id,
						userId: session.user.id,
						status: "SOLD"
					}
				}
			},
			select: {
				id: true,
				ticket: true
			}
		});
		

        console.log("Order created:", order)

        // 4. Send a confirmation email to the user
        let buyerEmailAddress = session.user.email
        if (buyerEmailAddress && event) {
            const emailBody = await generateBookingEmailBody(event);
            sendEmailUsingNodemailer(buyerEmailAddress, "Ticket Purchased", emailBody)
        }

        // 5. Return a success response
        return { status: "success", message: "Ticket bought successfully", orderId: order.id, ticketId: order.ticket?.id }
    } catch (error) {
        console.error("Error processing the purchase:", error)
        return { type: "error", resultCode: "SERVER_ERROR", message: "Something went wrong" }
    }
}
