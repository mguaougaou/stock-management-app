# Système de Gestion de Stock avec Contrôles Internes

Une application web complète de gestion d'inventaire avec des contrôles internes robustes, développée avec React/TypeScript et FastAPI/Python.

## 🎯 Fonctionnalités Principales

### Gestion d'Inventaire
- ✅ Suivi en temps réel des stocks
- ✅ Gestion des produits et catégories
- ✅ Mouvements de stock (entrées, sorties, transferts, ajustements)
- ✅ Alertes de stock minimum
- ✅ Gestion multi-emplacements

### Contrôles Internes
- ✅ Séparation des tâches par rôles
- ✅ Workflows d'approbation configurables
- ✅ Traçabilité complète (audit trail)
- ✅ Score de conformité automatique
- ✅ Détection d'anomalies

### Rapports et Analyses
- ✅ Tableaux de bord interactifs
- ✅ Analyses de tendances
- ✅ Rapports de conformité
- ✅ Export des données
- ✅ Indicateurs de performance

### Sécurité et Accès
- ✅ Authentification JWT
- ✅ Contrôle d'accès basé sur les rôles (RBAC)
- ✅ Chiffrement des données sensibles
- ✅ Logs de sécurité

## 🏗️ Architecture Technique

### Backend (FastAPI/Python)
- **Framework** : FastAPI 0.104+
- **Base de données** : En mémoire (SQLite pour production)
- **Authentification** : JWT avec bcrypt
- **Documentation** : OpenAPI/Swagger automatique
- **Validation** : Pydantic schemas

### Frontend (React/TypeScript)
- **Framework** : React 18 avec TypeScript
- **UI Components** : shadcn/ui + Tailwind CSS
- **State Management** : React Context + Hooks
- **Routing** : React Router v6
- **Charts** : Recharts
- **HTTP Client** : Axios

## 🚀 Installation Rapide

### Prérequis
- Python 3.12+
- Node.js 18+
- Poetry (pour Python)
- npm ou yarn

### 1. Cloner le projet
```bash
git clone <repository-url>
cd stock-management-app
```

