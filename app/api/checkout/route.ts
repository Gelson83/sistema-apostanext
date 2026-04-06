import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET!, {
  apiVersion: '2023-10-16'
})

export async function POST() {
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price: process.env.STRIPE_PRO_PRICE!, quantity: 1 }],
    success_url: 'https://app.com/success',
    cancel_url: 'https://app.com/cancel'
  })

  return Response.json({ url: session.url })
}
