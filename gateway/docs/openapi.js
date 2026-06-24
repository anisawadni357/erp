/** Auto-généré — ne pas éditer à la main. Source: gateway/openapi/generateOpenApi.js */
module.exports = {
  "openapi": "3.0.3",
  "info": {
    "title": "ERP Backend — API complète",
    "version": "1.0.0",
    "description": "Documentation agrégée de **tous les modules** ERP (303 opérations). Point d'entrée recommandé : **gateway** `http://192.168.100.9:4000`. Régénérer : `npm run generate:openapi` dans le dossier gateway."
  },
  "servers": [
    {
      "url": "http://192.168.100.9:4000",
      "description": "Gateway ERP (recommandé)"
    },
    {
      "url": "http://192.168.100.9:3000",
      "description": "Users (direct)"
    },
    {
      "url": "http://192.168.100.9:3002",
      "description": "Parametre (direct)"
    },
    {
      "url": "http://192.168.100.9:3003",
      "description": "Clients (direct)"
    },
    {
      "url": "http://192.168.100.9:3004",
      "description": "Products (direct)"
    },
    {
      "url": "http://192.168.100.9:3005",
      "description": "Fournisseurs (direct)"
    },
    {
      "url": "http://192.168.100.9:3006",
      "description": "Documents (direct)"
    },
    {
      "url": "http://192.168.100.9:3007",
      "description": "Paiements (direct)"
    },
    {
      "url": "http://192.168.100.9:3008",
      "description": "Stocks (direct)"
    },
    {
      "url": "http://192.168.100.9:3009",
      "description": "Trésorerie (direct)"
    },
    {
      "url": "http://192.168.100.9:3010",
      "description": "Parametrage (direct)"
    }
  ],
  "tags": [
    {
      "name": "Gateway",
      "description": "Gateway ERP (port 4000)"
    },
    {
      "name": "Users",
      "description": "Auth & utilisateurs (client — port 3000)"
    },
    {
      "name": "Parametre",
      "description": "Paramètres station (port 3002)"
    },
    {
      "name": "Clients",
      "description": "Clients métier (port 3003)"
    },
    {
      "name": "Products",
      "description": "Produits (port 3004)"
    },
    {
      "name": "Fournisseurs",
      "description": "Fournisseurs (port 3005)"
    },
    {
      "name": "Documents",
      "description": "Documents commerciaux (port 3006)"
    },
    {
      "name": "Paiements",
      "description": "Paiements (port 3007)"
    },
    {
      "name": "Stocks",
      "description": "Stocks, entrepôts, mouvements (port 3008)"
    },
    {
      "name": "Tresorerie",
      "description": "Trésorerie (port 3009)"
    },
    {
      "name": "Parametrage",
      "description": "Paramétrage avancé (port 3010)"
    },
    {
      "name": "Uploads",
      "description": "Fichiers Laravel (port 8000)"
    },
    {
      "name": "TicketCaisse",
      "description": "Tickets de caisse POS (module-document — port 3006, gateway /api/ticket-caisse)"
    }
  ],
  "paths": {
    "/": {
      "get": {
        "tags": [
          "Gateway"
        ],
        "summary": "Statut gateway et liste des proxies",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/test": {
      "get": {
        "tags": [
          "Gateway"
        ],
        "summary": "Test gateway",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/uploadfile": {
      "post": {
        "tags": [
          "Uploads"
        ],
        "summary": "Upload fichier (Laravel uploadsFiles — port 8000)",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        },
        "description": "Service Laravel séparé. Non proxifié par défaut sur le gateway."
      }
    },
    "/api/users/login": {
      "post": {
        "tags": [
          "Users"
        ],
        "summary": "POST /api/users/login",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/users": {
      "post": {
        "tags": [
          "Users"
        ],
        "summary": "POST /api/users",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Users"
        ],
        "summary": "GET /api/users",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/users/email": {
      "post": {
        "tags": [
          "Users"
        ],
        "summary": "POST /api/users/email",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/users/veriftoken": {
      "post": {
        "tags": [
          "Users"
        ],
        "summary": "POST /api/users/veriftoken",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/users/create_station": {
      "post": {
        "tags": [
          "Users"
        ],
        "summary": "POST /api/users/create_station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/users/stations/verify": {
      "get": {
        "tags": [
          "Users"
        ],
        "summary": "GET /api/users/stations/verify",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/users/stations/client/{client_id}": {
      "get": {
        "tags": [
          "Users"
        ],
        "summary": "GET /api/users/stations/client/:client_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/users/stations/{id}": {
      "get": {
        "tags": [
          "Users"
        ],
        "summary": "GET /api/users/stations/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/station/id/{id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/station/id/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/station/{station_id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/station/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametre"
        ],
        "summary": "PUT /api/settings/station/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/station": {
      "post": {
        "tags": [
          "Parametre"
        ],
        "summary": "POST /api/settings/station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/prix/{id_station}/{id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/prix/:id_station/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametre"
        ],
        "summary": "PUT /api/settings/prix/:id_station/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/prix/{id_station}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/prix/:id_station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Parametre"
        ],
        "summary": "POST /api/settings/prix/:id_station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/banque/id/{id_station}/{id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/banque/id/:id_station/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/banque/{id_station}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/banque/:id_station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Parametre"
        ],
        "summary": "POST /api/settings/banque/:id_station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/banque/{id_station}/{id}": {
      "put": {
        "tags": [
          "Parametre"
        ],
        "summary": "PUT /api/settings/banque/:id_station/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/banque/all/banque/get": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/banque/all/banque/get",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/projects/id/{id_station}/{id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/projects/id/:id_station/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/projects/{id_station}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/projects/:id_station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Parametre"
        ],
        "summary": "POST /api/settings/projects/:id_station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/projects/{id_station}/{id}": {
      "put": {
        "tags": [
          "Parametre"
        ],
        "summary": "PUT /api/settings/projects/:id_station/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/tva/id/{id_station}/{id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/tva/id/:id_station/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/tva/{id_station}/by-valeur": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/tva/:id_station/by-valeur",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/tva/{id_station}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/tva/:id_station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Parametre"
        ],
        "summary": "POST /api/settings/tva/:id_station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/tva/{id_station}/{id}": {
      "put": {
        "tags": [
          "Parametre"
        ],
        "summary": "PUT /api/settings/tva/:id_station/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/taxe/id/{id_station}/{id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/taxe/id/:id_station/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/taxe/{id_station}/by-valeur": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/taxe/:id_station/by-valeur",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/taxe/{id_station}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/taxe/:id_station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Parametre"
        ],
        "summary": "POST /api/settings/taxe/:id_station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/taxe/{id_station}/{id}": {
      "put": {
        "tags": [
          "Parametre"
        ],
        "summary": "PUT /api/settings/taxe/:id_station/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/unite/id/{id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/unite/id/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/unite/{user_id}/{station_id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/unite/:user_id/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/unite/{station_id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/unite/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/unite": {
      "post": {
        "tags": [
          "Parametre"
        ],
        "summary": "POST /api/settings/unite",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/unite/{id}": {
      "put": {
        "tags": [
          "Parametre"
        ],
        "summary": "PUT /api/settings/unite/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/marque/id/{id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/marque/id/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/marque/{user_id}/{station_id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/marque/:user_id/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/marque/{station_id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/marque/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/marque": {
      "post": {
        "tags": [
          "Parametre"
        ],
        "summary": "POST /api/settings/marque",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/marque/{id}": {
      "put": {
        "tags": [
          "Parametre"
        ],
        "summary": "PUT /api/settings/marque/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/global/banques": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/global/banques",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/categorie/id/{id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/categorie/id/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/categorie/{user_id}/{station_id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/categorie/:user_id/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/categorie/{station_id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/categorie/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/categorie": {
      "post": {
        "tags": [
          "Parametre"
        ],
        "summary": "POST /api/settings/categorie",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/categorie/{id}": {
      "put": {
        "tags": [
          "Parametre"
        ],
        "summary": "PUT /api/settings/categorie/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/parametre-document/{station_id}/vente-achat/{type_document_id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/parametre-document/:station_id/vente-achat/:type_document_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/settings/parametre-document/{station_id}": {
      "get": {
        "tags": [
          "Parametre"
        ],
        "summary": "GET /api/settings/parametre-document/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Parametre"
        ],
        "summary": "POST /api/settings/parametre-document/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametre"
        ],
        "summary": "PUT /api/settings/parametre-document/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/clients": {
      "post": {
        "tags": [
          "Clients"
        ],
        "summary": "POST /api/clients",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Clients"
        ],
        "summary": "GET /api/clients",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/clients/solde-avance-client": {
      "post": {
        "tags": [
          "Clients"
        ],
        "summary": "POST /api/clients/solde-avance-client",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/clients/avances/client/{client_id}/station/{station_id}": {
      "get": {
        "tags": [
          "Clients"
        ],
        "summary": "GET /api/clients/avances/client/:client_id/station/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/clients/station/{station_id}": {
      "get": {
        "tags": [
          "Clients"
        ],
        "summary": "GET /api/clients/station/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/clients/station/{station_id}/archive": {
      "get": {
        "tags": [
          "Clients"
        ],
        "summary": "GET /api/clients/station/:station_id/archive",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/clients/station": {
      "get": {
        "tags": [
          "Clients"
        ],
        "summary": "GET /api/clients/station",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/clients/{id}": {
      "get": {
        "tags": [
          "Clients"
        ],
        "summary": "GET /api/clients/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Clients"
        ],
        "summary": "PUT /api/clients/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/clients/{id}/archive": {
      "patch": {
        "tags": [
          "Clients"
        ],
        "summary": "PATCH /api/clients/:id/archive",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/clients/{id}/send-email": {
      "post": {
        "tags": [
          "Clients"
        ],
        "summary": "POST /api/clients/:id/send-email",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/clients/{id}/solde-client": {
      "put": {
        "tags": [
          "Clients"
        ],
        "summary": "PUT /api/clients/:id/solde-client",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products/attributes": {
      "get": {
        "tags": [
          "Products"
        ],
        "summary": "GET /api/products/attributes",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products/gestion-entrepots": {
      "post": {
        "tags": [
          "Products"
        ],
        "summary": "POST /api/products/gestion-entrepots",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products/gestion-entrepots/station/{station_id}": {
      "get": {
        "tags": [
          "Products"
        ],
        "summary": "GET /api/products/gestion-entrepots/station/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products/gestion-entrepots/{id}": {
      "get": {
        "tags": [
          "Products"
        ],
        "summary": "GET /api/products/gestion-entrepots/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Products"
        ],
        "summary": "PUT /api/products/gestion-entrepots/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products/liste/bulk": {
      "post": {
        "tags": [
          "Products"
        ],
        "summary": "POST /api/products/liste/bulk",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products/liste": {
      "post": {
        "tags": [
          "Products"
        ],
        "summary": "POST /api/products/liste",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products": {
      "post": {
        "tags": [
          "Products"
        ],
        "summary": "POST /api/products",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products/bulk": {
      "post": {
        "tags": [
          "Products"
        ],
        "summary": "POST /api/products/bulk",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products/station/{station_id}": {
      "get": {
        "tags": [
          "Products"
        ],
        "summary": "GET /api/products/station/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products/entrepot/{entrepot_id}/station/{station_id}": {
      "get": {
        "tags": [
          "Products"
        ],
        "summary": "GET /api/products/entrepot/:entrepot_id/station/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products/by-code-barre": {
      "get": {
        "tags": [
          "Products"
        ],
        "summary": "GET /api/products/by-code-barre",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products/{id}": {
      "get": {
        "tags": [
          "Products"
        ],
        "summary": "GET /api/products/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Products"
        ],
        "summary": "PUT /api/products/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "patch": {
        "tags": [
          "Products"
        ],
        "summary": "PATCH /api/products/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/products/{id}/archive": {
      "patch": {
        "tags": [
          "Products"
        ],
        "summary": "PATCH /api/products/:id/archive",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/fornisseurs": {
      "post": {
        "tags": [
          "Fournisseurs"
        ],
        "summary": "POST /api/fornisseurs",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Fournisseurs"
        ],
        "summary": "GET /api/fornisseurs",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/fornisseurs/station/{station_id}": {
      "get": {
        "tags": [
          "Fournisseurs"
        ],
        "summary": "GET /api/fornisseurs/station/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/fornisseurs/station/{station_id}/archive": {
      "get": {
        "tags": [
          "Fournisseurs"
        ],
        "summary": "GET /api/fornisseurs/station/:station_id/archive",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/fornisseurs/{id}": {
      "get": {
        "tags": [
          "Fournisseurs"
        ],
        "summary": "GET /api/fornisseurs/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Fournisseurs"
        ],
        "summary": "PUT /api/fornisseurs/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/fornisseurs/{id}/archive": {
      "patch": {
        "tags": [
          "Fournisseurs"
        ],
        "summary": "PATCH /api/fornisseurs/:id/archive",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/fornisseurs/{id}/send-email": {
      "post": {
        "tags": [
          "Fournisseurs"
        ],
        "summary": "POST /api/fornisseurs/:id/send-email",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents": {
      "post": {
        "tags": [
          "Documents"
        ],
        "summary": "POST /api/documents",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/filter": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/filter",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/filter/client": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/filter/client",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/filter/fournisseur": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/filter/fournisseur",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/dernier-ref/{type_document_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/dernier-ref/:type_document_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/ref-counter/{type_document_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/ref-counter/:type_document_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/ref-counter/increment": {
      "put": {
        "tags": [
          "Documents"
        ],
        "summary": "PUT /api/documents/ref-counter/increment",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/lignes-document/last-prix-ht/{product_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/lignes-document/last-prix-ht/:product_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/lignes/vente": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/lignes/vente",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/lignes/achat": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/lignes/achat",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/lignes-document/achat": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/lignes-document/achat",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/by-product/{product_id}/vente": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/by-product/:product_id/vente",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/by-product/{product_id}/achat": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/by-product/:product_id/achat",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/achat/lignes": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/achat/lignes",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/{document_id}/parametrage-doc": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/:document_id/parametrage-doc",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/by-client-statut": {
      "post": {
        "tags": [
          "Documents"
        ],
        "summary": "POST /api/documents/by-client-statut",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/by-client-statut",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/by-fournisseur-statut": {
      "post": {
        "tags": [
          "Documents"
        ],
        "summary": "POST /api/documents/by-fournisseur-statut",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/by-fournisseur-statut",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/stats/client/{client_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/stats/client/:client_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/stats/fournisseur/{fournisseur_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/stats/fournisseur/:fournisseur_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/stats/factures/globales": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/stats/factures/globales",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Documents"
        ],
        "summary": "POST /api/documents/stats/factures/globales",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/stats/factures-fournisseur/globales": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/stats/factures-fournisseur/globales",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/{id}/send-email": {
      "post": {
        "tags": [
          "Documents"
        ],
        "summary": "POST /api/documents/:id/send-email",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/{id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Documents"
        ],
        "summary": "PUT /api/documents/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Documents"
        ],
        "summary": "DELETE /api/documents/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/{id}/statut": {
      "patch": {
        "tags": [
          "Documents"
        ],
        "summary": "PATCH /api/documents/:id/statut",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/{document_id}/duplicate": {
      "post": {
        "tags": [
          "Documents"
        ],
        "summary": "POST /api/documents/:document_id/duplicate",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/statut/{statut_id}/{type_document_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/statut/:statut_id/:type_document_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/station/{station_id}/{type_document_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/station/:station_id/:type_document_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/client/{client_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/client/:client_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/fournisseur/{fournisseur_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/fournisseur/:fournisseur_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/client/{client_id}/{station_id}/{type_document_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/client/:client_id/:station_id/:type_document_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/fournisseur/{fournisseur_id}/type/{type_document_id}/statut/{statut_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/fournisseur/:fournisseur_id/type/:type_document_id/statut/:statut_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/fournisseur/{fournisseur_id}/type/{type_document_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/fournisseur/:fournisseur_id/type/:type_document_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/fournisseur/{fournisseur_id}/{station_id}/{type_document_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/fournisseur/:fournisseur_id/:station_id/:type_document_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/projet/{projet_id}/{station_id}/{type_document_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/projet/:projet_id/:station_id/:type_document_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/count-by-type": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/count-by-type",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/count-by-type/filtered": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/count-by-type/filtered",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/count-by-statut/{station_id}/{type_document_id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/count-by-statut/:station_id/:type_document_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/count-by-statut/{station_id}/{type_document_id}/filtered": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/count-by-statut/:station_id/:type_document_id/filtered",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/reference-model/all": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/reference-model/all",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/reference-model/config": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/reference-model/config",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Documents"
        ],
        "summary": "PUT /api/documents/reference-model/config",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/reference-model/{id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/documents/reference-model/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/documents/reference-model/reset-counter": {
      "post": {
        "tags": [
          "Documents"
        ],
        "summary": "POST /api/documents/reference-model/reset-counter",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/statut-documents": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/statut-documents",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/statut-documents/{id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/statut-documents/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/type-documents": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/type-documents",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/type-documents/{id}": {
      "get": {
        "tags": [
          "Documents"
        ],
        "summary": "GET /api/type-documents/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/stock": {
      "get": {
        "tags": [
          "Documents",
          "Stocks"
        ],
        "summary": "GET /api/stock",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Stocks"
        ],
        "summary": "POST /api/stock",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/ticket-caisse": {
      "post": {
        "tags": [
          "TicketCaisse"
        ],
        "summary": "Créer un ticket de caisse",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Ticket créé",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/TicketCaisseSuccessResponse"
                }
              }
            }
          },
          "400": {
            "description": "Champs obligatoires manquants"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        },
        "description": "Crée un ticket avec commerciaux (`document_commercial`), lignes (`lignes`) et modes de paiement (`modes_paiement`).",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/TicketCaisseBody"
              }
            }
          }
        }
      },
      "get": {
        "tags": [
          "TicketCaisse"
        ],
        "summary": "Lister les tickets de caisse",
        "responses": {
          "200": {
            "description": "Liste paginée",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/TicketCaisseListResponse"
                }
              }
            }
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        },
        "parameters": [
          {
            "name": "station_id",
            "in": "query",
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "user_id",
            "in": "query",
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "caisse_id",
            "in": "query",
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "entrepot_id",
            "in": "query",
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "client_id",
            "in": "query",
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "statut",
            "in": "query",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "type",
            "in": "query",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "limit",
            "in": "query",
            "schema": {
              "type": "integer",
              "default": 50,
              "maximum": 200
            }
          },
          {
            "name": "offset",
            "in": "query",
            "schema": {
              "type": "integer",
              "default": 0
            }
          }
        ]
      }
    },
    "/api/ticket-caisse/{id}": {
      "get": {
        "tags": [
          "TicketCaisse"
        ],
        "summary": "Récupérer un ticket par ID",
        "responses": {
          "200": {
            "description": "Ticket trouvé",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/TicketCaisseSuccessResponse"
                }
              }
            }
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Ticket non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            }
          }
        ]
      },
      "put": {
        "tags": [
          "TicketCaisse"
        ],
        "summary": "Mettre à jour un ticket de caisse",
        "responses": {
          "200": {
            "description": "Ticket mis à jour",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/TicketCaisseSuccessResponse"
                }
              }
            }
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Ticket non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/TicketCaisseBody"
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "TicketCaisse"
        ],
        "summary": "Supprimer un ticket de caisse",
        "responses": {
          "200": {
            "description": "Ticket supprimé"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Ticket non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            }
          }
        ]
      }
    },
    "/api/paiements/test": {
      "get": {
        "tags": [
          "Paiements"
        ],
        "summary": "GET /api/paiements/test",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/paiements": {
      "post": {
        "tags": [
          "Paiements"
        ],
        "summary": "POST /api/paiements",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Paiements"
        ],
        "summary": "GET /api/paiements",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/paiements/document/{document_id}": {
      "get": {
        "tags": [
          "Paiements"
        ],
        "summary": "GET /api/paiements/document/:document_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/paiements/{id}": {
      "get": {
        "tags": [
          "Paiements"
        ],
        "summary": "GET /api/paiements/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Paiements"
        ],
        "summary": "PUT /api/paiements/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Paiements"
        ],
        "summary": "DELETE /api/paiements/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/entrepots": {
      "post": {
        "tags": [
          "Stocks"
        ],
        "summary": "POST /api/entrepots",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/entrepots",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/entrepots/{entrepot_id}/reset-stock": {
      "post": {
        "tags": [
          "Stocks"
        ],
        "summary": "POST /api/entrepots/:entrepot_id/reset-stock",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/entrepots/{id}": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/entrepots/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Stocks"
        ],
        "summary": "PUT /api/entrepots/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Stocks"
        ],
        "summary": "DELETE /api/entrepots/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/etablissements": {
      "post": {
        "tags": [
          "Stocks"
        ],
        "summary": "POST /api/etablissements",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/etablissements",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/etablissements/{id}/entrepots": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/etablissements/:id/entrepots",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/etablissements/{id}": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/etablissements/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Stocks"
        ],
        "summary": "PUT /api/etablissements/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Stocks"
        ],
        "summary": "DELETE /api/etablissements/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/stock/products": {
      "post": {
        "tags": [
          "Stocks"
        ],
        "summary": "POST /api/stock/products",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/stock/products",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/stock/products/by-product-id/{product_id}": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/stock/products/by-product-id/:product_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/stock/products/product-id/{product_id}": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/stock/products/product-id/:product_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Stocks"
        ],
        "summary": "PUT /api/stock/products/product-id/:product_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Stocks"
        ],
        "summary": "DELETE /api/stock/products/product-id/:product_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/stock/products/{id}": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/stock/products/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Stocks"
        ],
        "summary": "PUT /api/stock/products/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Stocks"
        ],
        "summary": "DELETE /api/stock/products/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/stock/set-quantity": {
      "post": {
        "tags": [
          "Stocks"
        ],
        "summary": "POST /api/stock/set-quantity",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/stock/transfer": {
      "post": {
        "tags": [
          "Stocks"
        ],
        "summary": "POST /api/stock/transfer",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/stock/mouvements": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/stock/mouvements",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/stock/entrepot/{entrepot_id}": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/stock/entrepot/:entrepot_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/stock/product/{product_id}": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/stock/product/:product_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/stock/{id}": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/stock/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Stocks"
        ],
        "summary": "PUT /api/stock/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Stocks"
        ],
        "summary": "DELETE /api/stock/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/mouvements-stock": {
      "post": {
        "tags": [
          "Stocks"
        ],
        "summary": "POST /api/mouvements-stock",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/mouvements-stock",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/mouvements-stock/types": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/mouvements-stock/types",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/mouvements-stock/product/{product_id}": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/mouvements-stock/product/:product_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/mouvements-stock/entrepot/{entrepot_id}": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/mouvements-stock/entrepot/:entrepot_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/mouvements-stock/{id}": {
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/mouvements-stock/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Stocks"
        ],
        "summary": "DELETE /api/mouvements-stock/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/notifications": {
      "post": {
        "tags": [
          "Stocks"
        ],
        "summary": "POST /api/notifications",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/notifications",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/notifications/{id}": {
      "put": {
        "tags": [
          "Stocks"
        ],
        "summary": "PUT /api/notifications/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/notification": {
      "post": {
        "tags": [
          "Stocks"
        ],
        "summary": "POST /api/notification",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Stocks"
        ],
        "summary": "GET /api/notification",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/notification/{id}": {
      "put": {
        "tags": [
          "Stocks"
        ],
        "summary": "PUT /api/notification/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/test": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/test",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "POST /api/tresorerie",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/compte-bancaire/{compte_bancaire_id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/compte-bancaire/:compte_bancaire_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/client/{client_id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/client/:client_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/fournisseur/{fournisseur_id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/fournisseur/:fournisseur_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/soldes": {
      "post": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "POST /api/tresorerie/soldes",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/soldes/list": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/soldes/list",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/soldes/station/{station_id}/user/{user_id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/soldes/station/:station_id/user/:user_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/soldes/station/{station_id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/soldes/station/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/soldes/user/{user_id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/soldes/user/:user_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/soldes/{id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/soldes/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/categories": {
      "post": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "POST /api/tresorerie/categories",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/categories",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/categories/{id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/categories/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "PUT /api/tresorerie/categories/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "DELETE /api/tresorerie/categories/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/remises-banque": {
      "post": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "POST /api/tresorerie/remises-banque",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/remises-banque",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/remises-banque/compte-bancaire/{compte_bancaire_id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/remises-banque/compte-bancaire/:compte_bancaire_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/remises-banque/{id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/remises-banque/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "PUT /api/tresorerie/remises-banque/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/remises-banque/lignes/{ligne_id}/rejeter": {
      "post": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "POST /api/tresorerie/remises-banque/lignes/:ligne_id/rejeter",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/avances-espece": {
      "post": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "POST /api/tresorerie/avances-espece",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/avances-espece/client/{client_id}/station/{station_id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/avances-espece/client/:client_id/station/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "patch": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "PATCH /api/tresorerie/avances-espece/client/:client_id/station/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/avances-espece/client/{client_id}/station/{station_id}/historique": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/avances-espece/client/:client_id/station/:station_id/historique",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/paiements-non-affectes/client/{client_id}/station/{station_id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/paiements-non-affectes/client/:client_id/station/:station_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/cheques-traites": {
      "post": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "POST /api/tresorerie/cheques-traites",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/cheques-traites",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/cheques-traites/{id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/cheques-traites/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "DELETE /api/tresorerie/cheques-traites/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/cheques-traites/{id}/statut": {
      "patch": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "PATCH /api/tresorerie/cheques-traites/:id/statut",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/tresorerie/{id}": {
      "get": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "GET /api/tresorerie/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "PUT /api/tresorerie/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Tresorerie"
        ],
        "summary": "DELETE /api/tresorerie/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/data-modules": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/data-modules",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/module-settings": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/module-settings",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/module-settings",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/module-usage": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/module-usage",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/module-usage",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-fields": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/param-fields",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/param-fields",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-fields/by-table/{table_db_id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/param-fields/by-table/:table_db_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-fields/{id}/duplicate": {
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/param-fields/:id/duplicate",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-fields/{id}/usages": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/param-fields/:id/usages",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-fields/{id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/param-fields/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/param-fields/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Parametrage"
        ],
        "summary": "DELETE /api/parametrage/param-fields/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-field-types": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/param-field-types",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-values": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/param-values",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/param-values",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-rules": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/param-rules",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/param-rules",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-rules/{id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/param-rules/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/param-rules/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "patch": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PATCH /api/parametrage/param-rules/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Parametrage"
        ],
        "summary": "DELETE /api/parametrage/param-rules/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-audit-log": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/param-audit-log",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/import-formats": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/import-formats",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/import-formats",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/import-formats/{id}": {
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/import-formats/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Parametrage"
        ],
        "summary": "DELETE /api/parametrage/import-formats/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/import-formats/{id}/mapping": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/import-formats/:id/mapping",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/import-formats/:id/mapping",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/import-formats/:id/mapping",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/import-formats/{id}/preview": {
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/import-formats/:id/preview",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/import-formats/{id}/simulate": {
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/import-formats/:id/simulate",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/import-formats/{id}/execute": {
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/import-formats/:id/execute",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/export-formats": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/export-formats",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/export-formats",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/export-formats/by-table/{table_db_id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/export-formats/by-table/:table_db_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/export-formats/{id}/mapping/{mappingId}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/export-formats/:id/mapping/:mappingId",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Parametrage"
        ],
        "summary": "DELETE /api/parametrage/export-formats/:id/mapping/:mappingId",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/export-formats/{id}/mapping": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/export-formats/:id/mapping",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/export-formats/:id/mapping",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/export-formats/:id/mapping",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/export-formats/{id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/export-formats/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/export-formats/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "delete": {
        "tags": [
          "Parametrage"
        ],
        "summary": "DELETE /api/parametrage/export-formats/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/export-formats/{id}/test": {
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/export-formats/:id/test",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/export-destinations": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/export-destinations",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/export-destinations/{id}": {
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/export-destinations/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/export-mappings/by-export-format/{export_format_id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/export-mappings/by-export-format/:export_format_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/import-mappings/by-import-format/{import_format_id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/import-mappings/by-import-format/:import_format_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-tables": {
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/param-tables",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/param-tables",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-tables/by-table/{table_db_id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/param-tables/by-table/:table_db_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/param-tables/{id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/param-tables/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/param-tables/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/coordinate-params": {
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/coordinate-params",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/coordinate-params",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/coordinate-params/by-param-table/{param_table_id}/product/{product_id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/coordinate-params/by-param-table/:param_table_id/product/:product_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/coordinate-params/{id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/coordinate-params/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/coordinate-params/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/select-params": {
      "post": {
        "tags": [
          "Parametrage"
        ],
        "summary": "POST /api/parametrage/select-params",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/select-params",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/select-params/param-table/{param_table_id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/select-params/param-table/:param_table_id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    },
    "/api/parametrage/select-params/{id}": {
      "get": {
        "tags": [
          "Parametrage"
        ],
        "summary": "GET /api/parametrage/select-params/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      },
      "put": {
        "tags": [
          "Parametrage"
        ],
        "summary": "PUT /api/parametrage/select-params/:id",
        "responses": {
          "200": {
            "description": "Succès"
          },
          "201": {
            "description": "Créé"
          },
          "400": {
            "description": "Requête invalide"
          },
          "404": {
            "description": "Non trouvé"
          },
          "500": {
            "description": "Erreur serveur"
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "TicketCaisseDocumentCommercialItem": {
        "type": "object",
        "required": [
          "commercial_id"
        ],
        "properties": {
          "commercial_id": {
            "type": "integer",
            "example": 1
          },
          "user_name_commercial": {
            "type": "string",
            "example": "Jean Dupont"
          }
        }
      },
      "TicketCaisseLigneItem": {
        "type": "object",
        "required": [
          "libelle"
        ],
        "properties": {
          "libelle": {
            "type": "string",
            "example": "t-shirt"
          },
          "prix": {
            "type": "number",
            "example": 120
          },
          "qnt": {
            "type": "number",
            "example": 1
          },
          "remise": {
            "type": "number",
            "example": 10
          },
          "code_barre": {
            "type": "string",
            "example": "0001"
          },
          "couleur": {
            "type": "string",
            "example": "rouge"
          },
          "taille": {
            "type": "string",
            "example": "xxl"
          },
          "product_id": {
            "type": "integer",
            "example": 1
          }
        }
      },
      "TicketCaisseModePaiementItem": {
        "type": "object",
        "required": [
          "type_mode_paiment_id",
          "montant"
        ],
        "properties": {
          "type_mode_paiment_id": {
            "type": "integer",
            "example": 1
          },
          "montant": {
            "type": "number",
            "example": 120
          }
        }
      },
      "TicketCaisseBody": {
        "type": "object",
        "required": [
          "entrepot_id",
          "caisse_id",
          "station_id",
          "user_id"
        ],
        "properties": {
          "date": {
            "type": "string",
            "format": "date-time",
            "example": "2026-02-03T10:00:00.000Z"
          },
          "entrepot_id": {
            "type": "integer",
            "example": 1
          },
          "caisse_id": {
            "type": "integer",
            "example": 1
          },
          "station_id": {
            "type": "integer",
            "example": 1
          },
          "user_id": {
            "type": "integer",
            "example": 1
          },
          "client_id": {
            "type": "integer",
            "nullable": true,
            "example": 5
          },
          "client_email": {
            "type": "string",
            "nullable": true,
            "example": "client@example.com"
          },
          "client_phone": {
            "type": "string",
            "nullable": true,
            "example": "+21612345678"
          },
          "type": {
            "type": "string",
            "example": "ticket_vente"
          },
          "origine": {
            "type": "string",
            "example": "store"
          },
          "reglement": {
            "type": "string",
            "example": "en_attente"
          },
          "statut": {
            "type": "string",
            "example": "en_cours"
          },
          "subtotal": {
            "type": "number",
            "example": 120
          },
          "tva": {
            "type": "number",
            "example": 0
          },
          "taxe": {
            "type": "number",
            "example": 0
          },
          "total": {
            "type": "number",
            "example": 120
          },
          "remise": {
            "type": "number",
            "example": 0
          },
          "document_commercial": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/TicketCaisseDocumentCommercialItem"
            }
          },
          "lignes": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/TicketCaisseLigneItem"
            }
          },
          "modes_paiement": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/TicketCaisseModePaiementItem"
            }
          }
        }
      },
      "TicketCaisseData": {
        "allOf": [
          {
            "$ref": "#/components/schemas/TicketCaisseBody"
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "integer",
                "example": 1
              }
            }
          }
        ]
      },
      "TicketCaisseSuccessResponse": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": true
          },
          "message": {
            "type": "string"
          },
          "data": {
            "$ref": "#/components/schemas/TicketCaisseData"
          }
        }
      },
      "TicketCaisseListResponse": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": true
          },
          "message": {
            "type": "string"
          },
          "data": {
            "type": "object",
            "properties": {
              "tickets": {
                "type": "array",
                "items": {
                  "$ref": "#/components/schemas/TicketCaisseData"
                }
              },
              "count": {
                "type": "integer"
              },
              "limit": {
                "type": "integer"
              },
              "offset": {
                "type": "integer"
              }
            }
          }
        }
      },
      "ErrorResponse": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": false
          },
          "message": {
            "type": "string"
          }
        }
      }
    }
  }
};
