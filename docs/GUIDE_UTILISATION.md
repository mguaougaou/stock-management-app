# Guide d'Utilisation - Système de Gestion de Stock

## Table des Matières

1. [Vue d'ensemble](#vue-densemble)
2. [Authentification et Rôles](#authentification-et-rôles)
3. [Tableau de Bord](#tableau-de-bord)
4. [Gestion des Produits](#gestion-des-produits)
5. [Mouvements de Stock](#mouvements-de-stock)
6. [Rapports et Analyses](#rapports-et-analyses)
7. [Audit et Conformité](#audit-et-conformité)
8. [Gestion des Utilisateurs](#gestion-des-utilisateurs)
9. [Contrôles Internes](#contrôles-internes)
10. [Procédures Opérationnelles](#procédures-opérationnelles)

## Vue d'ensemble

Le Système de Gestion de Stock est une application web complète conçue pour gérer l'inventaire avec des contrôles internes robustes. L'application respecte les meilleures pratiques de contrôle interne incluant la séparation des tâches, les workflows d'approbation, et la traçabilité complète.

### Fonctionnalités Principales

- **Gestion d'inventaire** : Suivi en temps réel des stocks
- **Contrôles internes** : Séparation des tâches et workflows d'approbation
- **Traçabilité complète** : Journal d'audit de toutes les opérations
- **Rapports automatisés** : Analyses et tableaux de bord
- **Gestion des utilisateurs** : Contrôle d'accès basé sur les rôles

## Authentification et Rôles

### Comptes de Démonstration

| Rôle | Email | Mot de passe | Permissions |
|------|-------|--------------|-------------|
| **Administrateur** | admin@stock.com | admin123 | Accès complet au système |
| **Gestionnaire** | manager@stock.com | manager123 | Approbation et supervision |
| **Opérateur** | operator@stock.com | operator123 | Opérations quotidiennes |
| **Auditeur** | auditor@stock.com | auditor123 | Consultation et audit |

### Matrice des Permissions

#### Administrateur
- ✅ Gestion complète du système
- ✅ Gestion des utilisateurs
- ✅ Configuration système
- ✅ Accès à tous les modules
- ✅ Rapports et audit complets

#### Gestionnaire
- ✅ Approbation des mouvements de stock
- ✅ Gestion des produits
- ✅ Accès aux rapports
- ✅ Consultation de l'audit
- ❌ Gestion des utilisateurs

#### Opérateur
- ✅ Création de mouvements de stock
- ✅ Consultation des produits
- ✅ Saisie des données
- ❌ Approbation des mouvements
- ❌ Modification des produits

#### Auditeur
- ✅ Accès en lecture seule
- ✅ Consultation de l'audit
- ✅ Rapports de conformité
- ✅ Analyse des contrôles
- ❌ Modification des données

## Tableau de Bord

Le tableau de bord fournit une vue d'ensemble en temps réel de l'état du stock :

### Indicateurs Clés
- **Valeur totale de l'inventaire** : Valeur monétaire totale
- **Produits actifs** : Nombre de références en stock
- **Alertes de stock** : Produits sous le seuil minimum
- **Mouvements récents** : Activité des derniers jours

### Graphiques et Analyses
- **Évolution des mouvements** : Tendances sur 14 jours
- **Statuts de stock** : Répartition par catégorie
- **Niveaux de stock détaillés** : État actuel par produit

## Gestion des Produits

### Création d'un Produit

1. Accéder à la section "Produits"
2. Cliquer sur "Nouveau Produit"
3. Remplir les informations obligatoires :
   - Nom du produit
   - Description
   - SKU (code produit unique)
   - Catégorie
   - Emplacement
   - Quantité initiale
   - Seuil minimum
   - Prix unitaire

### Modification d'un Produit

1. Localiser le produit dans la liste
2. Cliquer sur l'icône de modification
3. Modifier les champs nécessaires
4. Sauvegarder les modifications

**Note** : Seuls les Administrateurs et Gestionnaires peuvent modifier les produits.

### Recherche et Filtrage

- **Recherche textuelle** : Par nom ou SKU
- **Filtrage par catégorie** : Sélection dans la liste déroulante
- **Filtrage par emplacement** : Selon l'emplacement de stockage

## Mouvements de Stock

### Types de Mouvements

1. **Entrée** : Réception de marchandises
2. **Sortie** : Expédition ou consommation
3. **Transfert** : Déplacement entre emplacements
4. **Ajustement** : Correction d'inventaire

### Création d'un Mouvement

1. Accéder à "Mouvements de Stock"
2. Cliquer sur "Nouveau Mouvement"
3. Sélectionner :
   - Produit concerné
   - Type de mouvement
   - Quantité
   - Prix unitaire (si applicable)
   - Emplacements (pour les transferts)
   - Référence (bon de commande, facture)
   - Motif du mouvement

### Workflow d'Approbation

#### Mouvements Nécessitant une Approbation
- Sorties supérieures à 10 unités
- Ajustements d'inventaire
- Transferts entre emplacements

#### Processus d'Approbation
1. L'opérateur crée le mouvement (statut : "En attente")
2. Le gestionnaire/administrateur reçoit une notification
3. Révision et approbation/rejet du mouvement
4. Mise à jour automatique des stocks (si approuvé)

## Rapports et Analyses

### Rapports Disponibles

#### Tableau de Bord Exécutif
- Valeur totale de l'inventaire
- Nombre de produits actifs
- Alertes de stock bas
- Activité récente

#### Analyse des Mouvements
- Évolution sur 14 jours
- Répartition par type de mouvement
- Tendances par produit

#### Rapports de Stock
- Niveaux actuels par produit
- Produits en rupture
- Produits en surstock

### Export des Données

1. Sélectionner la période d'analyse
2. Cliquer sur "Exporter"
3. Télécharger le fichier Excel/PDF

## Audit et Conformité

### Score de Conformité

Le système calcule automatiquement un score de conformité basé sur :

- **Séparation des tâches** : Respect des rôles définis
- **Workflows d'approbation** : Utilisation des processus d'approbation
- **Piste d'audit** : Complétude du journal d'audit
- **Contrôles d'accès** : Respect des permissions

### Journal d'Audit

Toutes les actions sont automatiquement enregistrées :

- **Connexions/déconnexions** des utilisateurs
- **Création/modification/suppression** de données
- **Approbations/rejets** de mouvements
- **Accès aux rapports** sensibles

### Filtrage des Logs d'Audit

- **Par période** : 7, 30, ou 90 derniers jours
- **Par action** : Type d'opération
- **Par entité** : Utilisateurs, produits, mouvements

## Gestion des Utilisateurs

### Création d'un Utilisateur

1. Accéder à "Gestion des Utilisateurs"
2. Cliquer sur "Nouvel Utilisateur"
3. Remplir les informations :
   - Nom complet
   - Adresse email
   - Rôle (Admin/Gestionnaire/Opérateur/Auditeur)
   - Mot de passe initial

### Modification des Permissions

1. Localiser l'utilisateur
2. Cliquer sur "Modifier"
3. Ajuster le rôle et les permissions
4. Sauvegarder les modifications

**Important** : Seuls les Administrateurs peuvent gérer les utilisateurs.

## Contrôles Internes

### Principe de Séparation des Tâches

Le système applique automatiquement la séparation des tâches :

- **Création** : Opérateurs créent les mouvements
- **Approbation** : Gestionnaires approuvent les mouvements
- **Audit** : Auditeurs contrôlent les opérations
- **Administration** : Administrateurs gèrent le système

### Contrôles Automatiques

#### Validation des Données
- Vérification des quantités disponibles
- Validation des prix unitaires
- Contrôle de cohérence des emplacements

#### Alertes Automatiques
- Stock minimum atteint
- Mouvements en attente d'approbation
- Écarts d'inventaire détectés

#### Traçabilité
- Horodatage de toutes les opérations
- Identification de l'utilisateur responsable
- Conservation de l'historique des modifications

## Procédures Opérationnelles

### Procédure de Réception de Marchandises

1. **Réception physique** des marchandises
2. **Vérification** contre le bon de commande
3. **Création d'un mouvement d'entrée** dans le système
4. **Saisie des informations** :
   - Référence du bon de livraison
   - Quantités reçues
   - État des marchandises
5. **Validation** par le gestionnaire si nécessaire

### Procédure d'Expédition

1. **Préparation** de la commande client
2. **Création d'un mouvement de sortie**
3. **Vérification** des quantités disponibles
4. **Approbation** par le gestionnaire (si seuil dépassé)
5. **Mise à jour automatique** des stocks
6. **Génération** du bon de sortie

### Procédure d'Inventaire Physique

1. **Planification** de l'inventaire
2. **Comptage physique** des stocks
3. **Comparaison** avec les données système
4. **Création d'ajustements** pour les écarts
5. **Approbation** des ajustements par le gestionnaire
6. **Analyse** des écarts et actions correctives

### Procédure de Contrôle Mensuel

1. **Génération** des rapports mensuels
2. **Analyse** des mouvements anormaux
3. **Vérification** du score de conformité
4. **Révision** des alertes de stock
5. **Documentation** des actions correctives
6. **Archivage** des rapports

### Procédure de Sauvegarde

1. **Sauvegarde quotidienne** automatique des données
2. **Vérification** de l'intégrité des sauvegardes
3. **Test de restauration** mensuel
4. **Archivage** des sauvegardes anciennes

## Bonnes Pratiques

### Sécurité

- **Changement régulier** des mots de passe
- **Déconnexion** après utilisation
- **Signalement** des activités suspectes
- **Formation** continue sur la sécurité

### Qualité des Données

- **Saisie précise** des informations
- **Vérification** avant validation
- **Documentation** des motifs de mouvement
- **Mise à jour régulière** des informations produits

### Conformité

- **Respect** des procédures établies
- **Documentation** de toutes les exceptions
- **Formation** continue du personnel
- **Révision périodique** des contrôles

## Support et Maintenance

### Contacts Support

- **Support technique** : support@stock.com
- **Formation utilisateurs** : formation@stock.com
- **Questions conformité** : audit@stock.com

### Maintenance Préventive

- **Mise à jour** mensuelle du système
- **Vérification** des performances
- **Nettoyage** des données obsolètes
- **Test** des procédures de sauvegarde

---

*Ce guide doit être consulté régulièrement et mis à jour selon les évolutions du système et des procédures.*
