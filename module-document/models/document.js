const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Document = sequelize.define('Document', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        ref_externe: {
            type: DataTypes.STRING(50),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 50] }
        },
        reference_model_type: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: 1,
            comment: 'Modèle de référence utilisé (1-5)'
        },
        date: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },
        date_livraison: {
            type: DataTypes.DATE,
            allowNull: true
        },
        note: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        total_ht: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        total_tva: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        total_ttc: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        timbre_fiscal: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        net_payer: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        entrepot_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID de l\'entrepôt source'
        },
        entrepot_dest_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID de l\'entrepôt de destination (pour les documents de type BON TRANSFERT)'
        },
        type_document_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        statut_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        type_initial: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: null
        },
        document_original_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: null,
            comment: 'ID du document original (référence vers documents.id)'
        },
        hidden_client_fields: {
            type: DataTypes.JSON,
            allowNull: true,
            defaultValue: null
        },
        hidden_fournisseur_fields: {
            type: DataTypes.JSON,
            allowNull: true,
            defaultValue: null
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
        tableName: 'documents',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            {
                name: 'idx_documents_station_user_ref_externe',
                fields: ['station_id', 'user_id', 'ref_externe']
            }
        ],
        hooks: {
            beforeCreate: async (document) => {
                // La génération de ref_externe est maintenant gérée par le contrôleur
                // via generateRefExterne() qui utilise le modèle configuré
                // Ce hook ne génère plus ref_externe pour éviter les conflits
                // Si ref_externe n'est pas fourni, le contrôleur le générera avant la création
            }
        }
    });

    return Document;
};
