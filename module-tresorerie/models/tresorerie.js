const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Tresorerie = sequelize.define('Tresorerie', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        date_operation: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },
        type_operation: {
            type: DataTypes.ENUM('depense', 'recette', 'remise_banque', 'operation_manuelle', 'avance_espece'),
            allowNull: false
        },
        type_paiement: {
            type: DataTypes.ENUM('debit', 'credit'),
            allowNull: false
        },
        montant: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000
        },
        montant_ttc: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: true,
            defaultValue: 0.000
        },
        categorie_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        methode_paiement: {
            type: DataTypes.ENUM('espece', 'cheque', 'virement', 'traite'),
            allowNull: false
        },
        document_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID du document associé (référence vers erp_document.documents.id)'
        },
        client_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID du client (référence vers erp_client.clients.id) pour les avances en espèce'
        },
        fournisseur_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID du fournisseur (référence vers erp_fornisseur.fornisseurs.id)'
        },
        depuis_avoir: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            comment: 'Indique si le paiement provient d\'un avoir (1) ou d\'un document (0)'
        },
        document_reference: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        document_type: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        solde_primaire: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: true
        },
        solde_secondaire: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: true
        },
        solde_type: {
            type: DataTypes.ENUM('primaire', 'secondaire'),
            allowNull: true
        },
        numero_cheque: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        numero_traite: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        date_echeance: {
            type: DataTypes.DATE,
            allowNull: true
        },
        porteur: {
            type: DataTypes.STRING(200),
            allowNull: true
        },
        banque_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID de la banque (référence vers parametre.banques.id)'
        },
        compte_bancaire_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID du compte bancaire'
        },
        informations_virement: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        remise_banque_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        numero_remise: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        date_banque: {
            type: DataTypes.DATE,
            allowNull: true
        },
        note: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        statut: {
            type: DataTypes.ENUM('actif', 'annule', 'valide'),
            allowNull: false,
            defaultValue: 'actif'
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        updated_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: 'tresorerie',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['date_operation'] },
            { fields: ['type_operation'] },
            { fields: ['type_paiement'] },
            { fields: ['statut'] },
            { fields: ['station_id'] },
            { fields: ['user_id'] },
            { fields: ['document_id'] },
            { fields: ['categorie_id'] },
            { fields: ['remise_banque_id'] },
            { fields: ['client_id'] },
            { fields: ['fournisseur_id'] },
            { fields: ['depuis_avoir'] }
        ]
    });

    return Tresorerie;
};

