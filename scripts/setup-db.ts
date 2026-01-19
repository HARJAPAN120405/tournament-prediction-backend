/**
 * Database Setup Script
 * Run this to initialize the database and create test data
 */

import 'dotenv/config'
import { prisma } from '../src/db/prisma'
import { Role } from '@prisma/client'

async function setupDatabase() {
  try {
    console.log('🔌 Connecting to database...')
    
    // Test connection
    await prisma.$connect()
    console.log('✅ Database connected')

    // Check if we need to create admin user
    const adminExists = await prisma.user.findFirst({
      where: { role: Role.ADMIN },
    })

    if (!adminExists) {
      console.log('👤 Creating default admin user...')
      const admin = await prisma.user.create({
        data: {
          email: 'admin@example.com',
          role: Role.ADMIN,
        },
      })
      console.log(`✅ Admin user created: ${admin.email} (ID: ${admin.id})`)
    } else {
      console.log('ℹ️  Admin user already exists')
    }

    // Check if we need to create test user
    const testUserExists = await prisma.user.findFirst({
      where: { email: 'user@example.com' },
    })

    if (!testUserExists) {
      console.log('👤 Creating default test user...')
      const user = await prisma.user.create({
        data: {
          email: 'user@example.com',
          role: Role.USER,
        },
      })
      
      // Create wallet for test user
      await prisma.wallet.create({
        data: {
          userId: user.id,
          balance: 1000, // Starting balance
        },
      })
      console.log(`✅ Test user created: ${user.email} (ID: ${user.id}) with 1000 coins`)
    } else {
      console.log('ℹ️  Test user already exists')
    }

    console.log('\n✅ Database setup complete!')
    console.log('\n📝 Default credentials:')
    console.log('   Admin: admin@example.com')
    console.log('   User:  user@example.com (1000 coins)')
    
  } catch (error) {
    console.error('❌ Database setup failed:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

setupDatabase()
