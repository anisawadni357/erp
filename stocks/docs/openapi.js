/**
 * Spécification OpenAPI 3 — module stocks (erp_stocks)
 */
module.exports = {
    openapi: '3.0.3',
    info: {
        title: 'ERP Stocks API',
        version: '1.0.0',
        description:
            'Microservice stock : établissements, entrepôts, quantités, mouvements. ' +
            'Documentation interactive : `/api-docs`'
    },
    servers: [
        {
            url: 'http://localhost:3008',
            description: 'Service stocks (direct)'
        },
        {
            url: 'http://localhost:4000',
            description: 'Gateway ERP (si proxies configurés)'
        }
    ],
    tags: [
        { name: 'Établissements', description: 'Regroupement d\'entrepôts' },
        { name: 'Entrepôts', description: 'Entrepôts liés à un établissement' },
        { name: 'Stock', description: 'Quantités par entrepôt / produit' },
        { name: 'Mouvements', description: 'Historique mouvement_stock' },
        { name: 'Notifications', description: 'Notifications utilisateur stock' }
    ],
    components: {
        parameters: {
            UserIdQuery: {
                name: 'user_id',
                in: 'query',
                required: true,
                schema: { type: 'integer', minimum: 1 },
                description: 'ID utilisateur'
            },
            StationIdQuery: {
                name: 'station_id',
                in: 'query',
                required: true,
                schema: { type: 'integer', minimum: 1 },
                description: 'ID station'
            }
        },
        schemas: {
            SuccessResponse: {
                type: 'object',
                properties: {
                    success: { type: 'boolean', example: true }
                }
            },
            Etablissement: {
                type: 'object',
                properties: {
                    id: { type: 'integer' },
                    libelle: { type: 'string' },
                    station_id: { type: 'integer' },
                    user_id: { type: 'integer' }
                }
            },
            EtablissementInput: {
                type: 'object',
                required: ['libelle', 'station_id', 'user_id'],
                properties: {
                    libelle: { type: 'string', example: 'Siège Tunis' },
                    station_id: { type: 'integer', example: 8 },
                    user_id: { type: 'integer', example: 4 }
                }
            },
            Entrepot: {
                type: 'object',
                properties: {
                    id: { type: 'integer' },
                    code: { type: 'string', nullable: true },
                    nom: { type: 'string' },
                    adresse: { type: 'string', nullable: true },
                    ville: { type: 'string', nullable: true },
                    code_postal: { type: 'string', nullable: true },
                    pays: { type: 'string', nullable: true },
                    matricule_fiscal: { type: 'string', nullable: true },
                    station_id: { type: 'integer' },
                    user_id: { type: 'integer' },
                    etablissement_id: {
                        type: 'integer',
                        nullable: true,
                        description: 'FK etablissements.id'
                    },
                    etablissement: { $ref: '#/components/schemas/Etablissement' }
                }
            },
            EntrepotInput: {
                type: 'object',
                required: ['nom', 'station_id', 'user_id'],
                properties: {
                    nom: { type: 'string' },
                    code: { type: 'string' },
                    adresse: { type: 'string' },
                    ville: { type: 'string' },
                    code_postal: { type: 'string' },
                    pays: { type: 'string' },
                    matricule_fiscal: { type: 'string' },
                    station_id: { type: 'integer' },
                    user_id: { type: 'integer' },
                    etablissement_id: {
                        type: 'integer',
                        description: 'Id PK table etablissements (ou etablissement.id / id_etablissement)'
                    },
                    etablissement: {
                        type: 'object',
                        properties: { id: { type: 'integer' } }
                    }
                }
            },
            ErrorResponse: {
                type: 'object',
                properties: {
                    success: { type: 'boolean', example: false },
                    message: { type: 'string' }
                }
            }
        }
    },
    paths: {
        '/api/etablissements': {
            get: {
                tags: ['Établissements'],
                summary: 'Liste des établissements',
                parameters: [
                    { $ref: '#/components/parameters/UserIdQuery' },
                    { $ref: '#/components/parameters/StationIdQuery' },
                    {
                        name: 'include_entrepots',
                        in: 'query',
                        schema: { type: 'boolean' },
                        description: 'Inclure les entrepôts liés'
                    }
                ],
                responses: {
                    200: { description: 'Liste OK' },
                    400: { description: 'Paramètres manquants ou invalides' }
                }
            },
            post: {
                tags: ['Établissements'],
                summary: 'Créer un établissement',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/EtablissementInput' }
                        }
                    }
                },
                responses: {
                    201: { description: 'Créé' },
                    400: { description: 'Validation échouée' }
                }
            }
        },
        '/api/etablissements/{id}': {
            get: {
                tags: ['Établissements'],
                summary: 'Détail établissement (+ entrepôts)',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                    { $ref: '#/components/parameters/UserIdQuery' },
                    { $ref: '#/components/parameters/StationIdQuery' }
                ],
                responses: {
                    200: { description: 'OK' },
                    404: { description: 'Introuvable' }
                }
            },
            put: {
                tags: ['Établissements'],
                summary: 'Modifier le libellé',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                    { $ref: '#/components/parameters/UserIdQuery' },
                    { $ref: '#/components/parameters/StationIdQuery' }
                ],
                requestBody: {
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['libelle'],
                                properties: { libelle: { type: 'string' } }
                            }
                        }
                    }
                },
                responses: { 200: { description: 'Mis à jour' } }
            },
            delete: {
                tags: ['Établissements'],
                summary: 'Supprimer (entrepôts dissociés)',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                    { $ref: '#/components/parameters/UserIdQuery' },
                    { $ref: '#/components/parameters/StationIdQuery' }
                ],
                responses: { 200: { description: 'Supprimé' } }
            }
        },
        '/api/etablissements/{id}/entrepots': {
            get: {
                tags: ['Établissements'],
                summary: 'Entrepôts d\'un établissement',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                    { $ref: '#/components/parameters/UserIdQuery' },
                    { $ref: '#/components/parameters/StationIdQuery' }
                ],
                responses: { 200: { description: 'OK' } }
            }
        },
        '/api/entrepots': {
            get: {
                tags: ['Entrepôts'],
                summary: 'Liste des entrepôts',
                parameters: [
                    { name: 'user_id', in: 'query', schema: { type: 'integer' } },
                    { name: 'station_id', in: 'query', schema: { type: 'integer' } },
                    {
                        name: 'etablissement_id',
                        in: 'query',
                        schema: { type: 'integer' },
                        description: 'Filtrer par etablissements.id'
                    }
                ],
                responses: { 200: { description: 'OK' } }
            },
            post: {
                tags: ['Entrepôts'],
                summary: 'Créer un entrepôt',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/EntrepotInput' }
                        }
                    }
                },
                responses: { 201: { description: 'Créé' } }
            }
        },
        '/api/entrepots/{id}': {
            get: {
                tags: ['Entrepôts'],
                summary: 'Détail entrepôt',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                    { name: 'user_id', in: 'query', schema: { type: 'integer' } },
                    { name: 'station_id', in: 'query', schema: { type: 'integer' } }
                ],
                responses: { 200: { description: 'OK' } }
            },
            put: {
                tags: ['Entrepôts'],
                summary: 'Mettre à jour un entrepôt',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                    { $ref: '#/components/parameters/UserIdQuery' },
                    { $ref: '#/components/parameters/StationIdQuery' }
                ],
                requestBody: {
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/EntrepotInput' }
                        }
                    }
                },
                responses: { 200: { description: 'Mis à jour' } }
            },
            delete: {
                tags: ['Entrepôts'],
                summary: 'Supprimer un entrepôt',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                    { $ref: '#/components/parameters/UserIdQuery' },
                    { $ref: '#/components/parameters/StationIdQuery' }
                ],
                responses: { 200: { description: 'Supprimé' } }
            }
        },
        '/api/stock': {
            get: {
                tags: ['Stock'],
                summary: 'Liste des stocks',
                responses: { 200: { description: 'OK' } }
            },
            post: {
                tags: ['Stock'],
                summary: 'Créer ou mettre à jour un stock',
                responses: { 200: { description: 'OK' }, 201: { description: 'Créé' } }
            }
        },
        '/api/stock/mouvements': {
            get: {
                tags: ['Mouvements'],
                summary: 'Tous les mouvements (paginé)',
                parameters: [
                    { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
                    { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
                    { name: 'product_id', in: 'query', schema: { type: 'integer' } },
                    { name: 'entrepot_id', in: 'query', schema: { type: 'integer' } },
                    { name: 'station_id', in: 'query', schema: { type: 'integer' } },
                    { name: 'user_id', in: 'query', schema: { type: 'integer' } }
                ],
                responses: { 200: { description: 'OK' } }
            }
        },
        '/api/mouvements-stock': {
            get: {
                tags: ['Mouvements'],
                summary: 'Liste paginée des mouvements',
                parameters: [
                    { name: 'page', in: 'query', schema: { type: 'integer' } },
                    { name: 'limit', in: 'query', schema: { type: 'integer' } }
                ],
                responses: { 200: { description: 'OK' } }
            },
            post: {
                tags: ['Mouvements'],
                summary: 'Créer un mouvement de stock',
                responses: { 201: { description: 'Créé' } }
            }
        },
        '/api/mouvements-stock/{id}': {
            get: {
                tags: ['Mouvements'],
                summary: 'Détail mouvement',
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: { 200: { description: 'OK' } }
            },
            delete: {
                tags: ['Mouvements'],
                summary: 'Supprimer un mouvement',
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: { 200: { description: 'Supprimé' } }
            }
        }
    }
};
