const { Sequelize } = require('sequelize');
require('dotenv').config();
const AdresseStationModel = require('./adresse_station');
const StationModel = require('./stations');
const TelephoneStationModel = require('./telephone_station');
const CoordonneesStationModel = require('./coordonnees_station');
const PrixModel = require('./prix');
const banqueModel = require('./banque');
const listebanqueModel = require('./listebanque');
const projectsModel = require('./project')
const taxeModel = require('./taxe')
const tvaModel = require('./tva')
const categorieModel = require('./categorie')
const uniteModel = require('./unite')
const marqueModel = require('./marque')
const parametreDocumentModel = require('./parametre_document')
const venteAchatModel = require('./vente_achat')

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD, {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'mysql',
        logging: false,
    }
);




// Instancier les modèles
const AdresseStation = AdresseStationModel(sequelize);
const Taxe = taxeModel(sequelize);
const Tva = tvaModel(sequelize);
const Categorie = categorieModel(sequelize);
const Unite = uniteModel(sequelize);
const Marque = marqueModel(sequelize);
const ParametreDocument = parametreDocumentModel(sequelize);
const VenteAchat = venteAchatModel(sequelize);

ParametreDocument.hasMany(VenteAchat, { foreignKey: 'parametre_document_id', as: 'vente_achat' });
VenteAchat.belongsTo(ParametreDocument, { foreignKey: 'parametre_document_id', as: 'parametre_document' });

const listeBanque = listebanqueModel(sequelize);
const Projects = projectsModel(sequelize);
const Station = StationModel(sequelize);
const Prix = PrixModel(sequelize);
const TelephoneStation = TelephoneStationModel(sequelize);
const CoordonneesStation = CoordonneesStationModel(sequelize);
const Banque = banqueModel(sequelize);

// Relations
Station.hasMany(AdresseStation, { foreignKey: 'station_id', as: 'adresses' });
AdresseStation.belongsTo(Station, { foreignKey: 'station_id', as: 'station' });
Station.hasMany(TelephoneStation, { foreignKey: 'station_id', as: 'telephones' });
TelephoneStation.belongsTo(Station, { foreignKey: 'station_id', as: 'station' });
Station.hasMany(CoordonneesStation, { foreignKey: 'station_id', as: 'coordonnees' });
CoordonneesStation.belongsTo(Station, { foreignKey: 'station_id', as: 'station' });
CoordonneesStation.hasMany(TelephoneStation, { foreignKey: 'coordonnees_station_id', as: 'telephones' });
TelephoneStation.belongsTo(CoordonneesStation, { foreignKey: 'coordonnees_station_id', as: 'coordonnees' });

// Relations pour Categorie (supprimées car architecture microservices)
// Station.hasMany(Categorie, { foreignKey: 'station_id', as: 'categories' });
// Categorie.belongsTo(Station, { foreignKey: 'station_id', as: 'station' });



module.exports = {
    sequelize,
    AdresseStation,
    Station,
    TelephoneStation,
    CoordonneesStation,
    Prix,
    Banque,
    listeBanque,
    Projects,
    Taxe,
    Tva,
    Categorie,
    Unite,
    Marque,
    ParametreDocument,
    VenteAchat
};