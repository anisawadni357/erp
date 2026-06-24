/**
 * Interfaces TypeScript pour le module Trésorerie
 * Ces interfaces correspondent aux modèles Sequelize
 */

export interface Tresorerie {
    id?: number;
    date_operation: string;
    type_operation: 'depense' | 'recette' | 'remise_banque' | 'operation_manuelle';
    type_paiement: 'debit' | 'credit';
    montant: string;
    montant_ttc?: string;
    categorie_id?: number;
    categorie?: CategorieTresorerie;
    methode_paiement: 'espece' | 'cheque' | 'virement' | 'traite';

    document_id?: number;
    document_reference?: string;
    document_type?: string;

    solde_primaire?: string;
    solde_secondaire?: string;
    solde_type?: 'primaire' | 'secondaire';
    numero_cheque?: string;
    numero_traite?: string;
    date_echeance?: string;
    porteur?: string;
    banque_id?: number;
    banque?: any; // Référence vers parametre.banques
    compte_bancaire_id?: number;
    compte_bancaire?: any;
    informations_virement?: string;
    remise_banque_id?: number;
    remise_banque?: RemiseBanque;
    numero_remise?: string;
    date_banque?: string;
    note?: string;
    description?: string;
    user_id: number;
    station_id: number;
    statut: 'actif' | 'annule' | 'valide';
    created_at?: string;
    updated_at?: string;
}

export interface SoldeTresorerie {
    id?: number;
    /** Libellé libre (ex. primaire, secondaire, identifiant métier), max 50 car. */
    type_solde: string;
    montant_total: string;
    montant_retenue: string;
    montant_traites: string;
    montant_cheques: string;
    montant_espece: string;
    station_id: number;
    user_id: number;
    date_derniere_maj?: string;
    dernier_mouvement_id?: number; // Stocker l'ID de la dernière transaction qui a modifié ce solde
    created_at?: string;
    updated_at?: string;
}

export interface CategorieTresorerie {
    id?: number;
    nom: string;
    description?: string;
    code?: string;
    type_categorie: 'depense' | 'recette' | 'les_deux';
    station_id: number;
    user_id: number;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface RemiseBanque {
    id?: number;
    numero_remise: string;
    date_remise: string;
    date_banque: string;
    montant_total: string;
    type_remise: 'traites' | 'cheque' | 'espece';
    compte_bancaire_id: number;
    compte_bancaire?: any;
    banque_id: number;
    banque?: any; // Référence vers parametre.banques
    nom_compte?: string;
    nom_banque?: string;
    code_bancaire?: string;
    iban?: string;
    statut: 'en_attente' | 'valide' | 'rejete' | 'annule'; // valide = reçu par banque
    note?: string;
    station_id: number;
    user_id: number;
    lignes?: RemiseBanqueLigne[];
    created_at?: string;
    updated_at?: string;
}

export interface RemiseBanqueLigne {
    id?: number;
    remise_banque_id: number;
    tresorerie_id?: number;
    type_ligne: 'cheque' | 'traite' | 'espece';
    numero?: string;
    montant: string;
    date_echeance?: string;
    porteur?: string;
    statut: 'en_attente' | 'valide' | 'rejete';
    date_rejet?: string;
    motif_rejet?: string; // Si un chèque revient impayé
    created_at?: string;
    updated_at?: string;
}

export interface HistoriqueSolde {
    id?: number;
    tresorerie_id: number;
    solde_tresorerie_id?: number;
    type_solde: string;
    solde_avant: string;
    solde_apres: string;
    montant_mouvement: string;
    type_mouvement: 'debit' | 'credit';
    created_at?: string;
}

