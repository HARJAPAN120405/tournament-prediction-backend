/**
 * Force Regenerate Prisma Client
 * This script helps regenerate Prisma client when file locks occur on Windows
 */

import { $ } from 'bun'
import { existsSync } from 'fs'
import { unlinkSync } from 'fs'

const prismaClientPath = 'node_modules/.prisma/client/query_engine-windows.dll.node'
const prismaClientTmpPath = 'node_modules/.prisma/client/query_engine-windows.dll.node.tmp*'

console.log('🔧 Force regenerating Prisma client...')

try {
  // Try to delete the locked file if it exists
  if (existsSync(prismaClientPath)) {
    try {
      unlinkSync(prismaClientPath)
      console.log('✅ Removed old query engine file')
    } catch (error: any) {
      if (error.code === 'EBUSY' || error.code === 'EPERM') {
        console.log('⚠️  File is locked. Please:')
        console.log('   1. Stop the server (Ctrl+C)')
        console.log('   2. Close Prisma Studio if open')
        console.log('   3. Close any IDE/editor')
        console.log('   4. Try again')
        process.exit(1)
      }
    }
  }

  // Generate Prisma client
  console.log('📦 Generating Prisma client...')
  await $`bunx prisma generate`.quiet()
  
  console.log('✅ Prisma client generated successfully!')
} catch (error) {
  console.error('❌ Failed to generate Prisma client')
  console.error('💡 Try:')
  console.error('   1. Close all terminals and restart')
  console.error('   2. Stop the server completely')
  console.error('   3. Run: bun run db:generate')
  process.exit(1)
}
