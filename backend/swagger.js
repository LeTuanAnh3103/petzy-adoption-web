// backend/swagger.js
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Pet Adoption Platform API',
      version: '1.0.0',
      description: 'Complete REST API documentation for Pet Adoption Platform',
      contact: {
        name: 'Support Team',
        email: 'support@petzy.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Development Server'
      },
      {
        url: 'https://petzy-production.onrender.com/api',
        description: 'Production Server'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT Authorization header using the Bearer scheme'
        }
      },
      schemas: {
        Pet: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
            name: { type: 'string', example: 'Bella' },
            species: { type: 'string', enum: ['dog', 'cat'], example: 'dog' },
            breed: { type: 'string', example: 'Golden Retriever' },
            sex: { type: 'string', enum: ['male', 'female'], example: 'female' },
            age: { type: 'string', example: '2 years' },
            neuter: { type: 'boolean', example: true },
            description: { type: 'string', example: 'Very friendly and playful' },
            image: { type: 'string', example: 'https://cloudinary.com/image.jpg' },
            status: { type: 'string', enum: ['Pending', 'Approved', 'Available for adoption', 'Adopted', 'Rejected'], example: 'Available for adoption' },
            owner: { $ref: '#/components/schemas/User' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            email: { type: 'string', format: 'email' },
            name: { type: 'string' },
            role: { type: 'string', enum: ['user', 'admin'] },
            profileImage: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Message: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            conversationId: { type: 'string' },
            sender: { $ref: '#/components/schemas/User' },
            text: { type: 'string' },
            timestamp: { type: 'string', format: 'date-time' }
          }
        },
        Question: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            title: { type: 'string' },
            content: { type: 'string' },
            author: { $ref: '#/components/schemas/User' },
            upvotes: { type: 'integer' },
            answers: { type: 'array', items: { type: 'string' } },
            createdAt: { type: 'string', format: 'date-time' }
          }
        }
      }
    },
    paths: {
      '/auth/register': {
        post: {
          tags: ['Authentication'],
          summary: 'Register a new user',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string' },
                    name: { type: 'string' }
                  },
                  required: ['email', 'password', 'name']
                }
              }
            }
          },
          responses: {
            201: { description: 'User registered successfully' },
            400: { description: 'Invalid input' }
          }
        }
      },
      '/auth/login': {
        post: {
          tags: ['Authentication'],
          summary: 'Login user',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string' }
                  },
                  required: ['email', 'password']
                }
              }
            }
          },
          responses: {
            200: { description: 'Login successful, returns JWT token' },
            401: { description: 'Invalid credentials' }
          }
        }
      },
      '/auth/me': {
        get: {
          tags: ['Authentication'],
          summary: 'Get current user profile',
          security: [{ BearerAuth: [] }],
          responses: {
            200: { description: 'Current user info' },
            401: { description: 'Unauthorized' }
          }
        }
      },
      '/pets': {
        get: {
          tags: ['Pets'],
          summary: 'Get all available pets',
          parameters: [
            { name: 'species', in: 'query', schema: { type: 'string', enum: ['dog', 'cat'] } },
            { name: 'status', in: 'query', schema: { type: 'string' } },
            { name: 'page', in: 'query', schema: { type: 'integer' } }
          ],
          responses: {
            200: { description: 'List of pets' }
          }
        },
        post: {
          tags: ['Pets'],
          summary: 'Create a new pet post',
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    species: { type: 'string', enum: ['dog', 'cat'] },
                    breed: { type: 'string' },
                    description: { type: 'string' },
                    image: { type: 'string', format: 'binary' }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: 'Pet post created' },
            401: { description: 'Unauthorized' }
          }
        }
      },
      '/pets/{id}': {
        get: {
          tags: ['Pets'],
          summary: 'Get pet details',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Pet details' },
            404: { description: 'Pet not found' }
          }
        },
        put: {
          tags: ['Pets'],
          summary: 'Update pet post',
          security: [{ BearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Pet updated' },
            403: { description: 'Not authorized' }
          }
        },
        delete: {
          tags: ['Pets'],
          summary: 'Delete pet post',
          security: [{ BearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Pet deleted' },
            403: { description: 'Not authorized' }
          }
        }
      },
      '/pets/myposts': {
        get: {
          tags: ['Pets'],
          summary: 'Get my pet posts',
          security: [{ BearerAuth: [] }],
          responses: {
            200: { description: 'User\'s pet posts' }
          }
        }
      },
      '/chat/conversations': {
        get: {
          tags: ['Chat'],
          summary: 'Get all conversations',
          security: [{ BearerAuth: [] }],
          responses: {
            200: { description: 'List of conversations' }
          }
        },
        post: {
          tags: ['Chat'],
          summary: 'Start a new conversation',
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    userId: { type: 'string' }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: 'Conversation created' }
          }
        }
      },
      '/chat/messages/{conversationId}': {
        get: {
          tags: ['Chat'],
          summary: 'Get messages from a conversation',
          security: [{ BearerAuth: [] }],
          parameters: [{ name: 'conversationId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'List of messages' }
          }
        },
        post: {
          tags: ['Chat'],
          summary: 'Send a message',
          security: [{ BearerAuth: [] }],
          parameters: [{ name: 'conversationId', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    text: { type: 'string' }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: 'Message sent' }
          }
        }
      },
      '/qa/questions': {
        get: {
          tags: ['Q&A'],
          summary: 'Get all questions',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer' } },
            { name: 'category', in: 'query', schema: { type: 'string' } }
          ],
          responses: {
            200: { description: 'List of questions' }
          }
        },
        post: {
          tags: ['Q&A'],
          summary: 'Post a new question',
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    content: { type: 'string' }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: 'Question posted' }
          }
        }
      },
      '/qa/questions/{id}/answers': {
        post: {
          tags: ['Q&A'],
          summary: 'Post an answer to a question',
          security: [{ BearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    content: { type: 'string' }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: 'Answer posted' }
          }
        }
      },
      '/feedback': {
        post: {
          tags: ['Feedback'],
          summary: 'Submit feedback',
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    rating: { type: 'integer', minimum: 1, maximum: 5 },
                    message: { type: 'string' }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: 'Feedback submitted' }
          }
        }
      },
      '/careGuides': {
        get: {
          tags: ['Care Guides'],
          summary: 'Get all care guides',
          responses: {
            200: { description: 'List of care guides' }
          }
        }
      },
      '/admin/pets/approval': {
        get: {
          tags: ['Admin'],
          summary: 'Get pending pet approvals',
          security: [{ BearerAuth: [] }],
          responses: {
            200: { description: 'List of pending pets' }
          }
        }
      },
      '/admin/pets/{id}/approve': {
        put: {
          tags: ['Admin'],
          summary: 'Approve a pet post',
          security: [{ BearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Pet approved' }
          }
        }
      }
    }
  },
  apis: [
    './routes/auth.js',
    './routes/pets.js',
    './routes/chat.js',
    './routes/qa.js',
    './routes/admin.js',
    './routes/feedback.js',
    './routes/careGuides.js'
  ]
};

const specs = swaggerJsdoc(options);

module.exports = { specs, swaggerUi };
