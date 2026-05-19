// ─────────────────────────────────────────────
//  Payment Configuration
// ─────────────────────────────────────────────

const paymentConfig = {
  accounts: [
    {
      bank: 'Bank Al Habib',
      accountTitle: 'Muhammad Shayan Shakeel',
      accountNumber: '50460081002452019',
      iban: 'PK83BAHL5046008100245201',
    },
    {
      bank: 'NayaPay / Easypaisa / JazzCash',
      accountTitle: 'Muhammad Shayan Shakeel',
      accountNumber: '0329-3758981',
      iban: null,
    },
  ],
  whatsapp: '+923293758981',
  whatsappMessage: (orderId, total) =>
    `Assalam o Alaikum! I have placed an order on Myreva Olfactives.\n\nOrder ID: ${orderId}\nTotal: Rs ${total} PKR\n\nI have transferred the payment. Here is the proof of payment. Please confirm my order. 🙏`,
  shipping: {
    standard: 200,       // flat shipping fee in PKR
    freeAbove: 4000,     // free shipping on orders above this amount
  },
}

export default paymentConfig
