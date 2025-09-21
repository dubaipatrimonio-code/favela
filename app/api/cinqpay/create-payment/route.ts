import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { amount, description, customer, items } = body

    console.log("[v0] Payment request received:", { amount, description, customer, itemCount: items?.length })

    const apiKey = process.env.CINQPAY_API_KEY

    if (!apiKey) {
      console.error("[v0] CINQPAY_API_KEY not configured")
      return NextResponse.json({ success: false, error: "API key not configured" }, { status: 500 })
    }

    const amountInCentavos = Math.round(amount * 100)
    console.log("[v0] Converting amount:", { originalAmount: amount, amountInCentavos })

    const cinqPayPayload = {
      amount: amountInCentavos,
      offer_hash: "demo123", // Hash da oferta - seria necessário criar uma oferta primeiro
      payment_method: "pix",
      customer: {
        name: customer?.name || "Cliente Teste",
        email: customer?.email || "cliente@email.com",
        phone_number: customer?.phone?.replace(/\D/g, "") || "11999999999",
        document: customer?.cpf?.replace(/\D/g, "") || "00000000000",
        street_name: "Rua Teste",
        number: "123",
        complement: "",
        neighborhood: "Centro",
        city: "São Paulo",
        state: "SP",
        zip_code: "01000000",
      },
      cart: items?.map((item: any, index: number) => ({
        product_hash: `prod_${index}`,
        title: item.name || "Produto",
        cover: null,
        price: Math.round((item.unitPrice || item.price || 0) * 100),
        quantity: item.quantity || 1,
        operation_type: 1,
        tangible: false,
        product_id: index + 1,
        offer_id: 1,
      })) || [
        {
          product_hash: "prod_demo",
          title: description || "Pedido",
          cover: null,
          price: amountInCentavos,
          quantity: 1,
          operation_type: 1,
          tangible: false,
          product_id: 1,
          offer_id: 1,
        },
      ],
      installments: 1,
      expire_in_days: 1,
      transaction_origin: "api",
    }

    console.log("[v0] Sending to CinqPay:", {
      ...cinqPayPayload,
      customer: { ...cinqPayPayload.customer, document: "[HIDDEN]" },
    })

    const endpoint = `https://api.cinqpay.com.br/api/public/v1/transactions?api_token=${apiKey}`

    console.log(`[v0] Calling CinqPay API: ${endpoint}`)

    const cinqPayResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(cinqPayPayload),
    })

    const responseText = await cinqPayResponse.text()
    console.log(`[v0] Response from CinqPay:`, responseText)

    let result
    try {
      result = JSON.parse(responseText)
    } catch (parseError) {
      console.error(`[v0] Failed to parse response:`, parseError)
      throw new Error("Invalid response format")
    }

    if (cinqPayResponse.ok && result) {
      console.log("[v0] PIX payment created successfully:", {
        transactionId: result.id || result.hash,
        hasQrCode: !!(result.qr_code || result.pix_qr_code),
        status: result.status,
      })

      return NextResponse.json({
        success: true,
        qr_code: result.qr_code || result.pix_qr_code,
        pix_code: result.pix_code || result.qr_code || result.pix_qr_code,
        transaction_id: result.id || result.hash,
        amount: result.amount || amountInCentavos,
        status: result.status || "pending",
      })
    } else {
      console.log(`[v0] Error from CinqPay:`, result)
      throw new Error(result?.message || "API Error")
    }
  } catch (error) {
    console.error("[v0] CinqPay error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Ocorreu um erro ao processar o pagamento. Tente novamente mais tarde.",
      },
      { status: 500 },
    )
  }
}