### 2. Backend
```bash
cd stock-management-backend
poetry install
poetry run python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Frontend
```bash
cd stock-management-frontend
npm install
npm run dev
```

### 4. Accès à l'application
- **Frontend** : http://localhost:5173
- **Backend API** : http://localhost:8000
- **Documentation API** : http://localhost:8000/docs

## 👥 Comptes de Démonstration

| Rôle | Email | Mot de passe | Permissions |
|------|-------|--------------|-------------|
| **Administrateur** | admin@stock.com | admin123 | Accès complet |
| **Gestionnaire** | manager@stock.com | manager123 | Approbation et supervision |
| **Opérateur** | operator@stock.com | operator123 | Opérations quotidiennes |
| **Auditeur** | auditor@stock.com | auditor123 | Consultation et audit |

## 📊 Contrôles Internes Implémentés

### Environnement de Contrôle
- **Séparation des tâches** : 4 rôles distincts avec permissions spécifiques
- **Politiques de sécurité** : Authentification forte et sessions sécurisées
- **Formation** : Documentation complète et guides utilisateur

### Évaluation des Risques
- **Identification automatique** : Détection des transactions à risque
- **Seuils configurables** : Alertes basées sur des règles métier
- **Matrice des risques** : Classification et priorisation

### Activités de Contrôle
- **Contrôles préventifs** : Validation des données en temps réel
- **Contrôles détectifs** : Rapports d'exception et analyses d'écarts
- **Workflows d'approbation** : Processus hiérarchique obligatoire

### Information et Communication
- **Traçabilité complète** : Chaque action est enregistrée
- **Rapports automatisés** : Génération programmée
- **Alertes en temps réel** : Notifications des événements critiques

### Surveillance
- **Monitoring continu** : Indicateurs de performance en temps réel
- **Score de conformité** : Évaluation automatique (75%+ requis)
- **Audits périodiques** : Révision des contrôles et procédures

## 📈 Indicateurs de Performance

### Métriques Opérationnelles
- **Valeur totale de l'inventaire** : 26,999.60 €
- **Produits actifs** : 2 références
- **Mouvements traités** : Suivi en temps réel
- **Temps d'approbation moyen** : <24h

### Métriques de Conformité
- **Score de conformité global** : 75.0%
- **Contrôles conformes** : 3/4
- **Séparation des tâches** : ✅ Conforme
- **Workflows d'approbation** : ✅ Conforme
- **Piste d'audit** : ⚠️ Attention requise
- **Contrôles d'accès** : ✅ Conforme

## 📚 Documentation

### Guides Utilisateur
- [Guide d'Utilisation Complet](docs/GUIDE_UTILISATION.md)
- [Procédures de Contrôle Interne](docs/PROCEDURES_CONTROLE_INTERNE.md)
- [Installation et Déploiement](docs/INSTALLATION_DEPLOIEMENT.md)

### Documentation Technique
- **API Documentation** : http://localhost:8000/docs
- **Architecture** : Diagrammes dans `/docs/architecture/`
- **Tests** : Procédures de test dans `/docs/testing/`

## 🔧 Développement

### Structure du Projet
```
stock-management-app/
├── stock-management-backend/     # API FastAPI
│   ├── app/
│   │   ├── api/                 # Endpoints API
│   │   ├── core/                # Configuration et sécurité
│   │   ├── schemas/             # Modèles Pydantic
│   │   └── main.py              # Point d'entrée
│   └── pyproject.toml
├── stock-management-frontend/    # Application React
│   ├── src/
│   │   ├── components/          # Composants UI
│   │   ├── contexts/            # Contextes React
│   │   ├── pages/               # Pages de l'application
│   │   └── services/            # Services API
│   └── package.json
└── docs/                        # Documentation
```

### Scripts de Développement

#### Backend
```bash
# Démarrage en mode développement
poetry run python -m uvicorn app.main:app --reload

# Tests
poetry run pytest

# Linting
poetry run black app/
poetry run isort app/
```

#### Frontend
```bash
# Démarrage en mode développement
npm run dev

# Build de production
npm run build

# Tests
npm run test

# Linting
npm run lint
```

## 🚀 Déploiement

### Environnement de Production
- **Backend** : Serveur ASGI (Uvicorn/Gunicorn)
- **Frontend** : Serveur web statique (Nginx)
- **Base de données** : PostgreSQL recommandé
- **Reverse Proxy** : Nginx avec SSL/TLS

### Docker
```bash
# Build et démarrage avec Docker Compose
docker-compose up -d

# Accès à l'application
# Frontend: http://localhost
# Backend: http://localhost/api
```

## 🔒 Sécurité

### Mesures Implémentées
- **Authentification JWT** avec expiration
- **Hachage des mots de passe** avec bcrypt
- **Validation des entrées** avec Pydantic
- **CORS configuré** pour les domaines autorisés
- **Logs de sécurité** pour toutes les actions

### Recommandations Production
- Utiliser HTTPS uniquement
- Configurer un WAF (Web Application Firewall)
- Mettre en place une surveillance des logs
- Effectuer des audits de sécurité réguliers

## 📞 Support

### Contacts
- **Support Technique** : support@stock-app.com
- **Formation** : formation@stock-app.com
- **Conformité** : audit@stock-app.com

### Ressources
- **Documentation** : https://docs.stock-app.com
- **Tutoriels** : https://learn.stock-app.com
- **FAQ** : https://help.stock-app.com

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 🤝 Contribution

Les contributions sont les bienvenues ! Veuillez consulter le guide [CONTRIBUTING.md](CONTRIBUTING.md) pour les détails.

---

**Développé avec ❤️ pour une gestion de stock efficace et conforme**
