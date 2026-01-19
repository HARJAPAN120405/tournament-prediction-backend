import { Hono } from 'hono'
import { auth } from '../../middlewares/auth'
import { role } from '../../middlewares/role'

import tournaments from './tournament'
import contests from './contests'
import matches from './matches'
import sports from './sports'
import teams from './teams'

const admin = new Hono()

admin.use('*', auth, role('ADMIN'))

admin.route('/tournaments', tournaments)
admin.route('/contests', contests)
admin.route('/matches', matches)
admin.route('/sports', sports)
admin.route('/teams', teams)

export default admin
