const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TypeDocument = sequelize.define('TypeDocument', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        titre: {
            type: DataTypes.STRING(100),
            allowNull: false,
            validate: { notEmpty: true, len: [1, 100] }
        },
        prefix: {
            type: DataTypes.STRING(20),
            allowNull: true,
            comment: 'Préfixe pour ref_externe (ex: DEV, FAC, CMC, BR)'
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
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
        tableName: 'type_documents',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return TypeDocument;
};
