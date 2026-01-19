import { prisma } from '../db/prisma'
import { TransactionType } from '@prisma/client'

export class WalletService {
  /**
   * Get or create wallet for user
   */
  static async getOrCreateWallet(userId: string) {
    let wallet = await prisma.wallet.findUnique({
      where: { userId },
    })

    if (!wallet) {
      wallet = await prisma.wallet.create({
        data: {
          userId,
          balance: 0,
        },
      })
    }

    return wallet
  }

  /**
   * Check if user has sufficient balance
   */
  static async hasSufficientBalance(userId: string, amount: number): Promise<boolean> {
    const wallet = await this.getOrCreateWallet(userId)
    return wallet.balance >= amount
  }

  /**
   * Debit amount from wallet (with transaction record)
   */
  static async debit(
    userId: string,
    amount: number,
    description: string,
    contestId?: string
  ) {
    const wallet = await this.getOrCreateWallet(userId)

    if (wallet.balance < amount) {
      throw new Error('Insufficient balance')
    }

    const updatedWallet = await prisma.wallet.update({
      where: { id: wallet.id },
      data: {
        balance: {
          decrement: amount,
        },
      },
    })

    await prisma.transaction.create({
      data: {
        userId,
        walletId: wallet.id,
        contestId,
        amount,
        type: TransactionType.DEBIT,
        description,
      },
    })

    return updatedWallet
  }

  /**
   * Credit amount to wallet (with transaction record)
   */
  static async credit(
    userId: string,
    amount: number,
    description: string,
    contestId?: string
  ) {
    const wallet = await this.getOrCreateWallet(userId)

    const updatedWallet = await prisma.wallet.update({
      where: { id: wallet.id },
      data: {
        balance: {
          increment: amount,
        },
      },
    })

    await prisma.transaction.create({
      data: {
        userId,
        walletId: wallet.id,
        contestId,
        amount,
        type: TransactionType.CREDIT,
        description,
      },
    })

    return updatedWallet
  }

  /**
   * Add entry fee to contest prize pool
   */
  static async addToPrizePool(contestId: string, amount: number) {
    return await prisma.contest.update({
      where: { id: contestId },
      data: {
        prizePool: {
          increment: amount,
        },
      },
    })
  }
}
