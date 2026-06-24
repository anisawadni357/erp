/**
 * Enrichissements OpenAPI pour les APIs ticket de caisse (module-document).
 */
module.exports = {
    tags: [
        {
            name: 'TicketCaisse',
            description: 'Tickets de caisse POS (module-document — port 3006, gateway /api/ticket-caisse)'
        }
    ],
    components: {
        schemas: {
            TicketCaisseDocumentCommercialItem: {
                type: 'object',
                required: ['commercial_id'],
                properties: {
                    commercial_id: { type: 'integer', example: 1 },
                    user_name_commercial: { type: 'string', example: 'Jean Dupont' }
                }
            },
            TicketCaisseLigneItem: {
                type: 'object',
                required: ['libelle'],
                properties: {
                    libelle: { type: 'string', example: 't-shirt' },
                    prix: { type: 'number', example: 120 },
                    qnt: { type: 'number', example: 1 },
                    remise: { type: 'number', example: 10 },
                    code_barre: { type: 'string', example: '0001' },
                    couleur: { type: 'string', example: 'rouge' },
                    taille: { type: 'string', example: 'xxl' },
                    product_id: { type: 'integer', example: 1 }
                }
            },
            TicketCaisseModePaiementItem: {
                type: 'object',
                required: ['type_mode_paiment_id', 'montant'],
                properties: {
                    type_mode_paiment_id: { type: 'integer', example: 1 },
                    montant: { type: 'number', example: 120 }
                }
            },
            TicketCaisseBody: {
                type: 'object',
                required: ['entrepot_id', 'caisse_id', 'station_id', 'user_id'],
                properties: {
                    date: { type: 'string', format: 'date-time', example: '2026-02-03T10:00:00.000Z' },
                    entrepot_id: { type: 'integer', example: 1 },
                    caisse_id: { type: 'integer', example: 1 },
                    station_id: { type: 'integer', example: 1 },
                    user_id: { type: 'integer', example: 1 },
                    client_id: { type: 'integer', nullable: true, example: 5 },
                    client_email: { type: 'string', nullable: true, example: 'client@example.com' },
                    client_phone: { type: 'string', nullable: true, example: '+21612345678' },
                    type: { type: 'string', example: 'ticket_vente' },
                    origine: { type: 'string', example: 'store' },
                    reglement: { type: 'string', example: 'en_attente' },
                    statut: { type: 'string', example: 'en_cours' },
                    subtotal: { type: 'number', example: 120 },
                    tva: { type: 'number', example: 0 },
                    taxe: { type: 'number', example: 0 },
                    total: { type: 'number', example: 120 },
                    remise: { type: 'number', example: 0 },
                    document_commercial: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/TicketCaisseDocumentCommercialItem' }
                    },
                    lignes: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/TicketCaisseLigneItem' }
                    },
                    modes_paiement: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/TicketCaisseModePaiementItem' }
                    }
                }
            },
            TicketCaisseData: {
                allOf: [
                    { $ref: '#/components/schemas/TicketCaisseBody' },
                    {
                        type: 'object',
                        properties: {
                            id: { type: 'integer', example: 1 }
                        }
                    }
                ]
            },
            TicketCaisseSuccessResponse: {
                type: 'object',
                properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    data: { $ref: '#/components/schemas/TicketCaisseData' }
                }
            },
            TicketCaisseListResponse: {
                type: 'object',
                properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string' },
                    data: {
                        type: 'object',
                        properties: {
                            tickets: {
                                type: 'array',
                                items: { $ref: '#/components/schemas/TicketCaisseData' }
                            },
                            count: { type: 'integer' },
                            limit: { type: 'integer' },
                            offset: { type: 'integer' }
                        }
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
        '/api/ticket-caisse': {
            post: {
                tags: ['TicketCaisse'],
                summary: 'Créer un ticket de caisse',
                description:
                    'Crée un ticket avec commerciaux (`document_commercial`), lignes (`lignes`) et modes de paiement (`modes_paiement`).',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/TicketCaisseBody' }
                        }
                    }
                },
                responses: {
                    201: {
                        description: 'Ticket créé',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/TicketCaisseSuccessResponse' }
                            }
                        }
                    },
                    400: { description: 'Champs obligatoires manquants' },
                    500: { description: 'Erreur serveur' }
                }
            },
            get: {
                tags: ['TicketCaisse'],
                summary: 'Lister les tickets de caisse',
                parameters: [
                    { name: 'station_id', in: 'query', schema: { type: 'integer' } },
                    { name: 'user_id', in: 'query', schema: { type: 'integer' } },
                    { name: 'caisse_id', in: 'query', schema: { type: 'integer' } },
                    { name: 'entrepot_id', in: 'query', schema: { type: 'integer' } },
                    { name: 'client_id', in: 'query', schema: { type: 'integer' } },
                    { name: 'statut', in: 'query', schema: { type: 'string' } },
                    { name: 'type', in: 'query', schema: { type: 'string' } },
                    { name: 'limit', in: 'query', schema: { type: 'integer', default: 50, maximum: 200 } },
                    { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } }
                ],
                responses: {
                    200: {
                        description: 'Liste paginée',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/TicketCaisseListResponse' }
                            }
                        }
                    },
                    500: { description: 'Erreur serveur' }
                }
            }
        },
        '/api/ticket-caisse/{id}': {
            get: {
                tags: ['TicketCaisse'],
                summary: 'Récupérer un ticket par ID',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
                ],
                responses: {
                    200: {
                        description: 'Ticket trouvé',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/TicketCaisseSuccessResponse' }
                            }
                        }
                    },
                    404: { description: 'Ticket non trouvé' }
                }
            },
            put: {
                tags: ['TicketCaisse'],
                summary: 'Mettre à jour un ticket de caisse',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/TicketCaisseBody' }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Ticket mis à jour',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/TicketCaisseSuccessResponse' }
                            }
                        }
                    },
                    404: { description: 'Ticket non trouvé' }
                }
            },
            delete: {
                tags: ['TicketCaisse'],
                summary: 'Supprimer un ticket de caisse',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
                ],
                responses: {
                    200: { description: 'Ticket supprimé' },
                    404: { description: 'Ticket non trouvé' }
                }
            }
        }
    }
};
