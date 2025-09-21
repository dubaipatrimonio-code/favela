import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const webhookData = await request.json()
    console.log("[v0] Cinq webhook received:", webhookData)

    // Process webhook data here
    // Update order status, send notifications, etc.

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("[v0] Webhook error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
