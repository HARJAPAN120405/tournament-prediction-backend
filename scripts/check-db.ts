/**
 * Database Connection Check Script
 */

import 'dotenv/config'
import { prisma } from '../src/db/prisma'

async function checkDatabase() {
  try {
    console.log('🔌 Testing database connection...')
    await prisma.$connect()
    console.log('✅ Database connection successful!')
    
    // Test a simple query
    const userCount = await prisma.user.count()
    console.log(`📊 Current users in database: ${userCount}`)
    
    const sportCount = await prisma.sport.count()
    console.log(`📊 Current sports in database: ${sportCount}`)
    
  } catch (error: any) {
    console.error('❌ Database connection failed!')
    console.error('Error:', error.message)
    
    if (error.message.includes('Authentication failed')) {
      console.error('\n💡 Tip: Check your DATABASE_URL in .env file')
      console.error('   Format: postgresql://user:password@host:port/database')
    } else if (error.message.includes('ECONNREFUSED')) {
      console.error('\n💡 Tip: Make sure PostgreSQL is running')
    } else if (error.message.includes('does not exist')) {
      console.error('\n💡 Tip: Create the database first:')
      console.error('   CREATE DATABASE prediction;')
    }
    
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

checkDatabase()
