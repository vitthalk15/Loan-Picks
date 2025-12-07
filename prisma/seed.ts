
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const loanTypes = ['personal', 'education', 'vehicle', 'home', 'credit_line']
const banks = ['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak Mahindra']

async function main() {
    console.log('Start seeding ...')

    const products = []
    for (let i = 0; i < 15; i++) {
        const bank = banks[Math.floor(Math.random() * banks.length)]
        const type = loanTypes[Math.floor(Math.random() * loanTypes.length)]

        products.push({
            name: `${bank} ${type.charAt(0).toUpperCase() + type.slice(1)} Loan`,
            bank: bank,
            type: type,
            rate_apr: (Math.random() * (15 - 8) + 8).toFixed(2), // 8-15%
            min_income: Math.floor(Math.random() * (100000 - 20000) + 20000),
            min_credit_score: Math.floor(Math.random() * (800 - 650) + 650),
            tenure_min_months: 12,
            tenure_max_months: 60,
            processing_fee_pct: (Math.random() * 2).toFixed(1),
            prepayment_allowed: Math.random() > 0.2,
            disbursal_speed: Math.random() > 0.5 ? '24 Hours' : '3 Days',
            docs_level: Math.random() > 0.5 ? 'Minimal' : 'Standard',
            summary: `A great ${type} loan from ${bank} with competitive rates.`,
            faq: [
                { question: "Is prepayment allowed?", answer: "Yes, with standard charges." },
                { question: "What is the processing time?", answer: "Usually 24-48 hours." }
            ]
        })
    }

    for (const p of products) {
        await prisma.product.create({
            data: p,
        })
    }

    console.log(`Seeded ${products.length} products.`)
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
