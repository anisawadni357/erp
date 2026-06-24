const swaggerUi = require('swagger-ui-express');
const openApiSpec = require('../docs/openapi');

function setupSwagger(app) {
    const jsonPath = '/api-docs.json';
    const uiPath = '/api-docs';

    app.get(jsonPath, (req, res) => {
        res.json(openApiSpec);
    });

    app.use(
        uiPath,
        swaggerUi.serve,
        swaggerUi.setup(openApiSpec, {
            customSiteTitle: 'ERP Gateway — API',
            swaggerOptions: {
                persistAuthorization: true,
                displayRequestDuration: true
            }
        })
    );

    return { uiPath, jsonPath };
}

module.exports = { setupSwagger, openApiSpec };
