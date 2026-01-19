import { Hono } from 'hono'
import { auth } from '../../middlewares/auth'

import wallet from './wallet'
import contest from './contest'
import prediction from './prediction'
import leaderboard from './leaderboard'

const user = new Hono()

user.use('*', auth)

user.route('/wallet', wallet)
user.route('/contests', contest)
user.route('/matches', prediction)
user.route('/contests', leaderboard) // Handles /contests/:id/leaderboard

export default user

