const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const User = sequelize.define('User', {
        id: {
            type: DataTypes.INTEGER(11),
            primaryKey: true,
            autoIncrement: true,
        },
        first_name: {
            type: DataTypes.STRING(250),
            allowNull: false,
        },
        last_name: {
            type: DataTypes.STRING(250),
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING(250),
            allowNull: false,
            unique: true,
            validate: { isEmail: true },
        },
        phone: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        web_site: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        password: {
            type: DataTypes.STRING(250),
            allowNull: true,
        },
        is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        token: {
            type: DataTypes.STRING(200),
            allowNull: true,
        },
    }, {
        tableName: 'users',
        timestamps: false,
    });

    return User;
};