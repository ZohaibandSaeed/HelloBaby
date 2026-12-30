const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const env = require('./env');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Hello Baby Core API',
      version: '1.0.0',
      description:
        'Core backend APIs for Hello Baby (Pregnancy Guidance Platform) — Auth, Doctors, Patients, Sessions & Plans.',
    },
    servers: [
      {
        url: '/',
        description: 'Current Server',
      },
      {
        url: `http://localhost:${env.port}`,
        description: 'Local Development Server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT accessToken',
        },
      },
    },
  },
  apis: [path.join(__dirname, '../routes/*.js').split(path.sep).join('/')],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
