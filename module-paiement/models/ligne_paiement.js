const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const LignePaiement = sequelize.define('LignePaiement', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        paiement_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'paiements',
                key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE'
        },
        // Note: document_id sera ajouté dynamiquement si la colonne existe dans la DB
        type_paiement: {
            type: DataTypes.ENUM('espece', 'cheque', 'virement', 'traite', 'avoir'),
            allowNull: false
        },
        montant: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        date_reglement: {
            type: DataTypes.DATE,
            allowNull: true
        },
        solde_primaire: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: true,
            defaultValue: 0.00
        },
        solde_secondaire: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: true,
            defaultValue: 0.00
        },
        porteur: {
            type: DataTypes.STRING(255),
            allowNull: true,
            comment: 'Nom du porteur du chèque'
        },
        banque_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID de la banque'
        },
        numero_cheque: {
            type: DataTypes.STRING(100),
            allowNull: true,
            comment: 'Numéro du chèque'
        },
        informations_virement: {
            type: DataTypes.TEXT,
            allowNull: true,
            comment: 'Informations du virement bancaire'
        },
        compte_bancaire_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID du compte bancaire'
        },
        compte_source: {
            type: DataTypes.STRING(255),
            allowNull: true,
            comment: 'Compte source pour le virement'
        },
        numero_traite: {
            type: DataTypes.STRING(100),
            allowNull: true,
            comment: 'Numéro de la traite'
        },
        date_echeance: {
            type: DataTypes.DATE,
            allowNull: true,
            comment: 'Date d\'échéance de la traite'
        },
        statut: {
            type: DataTypes.STRING(50),
            allowNull: true,
            defaultValue: 'en_attente'
        },
        solde_type: {
            type: DataTypes.ENUM('primaire', 'secondaire'),
            allowNull: true,
            comment: 'Type de solde utilisé pour cette ligne de paiement'
        },
        fichier: {
            type: DataTypes.STRING(500),
            allowNull: true,
            comment: 'Chemin ou nom du fichier associé à cette ligne de paiement'
        },
        // Note: action sera ajouté dynamiquement si la colonne existe dans la DB
    }, {
        tableName: 'lignes_paiement',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return LignePaiement;
};

