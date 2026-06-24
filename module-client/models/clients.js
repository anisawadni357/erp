const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Client = sequelize.define('Client', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        type: {
            type: DataTypes.ENUM('Individuel', 'Professionnel', 'Négoce'),
            allowNull: false
        },
        civilite: {
            type: DataTypes.ENUM('Homme', 'Femme'),
            allowNull: false
        },
        nom_prenom: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 255] }
        },
        station_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        identifiant_unique: {
            type: DataTypes.STRING(300),
            allowNull: true,
            validate: { len: [0, 300] }
        },
        nom_entreprise: {
            type: DataTypes.STRING(255),
            allowNull: true,
            validate: { len: [0, 255] }
        },
        numero_identification_fiscale: {
            type: DataTypes.STRING(50),
            allowNull: true,
            validate: { len: [0, 50] }
        },
        site_web: {
            type: DataTypes.STRING(255),
            allowNull: true,
            validate: { len: [0, 255] }
        },
        is_archive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        solde_avance: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000,
            comment: 'Solde total des avances non affectées'
        },
        note_avance: {
            type: DataTypes.TEXT,
            allowNull: true,
            comment: 'Note relative aux avances en espèce'
        },
        date_derniere_maj_avance: {
            type: DataTypes.DATE,
            allowNull: true,
            comment: 'Date de la dernière mise à jour du solde avance'
        },
        dernier_mouvement_avance_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID de la dernière transaction qui a modifié le solde avance'
        },
        solde_client: {
            type: DataTypes.DECIMAL(15, 3),
            allowNull: false,
            defaultValue: 0.000,
            comment: 'Solde client calculé: solde_avance + paiements_avoir - paiements_facture'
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
        tableName: 'clients',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return Client;
};