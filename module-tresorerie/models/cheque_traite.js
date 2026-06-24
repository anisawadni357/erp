const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const ChequeTraite = sequelize.define('ChequeTraite', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        type_operation: {
            type: DataTypes.ENUM('emis', 'recu'),
            allowNull: false,
            comment: 'Type d\'opération: émis ou reçu'
        },
        type: {
            type: DataTypes.ENUM('cheque', 'traite'),
            allowNull: false,
            comment: 'Type: chèque ou traite'
        },
        client_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID du client (référence vers erp_client.clients.id)'
        },
        solde_type: {
            type: DataTypes.ENUM('primaire', 'secondaire'),
            allowNull: true,
            comment: 'Type de solde affecté'
        },
        numero_cheque: {
            type: DataTypes.STRING(50),
            allowNull: false,
            comment: 'Numéro du chèque/traite'
        },
        contact: {
            type: DataTypes.STRING(200),
            allowNull: true,
            comment: 'Contact associé'
        },
        porteur: {
            type: DataTypes.STRING(200),
            allowNull: true,
            comment: 'Porteur du chèque/traite'
        },
        banque_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID de la banque (référence vers parametre.banques.id)'
        },
        date_paiement: {
            type: DataTypes.DATEONLY,
            allowNull: false,
            comment: 'Date de paiement'
        },
        date_echeance: {
            type: DataTypes.DATEONLY,
            allowNull: true,
            comment: 'Date d\'échéance'
        },
        date_reglement: {
            type: DataTypes.DATEONLY,
            allowNull: true,
            comment: 'Date de règlement'
        },
        note: {
            type: DataTypes.TEXT,
            allowNull: true,
            comment: 'Note additionnelle'
        },
        depuis: {
            type: DataTypes.STRING(255),
            allowNull: true,
            comment: 'Origine ou source du chèque/traite'
        },
        montant: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000,
            comment: 'Montant du chèque/traite'
        },
        statut: {
            type: DataTypes.ENUM('actif', 'annule', 'valide', 'en_attente', 'en_cours', 'payé', 'non_payé', 'rejete'),
            allowNull: false,
            defaultValue: 'en_attente',
            comment: 'Statut du chèque/traite'
        },
        tresorerie_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID de l\'opération de trésorerie associée'
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'ID de la station'
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'ID de l\'utilisateur'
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
        tableName: 'cheque_traite',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['client_id'] },
            { fields: ['banque_id'] },
            { fields: ['tresorerie_id'] },
            { fields: ['station_id'] },
            { fields: ['type_operation'] },
            { fields: ['type'] },
            { fields: ['statut'] },
            { fields: ['date_paiement'] },
            { fields: ['date_echeance'] },
            { fields: ['numero_cheque'] }
        ]
    });

    return ChequeTraite;
};
