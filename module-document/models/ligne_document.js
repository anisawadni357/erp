const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const LigneDocument = sequelize.define('LigneDocument', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        libelle: {
            type: DataTypes.STRING(500),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 500] }
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        qnt: {
            type: DataTypes.DECIMAL(10, 3),
            allowNull: false,
            defaultValue: 0.000
        },
        prix_ht: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        remise: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: true,
            defaultValue: 0.00
        },
        tva: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        total_ht: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        total_ttc: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0.00
        },
        document_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        product_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        reference: {
            type: DataTypes.STRING(100),
            allowNull: true,
            comment: 'Référence interne du produit (ref_interne)'
        },
        prix_vente: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: true,
            defaultValue: null,
            comment: 'Prix de vente du produit'
        },
        prix_achat: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: true,
            defaultValue: null,
            comment: 'Prix d\'achat du produit'
        },
        code_bar: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        couleur: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        taille: {
            type: DataTypes.STRING(255),
            allowNull: true,
            comment: 'Libellé taille (texte)'
        },
        ref_interne: {
            type: DataTypes.STRING(100),
            allowNull: true,
            comment: 'Référence interne article (snapshot ligne)'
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
        tableName: 'lignes_document',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        hooks: {
            beforeCreate: async (ligneDocument, options) => {
                // Calculer total_ht et total_ttc automatiquement SEULEMENT si les valeurs ne sont pas déjà fournies
                // Vérifier dans dataValues qui contient les valeurs brutes passées lors de la création
                const dataValues = ligneDocument.dataValues || {};
                
                // Vérifier si total_ht a été fourni explicitement (dans dataValues)
                // Si la valeur est undefined ou null dans dataValues, elle n'a pas été fournie
                const totalHtProvided = dataValues.total_ht !== undefined && dataValues.total_ht !== null;
                
                console.log(`🔍 Hook beforeCreate - total_ht fourni: ${totalHtProvided}, valeur: ${dataValues.total_ht}`);
                
                // Si total_ht n'a pas été fourni explicitement, le calculer
                if (!totalHtProvided) {
                    const remise = parseFloat(ligneDocument.remise) || 0;
                    const qnt = parseFloat(ligneDocument.qnt) || 0;
                    const prixHt = parseFloat(ligneDocument.prix_ht) || 0;
                    const totalAvantRemise = qnt * prixHt;
                    const montantRemise = totalAvantRemise * (remise / 100);
                    ligneDocument.total_ht = totalAvantRemise - montantRemise;
                    // Mettre à jour aussi dataValues pour cohérence
                    if (ligneDocument.dataValues) {
                        ligneDocument.dataValues.total_ht = ligneDocument.total_ht;
                    }
                    console.log(`📊 total_ht calculé: ${ligneDocument.total_ht}`);
                } else {
                    console.log(`✅ total_ht préservé: ${dataValues.total_ht}`);
                }
                
                // Vérifier si total_ttc a été fourni explicitement (dans dataValues)
                const totalTtcProvided = dataValues.total_ttc !== undefined && dataValues.total_ttc !== null;
                
                console.log(`🔍 Hook beforeCreate - total_ttc fourni: ${totalTtcProvided}, valeur: ${dataValues.total_ttc}`);
                
                // Si total_ttc n'a pas été fourni explicitement, le calculer
                if (!totalTtcProvided) {
                    const totalHt = parseFloat(ligneDocument.total_ht) || 0;
                    const tva = parseFloat(ligneDocument.tva) || 0;
                    const montantTVA = totalHt * (tva / 100);
                    ligneDocument.total_ttc = totalHt + montantTVA;
                    // Mettre à jour aussi dataValues pour cohérence
                    if (ligneDocument.dataValues) {
                        ligneDocument.dataValues.total_ttc = ligneDocument.total_ttc;
                    }
                    console.log(`📊 total_ttc calculé: ${ligneDocument.total_ttc}`);
                } else {
                    console.log(`✅ total_ttc préservé: ${dataValues.total_ttc}`);
                }
            },
            beforeUpdate: async (ligneDocument, options) => {
                // Pour les mises à jour, préserver les valeurs fournies explicitement
                // Vérifier dans dataValues qui contient les valeurs modifiées
                const dataValues = ligneDocument.dataValues || {};
                
                // Si total_ht est modifié explicitement, le préserver
                if (ligneDocument.changed('total_ht')) {
                    const totalHtProvided = dataValues.total_ht !== undefined && dataValues.total_ht !== null;
                    if (!totalHtProvided) {
                        // Si total_ht n'a pas été fourni mais a changé (peut-être par un autre hook), le recalculer
                        const remise = parseFloat(ligneDocument.remise) || 0;
                        const qnt = parseFloat(ligneDocument.qnt) || 0;
                        const prixHt = parseFloat(ligneDocument.prix_ht) || 0;
                        const totalAvantRemise = qnt * prixHt;
                        const montantRemise = totalAvantRemise * (remise / 100);
                        ligneDocument.total_ht = totalAvantRemise - montantRemise;
                    }
                }
                
                // Si total_ttc est modifié explicitement, le préserver
                if (ligneDocument.changed('total_ttc')) {
                    const totalTtcProvided = dataValues.total_ttc !== undefined && dataValues.total_ttc !== null;
                    if (!totalTtcProvided) {
                        // Si total_ttc n'a pas été fourni mais a changé, le recalculer
                        const totalHt = parseFloat(ligneDocument.total_ht) || 0;
                        const tva = parseFloat(ligneDocument.tva) || 0;
                        const montantTVA = totalHt * (tva / 100);
                        ligneDocument.total_ttc = totalHt + montantTVA;
                    }
                } else if (ligneDocument.changed('total_ht') && !ligneDocument.changed('total_ttc')) {
                    // Si seul total_ht a changé et total_ttc n'a pas été modifié explicitement, recalculer total_ttc
                    const totalHt = parseFloat(ligneDocument.total_ht) || 0;
                    const tva = parseFloat(ligneDocument.tva) || 0;
                    const montantTVA = totalHt * (tva / 100);
                    ligneDocument.total_ttc = totalHt + montantTVA;
                }
            }
        }
    });

    return LigneDocument;
};
