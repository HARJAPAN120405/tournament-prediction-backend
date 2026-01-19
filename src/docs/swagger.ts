import { swaggerUI } from '@hono/swagger-ui'
import type { Hono } from 'hono'

export function setupSwagger(app: Hono) {
  app.get(
    '/docs',
    swaggerUI({
      url: '/docs/openapi.json',
    })
  )

  app.get('/docs/openapi.json', (c) =>
    c.json({
      openapi: '3.0.0',
      info: {
        title: 'Tournament Prediction Game API',
        version: '1.0.0',
        description: 'Backend API for Tournament-based Prediction Game',
      },
      servers: [
        {
          url: 'http://localhost:3001',
          description: 'Development server',
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
      security: [{ bearerAuth: [] }],
      paths: {
        '/health': {
          get: {
            summary: 'Health check',
            tags: ['Health'],
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        status: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        '/admin/tournaments': {
          post: {
            summary: 'Create tournament',
            tags: ['Admin'],
            description: 'Note: entryFee belongs to contests, not tournaments. Tournaments only need name and sportId.',
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['name', 'sportId'],
                    properties: {
                      name: { type: 'string', example: 'NBA 2026' },
                      sportId: { type: 'string', format: 'uuid', example: 'cce5a1c7-f29a-465c-ab72-3dd2f09fb9be' },
                    },
                    additionalProperties: false,
                  },
                },
              },
            },
            responses: {
              '201': { description: 'Tournament created' },
              '400': { description: 'Validation error or sport not found' },
              '404': { description: 'Sport not found' },
            },
          },
          get: {
            summary: 'List tournaments',
            tags: ['Admin'],
            responses: {
              '200': { description: 'List of tournaments' },
            },
          },
        },
        '/admin/sports': {
          post: {
            summary: 'Create sport',
            tags: ['Admin'],
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['name'],
                    properties: {
                      name: { type: 'string' },
                    },
                  },
                },
              },
            },
            responses: {
              '201': { description: 'Sport created' },
            },
          },
          get: {
            summary: 'List sports',
            tags: ['Admin'],
            responses: {
              '200': { description: 'List of sports' },
            },
          },
        },
        '/admin/teams': {
          post: {
            summary: 'Create team',
            tags: ['Admin'],
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['name', 'sportId'],
                    properties: {
                      name: { type: 'string' },
                      sportId: { type: 'string', format: 'uuid' },
                    },
                  },
                },
              },
            },
            responses: {
              '201': { description: 'Team created' },
            },
          },
        },
        '/admin/contests': {
          post: {
            summary: 'Create contest',
            tags: ['Admin'],
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['tournamentId', 'entryFee', 'startTime', 'endTime'],
                    properties: {
                      tournamentId: { type: 'string', format: 'uuid' },
                      entryFee: { type: 'integer', minimum: 1 },
                      startTime: { type: 'string', format: 'date-time' },
                      endTime: { type: 'string', format: 'date-time' },
                    },
                  },
                },
              },
            },
            responses: {
              '201': { description: 'Contest created' },
            },
          },
        },
        '/admin/contests/{id}/close': {
          post: {
            summary: 'Close contest and distribute prizes',
            tags: ['Admin'],
            parameters: [
              {
                name: 'id',
                in: 'path',
                required: true,
                schema: { type: 'string', format: 'uuid' },
              },
            ],
            responses: {
              '200': { description: 'Contest closed and prizes distributed' },
              '404': { description: 'Contest not found' },
            },
          },
        },
        '/admin/matches': {
          post: {
            summary: 'Create match',
            tags: ['Admin'],
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['contestId', 'teamAId', 'teamBId', 'startTime', 'endTime'],
                    properties: {
                      contestId: { type: 'string', format: 'uuid' },
                      teamAId: { type: 'string', format: 'uuid' },
                      teamBId: { type: 'string', format: 'uuid' },
                      startTime: { type: 'string', format: 'date-time' },
                      endTime: { type: 'string', format: 'date-time' },
                    },
                  },
                },
              },
            },
            responses: {
              '201': { description: 'Match created' },
            },
          },
        },
        '/admin/matches/{id}/result': {
          post: {
            summary: 'Set match result',
            tags: ['Admin'],
            parameters: [
              {
                name: 'id',
                in: 'path',
                required: true,
                schema: { type: 'string', format: 'uuid' },
              },
            ],
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['result'],
                    properties: {
                      result: {
                        type: 'string',
                        enum: ['TEAM_A_WIN', 'TEAM_B_WIN', 'TIE', 'NO_RESULT'],
                      },
                    },
                  },
                },
              },
            },
            responses: {
              '200': { description: 'Match result set' },
              '400': { description: 'Result already set' },
            },
          },
        },
        '/contests': {
          get: {
            summary: 'List available contests',
            tags: ['User'],
            description: 'Get list of open contests that can be joined',
            responses: {
              '200': { 
                description: 'List of available contests',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        contests: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              id: { type: 'string', format: 'uuid' },
                              tournament: { type: 'object' },
                              entryFee: { type: 'integer' },
                              prizePool: { type: 'integer' },
                              startTime: { type: 'string', format: 'date-time' },
                              endTime: { type: 'string', format: 'date-time' },
                              status: { type: 'string' },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        '/contests/{id}/join': {
          post: {
            summary: 'Join contest',
            tags: ['User'],
            description: 'Join a contest. Use GET /contests first to see available contest IDs.',
            parameters: [
              {
                name: 'id',
                in: 'path',
                required: true,
                schema: { type: 'string', format: 'uuid' },
                description: 'Contest ID (get from GET /contests)',
              },
            ],
            responses: {
              '200': { description: 'Successfully joined contest' },
              '400': { description: 'Cannot join (insufficient balance, already joined, or contest locked)' },
              '404': { description: 'Contest not found' },
            },
          },
        },
        '/matches': {
          get: {
            summary: 'List matches available for prediction',
            tags: ['User'],
            description: 'Get list of matches that can be predicted. Optionally filter by contestId.',
            parameters: [
              {
                name: 'contestId',
                in: 'query',
                schema: { type: 'string', format: 'uuid' },
                description: 'Filter matches by contest ID',
              },
            ],
            responses: {
              '200': { description: 'List of matches' },
            },
          },
        },
        '/matches': {
          get: {
            summary: 'List matches available for prediction',
            tags: ['User'],
            description: 'Get list of matches that can be predicted. Optionally filter by contestId query parameter.',
            parameters: [
              {
                name: 'contestId',
                in: 'query',
                schema: { type: 'string', format: 'uuid' },
                description: 'Filter matches by contest ID',
              },
            ],
            responses: {
              '200': { 
                description: 'List of matches',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        matches: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              id: { type: 'string', format: 'uuid' },
                              contestId: { type: 'string', format: 'uuid' },
                              teamA: { type: 'object' },
                              teamB: { type: 'object' },
                              startTime: { type: 'string', format: 'date-time' },
                              endTime: { type: 'string', format: 'date-time' },
                              result: { type: 'string', nullable: true },
                              contestStatus: { type: 'string' },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        '/matches/{id}/predict': {
          post: {
            summary: 'Make prediction',
            tags: ['User'],
            description: 'Make a prediction for a match. Use GET /matches first to see available matches.',
            parameters: [
              {
                name: 'id',
                in: 'path',
                required: true,
                schema: { type: 'string', format: 'uuid' },
                description: 'Match ID (get from GET /matches)',
              },
            ],
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['matchId', 'contestId', 'choice'],
                    properties: {
                      matchId: { type: 'string', format: 'uuid' },
                      contestId: { type: 'string', format: 'uuid' },
                      choice: {
                        type: 'string',
                        enum: ['TEAM_A_WIN', 'TEAM_B_WIN', 'TIE', 'NO_RESULT'],
                      },
                    },
                  },
                },
              },
            },
            responses: {
              '201': { description: 'Prediction created' },
              '400': { description: 'Invalid prediction (duplicate, match started, etc.)' },
              '404': { description: 'Match not found' },
            },
          },
        },
        '/wallet': {
          get: {
            summary: 'Get wallet balance',
            tags: ['User'],
            responses: {
              '200': {
                description: 'Wallet information',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        wallet: {
                          type: 'object',
                          properties: {
                            id: { type: 'string' },
                            balance: { type: 'integer' },
                            userId: { type: 'string' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        '/wallet/buy': {
          post: {
            summary: 'Buy coins',
            tags: ['User'],
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['amount'],
                    properties: {
                      amount: { type: 'integer', minimum: 1 },
                    },
                  },
                },
              },
            },
            responses: {
              '200': { description: 'Coins purchased' },
            },
          },
        },
        '/contests/{id}/leaderboard': {
          get: {
            summary: 'Get contest leaderboard',
            tags: ['User'],
            parameters: [
              {
                name: 'id',
                in: 'path',
                required: true,
                schema: { type: 'string', format: 'uuid' },
              },
              {
                name: 'limit',
                in: 'query',
                schema: { type: 'integer', default: 100 },
              },
            ],
            responses: {
              '200': { description: 'Leaderboard data' },
            },
          },
        },
      },
    })
  )
}
