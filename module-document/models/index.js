const { Sequelize } = require('sequelize');
require('dotenv').config();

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

// Charger les modèles
const FornisseurModel = require('./fornisseur');
const TypeDocumentModel = require('./type_document');
const TypeDocumentRefCounterModel = require('./type_document_ref_counter');
const StatutDocumentModel = require('./statut_document');
const ClientModel = require('./client');
const DocumentModel = require('./document');
const ProjetModel = require('./projet');
const EntrepriseModel = require('./entreprise');
const CoordonneBancaireModel = require('./coordonne_bancaire');
const LigneDocumentModel = require('./ligne_document');
const AjoutLigneModel = require('./ajout_ligne');
const EntrepotModel = require('./entrepots');
const ParametrageDocModel = require('./parametrage_doc');
const ReferenceModelConfigModel = require('./reference_model_config');
const TaxeModel = require('./taxe');
const LigneDocumentTaxeModel = require('./ligne_document_taxe');
const ChampAjouteModel = require('./champ_ajoute');
const TicketCaisseModel = require('./ticket_caisse');
const TicketCaisseDocumentCommercialModel = require('./ticket_caisse_document_commercial');
const TicketCaisseLigneModel = require('./ticket_caisse_ligne');
const TicketCaisseModePaiementModel = require('./ticket_caisse_mode_paiement');

const Fornisseur = FornisseurModel(sequelize);
const TypeDocument = TypeDocumentModel(sequelize);
const TypeDocumentRefCounter = TypeDocumentRefCounterModel(sequelize);
const StatutDocument = StatutDocumentModel(sequelize);
const Client = ClientModel(sequelize);
const Document = DocumentModel(sequelize);
const Projet = ProjetModel(sequelize);
const Entreprise = EntrepriseModel(sequelize);
const CoordonneBancaire = CoordonneBancaireModel(sequelize);
const LigneDocument = LigneDocumentModel(sequelize);
const AjoutLigne = AjoutLigneModel(sequelize);
const Entrepot = EntrepotModel(sequelize);
const ParametrageDoc = ParametrageDocModel(sequelize);
const ReferenceModelConfig = ReferenceModelConfigModel(sequelize);
const Taxe = TaxeModel(sequelize);
const LigneDocumentTaxe = LigneDocumentTaxeModel(sequelize);
const ChampAjoute = ChampAjouteModel(sequelize);
const TicketCaisse = TicketCaisseModel(sequelize);
const TicketCaisseDocumentCommercial = TicketCaisseDocumentCommercialModel(sequelize);
const TicketCaisseLigne = TicketCaisseLigneModel(sequelize);
const TicketCaisseModePaiement = TicketCaisseModePaiementModel(sequelize);

// Relations Document -> TypeDocument
Document.belongsTo(TypeDocument, { foreignKey: 'type_document_id', as: 'typeDocument' });
TypeDocument.hasMany(Document, { foreignKey: 'type_document_id', as: 'documents' });

TypeDocumentRefCounter.belongsTo(TypeDocument, { foreignKey: 'type_document_id', as: 'typeDocument' });

// Relations Document -> StatutDocument
Document.belongsTo(StatutDocument, { foreignKey: 'statut_id', as: 'statut' });
StatutDocument.hasMany(Document, { foreignKey: 'statut_id', as: 'documents' });

// Relations Document -> Projet
Document.hasMany(Projet, { foreignKey: 'document_id', as: 'projets' });
Projet.belongsTo(Document, { foreignKey: 'document_id', as: 'document' });

// Relations Document -> Entreprise
Document.hasMany(Entreprise, { foreignKey: 'document_id', as: 'entreprises' });
Entreprise.belongsTo(Document, { foreignKey: 'document_id', as: 'document' });

// Relations Document -> CoordonneBancaire
Document.hasMany(CoordonneBancaire, { foreignKey: 'document_id', as: 'coordonneesBancaires' });
CoordonneBancaire.belongsTo(Document, { foreignKey: 'document_id', as: 'document' });

// Relations Document -> LigneDocument
Document.hasMany(LigneDocument, { foreignKey: 'document_id', as: 'lignesDocument' });
LigneDocument.belongsTo(Document, { foreignKey: 'document_id', as: 'document' });

// Relations LigneDocument -> AjoutLigne
LigneDocument.hasMany(AjoutLigne, { foreignKey: 'ligne_document_id', as: 'ajout_ligne' });
AjoutLigne.belongsTo(LigneDocument, { foreignKey: 'ligne_document_id', as: 'ligneDocument' });

// Relations LigneDocument <-> Taxe (many-to-many via lignes_document_taxe)
LigneDocument.belongsToMany(Taxe, { through: LigneDocumentTaxe, foreignKey: 'ligne_document_id', otherKey: 'taxe_id', as: 'taxe' });
Taxe.belongsToMany(LigneDocument, { through: LigneDocumentTaxe, foreignKey: 'taxe_id', otherKey: 'ligne_document_id', as: 'lignesDocument' });

// Relations Document -> Entrepot
Document.belongsTo(Entrepot, { foreignKey: 'entrepot_id', as: 'entrepot' });
Entrepot.hasMany(Document, { foreignKey: 'entrepot_id', as: 'documents' });

// Relations Document -> ParametrageDoc (one-to-one)
Document.hasOne(ParametrageDoc, { foreignKey: 'document_id', as: 'parametrage_doc' });
ParametrageDoc.belongsTo(Document, { foreignKey: 'document_id', as: 'document' });

// Relations Document -> Client (via table clients_document)
Document.hasMany(Client, { foreignKey: 'document_id', as: 'clients' });
Client.belongsTo(Document, { foreignKey: 'document_id', as: 'document' });

// Relations Document -> Fornisseur (via table fornisseurs)
Document.hasMany(Fornisseur, { foreignKey: 'document_id', as: 'fornisseurs' });
Fornisseur.belongsTo(Document, { foreignKey: 'document_id', as: 'document' });

// Relations Document -> Champs ajoutés (métadonnées personnalisées)
Document.hasMany(ChampAjoute, { foreignKey: 'document_id', as: 'champs_ajoutes' });
ChampAjoute.belongsTo(Document, { foreignKey: 'document_id', as: 'document' });

TicketCaisse.hasMany(TicketCaisseDocumentCommercial, { foreignKey: 'ticket_caisse_id', as: 'document_commercial' });
TicketCaisseDocumentCommercial.belongsTo(TicketCaisse, { foreignKey: 'ticket_caisse_id', as: 'ticket_caisse' });

TicketCaisse.hasMany(TicketCaisseLigne, { foreignKey: 'ticket_caisse_id', as: 'lignes' });
TicketCaisseLigne.belongsTo(TicketCaisse, { foreignKey: 'ticket_caisse_id', as: 'ticket_caisse' });

TicketCaisse.hasMany(TicketCaisseModePaiement, { foreignKey: 'ticket_caisse_id', as: 'modes_paiement' });
TicketCaisseModePaiement.belongsTo(TicketCaisse, { foreignKey: 'ticket_caisse_id', as: 'ticket_caisse' });

module.exports = {
    sequelize,
    Fornisseur,
    TypeDocument,
    TypeDocumentRefCounter,
    StatutDocument,
    Client,
    Document,
    Projet,
    Entreprise,
    CoordonneBancaire,
    LigneDocument,
    AjoutLigne,
    Entrepot,
    ParametrageDoc,
    ReferenceModelConfig,
    Taxe,
    LigneDocumentTaxe,
    ChampAjoute,
    TicketCaisse,
    TicketCaisseDocumentCommercial,
    TicketCaisseLigne,
    TicketCaisseModePaiement
};
