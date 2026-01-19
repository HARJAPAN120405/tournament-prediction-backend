import { MatchResult } from '@prisma/client'

export class ScoringEngine {
  /**
   * Calculate points for a prediction based on match result
   * Rules:
   * - Correct Prediction: +4 points
   * - Wrong Prediction: 0 points
   * - Tie / No Result: +2 points
   */
  static calculatePoints(prediction: MatchResult, actualResult: MatchResult | null): number {
    if (!actualResult) {
      return 0 // Match result not declared yet
    }

    // If prediction matches actual result, award 4 points
    if (prediction === actualResult) {
      return 4
    }

    // If actual result is TIE or NO_RESULT, award 2 points regardless of prediction
    if (actualResult === MatchResult.TIE || actualResult === MatchResult.NO_RESULT) {
      return 2
    }

    // Wrong prediction gets 0 points
    return 0
  }

  /**
   * Calculate total points for a user in a contest
   */
  static calculateTotalPoints(
    predictions: Array<{ choice: MatchResult; points: number | null }>
  ): number {
    return predictions.reduce((total, pred) => {
      return total + (pred.points ?? 0)
    }, 0)
  }
}
