import { PrismaClient, Prisma } from '@prisma/client'
import { MOCK_PRODUCTS } from '../src/lib/mock-data'

const prisma = new PrismaClient()

async function main() {
    console.log('Start seeding ...')

    console.log('Clearing existing products...')
    await prisma.product.deleteMany({})

    console.log('Seeding products from MOCK_PRODUCTS...')
    for (const product of MOCK_PRODUCTS) {
        await prisma.product.create({
            data: {
                id: product.id,
                name: product.name,
                bank: product.bank,
                type: product.type,
                rate_apr: parseFloat(product.rate_apr),
                min_income: product.min_income,
                min_credit_score: product.min_credit_score,
                tenure_min_months: product.tenure_min_months,
                tenure_max_months: product.tenure_max_months,
                processing_fee_pct: parseFloat(product.processing_fee_pct),
                prepayment_allowed: product.prepayment_allowed,
                disbursal_speed: product.disbursal_speed,
                docs_level: product.docs_level,
                summary: product.summary || null,
                faq: (product.faq || []) as Prisma.InputJsonValue,
                terms: {} as Prisma.InputJsonValue,
            },
        })
    }

    console.log(`Seeded ${MOCK_PRODUCTS.length} products.`)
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
