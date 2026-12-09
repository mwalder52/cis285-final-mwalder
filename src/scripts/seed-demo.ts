import 'dotenv/config'
import { prisma } from '@/lib/prisma'

const groupId = 'final-demo'
const participantIds = ['final-demo-alex', 'final-demo-sam', 'final-demo-jamie']

async function seedDemo() {
  await prisma.$transaction(async (transaction) => {
    await transaction.group.deleteMany({ where: { id: groupId } })
    await transaction.group.create({
      data: {
        id: groupId,
        name: 'Spliit Demo: Tagged Expenses',
        currency: '$',
        currencyCode: 'USD',
        participants: {
          createMany: {
            data: [
              { id: participantIds[0], name: 'Alex' },
              { id: participantIds[1], name: 'Sam' },
              { id: participantIds[2], name: 'Jamie' },
            ],
          },
        },
      },
    })

    const expenses = [
      {
        id: 'final-demo-groceries',
        title: 'Groceries',
        amount: 8500,
        paidById: participantIds[0],
        tags: ['Food', 'Home'],
      },
      {
        id: 'final-demo-train',
        title: 'Train tickets',
        amount: 4200,
        paidById: participantIds[1],
        tags: ['Travel'],
      },
      {
        id: 'final-demo-laptop',
        title: 'Work supplies',
        amount: 12750,
        paidById: participantIds[2],
        tags: ['Work', 'Equipment'],
      },
    ]

    for (const [index, expense] of expenses.entries()) {
      await transaction.expense.create({
        data: {
          ...expense,
          groupId,
          expenseDate: new Date(Date.UTC(2026, 8, 1 + index)),
          paidFor: {
            createMany: {
              data: participantIds.map((participantId) => ({
                participantId,
                shares: 1,
              })),
            },
          },
        },
      })
    }
  })

  console.log(`Seeded demo group "${groupId}" with tagged expenses.`)
}

seedDemo()
  .catch((error: unknown) => {
    console.error('Failed to seed demo group:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
