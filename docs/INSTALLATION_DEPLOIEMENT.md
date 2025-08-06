# Guide d'Installation et de Déploiement

## Prérequis Système

### Environnement de Développement

#### Backend (FastAPI/Python)
- Python 3.12+
- Poetry (gestionnaire de dépendances)
- Base de données en mémoire (pour cette version de démonstration)

#### Frontend (React/TypeScript)
- Node.js 18+
- npm ou yarn
- Navigateur moderne (Chrome, Firefox, Safari, Edge)

### Dépendances Système
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install python3.12 python3-pip nodejs npm git

# Installation de Poetry
curl -sSL https://install.python-poetry.org | python3 -
```

## Installation Locale

### 1. Clonage du Projet
```bash
git clone <repository-url>
cd stock-management-app
```

### 2. Configuration du Backend

#### Installation des dépendances
```bash
cd stock-management-backend
poetry install
```

#### Configuration de l'environnement
```bash
# Créer le fichier .env
cat > .env << EOF
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
EOF
```

#### Démarrage du serveur backend
```bash
poetry run python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Le backend sera accessible sur : http://localhost:8000

### 3. Configuration du Frontend

#### Installation des dépendances
```bash
cd ../stock-management-frontend
npm install
```

#### Configuration de l'environnement
```bash
# Créer le fichier .env
cat > .env << EOF
VITE_API_URL=http://localhost:8000
EOF
```

#### Démarrage du serveur frontend
```bash
npm run dev
```

Le frontend sera accessible sur : http://localhost:5173

## Vérification de l'Installation

### Tests de Connectivité

#### Backend
```bash
# Test de l'API
curl http://localhost:8000/health
# Réponse attendue: {"status": "healthy"}

# Documentation API
# Ouvrir dans le navigateur: http://localhost:8000/docs
```

#### Frontend
```bash
# Vérifier que le serveur de développement fonctionne
curl http://localhost:5173
# Le navigateur doit afficher la page de connexion
```

### Tests Fonctionnels

1. **Connexion** : Utiliser admin@stock.com / admin123
2. **Navigation** : Vérifier l'accès à tous les modules
3. **Création de données** : Ajouter un produit de test
4. **Mouvements** : Créer un mouvement de stock
5. **Rapports** : Générer un rapport

## Déploiement en Production

### Architecture Recommandée

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Load Balancer │    │   Web Server    │    │   Database      │
│   (Nginx)       │◄──►│   (FastAPI)     │◄──►│   (PostgreSQL)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Backup        │
│   (React SPA)   │    │   (API Server)  │    │   (Automated)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Déploiement avec Docker

#### Dockerfile Backend
```dockerfile
FROM python:3.12-slim

WORKDIR /app

COPY pyproject.toml poetry.lock ./
RUN pip install poetry && poetry config virtualenvs.create false
RUN poetry install --no-dev

COPY . .

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Dockerfile Frontend
```dockerfile
FROM node:18-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose
```yaml
version: '3.8'

services:
  backend:
    build: ./stock-management-backend
    ports:
      - "8000:8000"
    environment:
      - SECRET_KEY=${SECRET_KEY}
      - DATABASE_URL=${DATABASE_URL}
    depends_on:
      - database

  frontend:
    build: ./stock-management-frontend
    ports:
      - "80:80"
    environment:
      - VITE_API_URL=http://backend:8000
    depends_on:
      - backend

  database:
    image: postgres:15
    environment:
      - POSTGRES_DB=stockdb
      - POSTGRES_USER=${DB_USER}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### Configuration Nginx

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }

    # API Backend
    location /api/ {
        proxy_pass http://backend:8000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Documentation API
    location /docs {
        proxy_pass http://backend:8000/docs;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Configuration de Production

### Variables d'Environnement

#### Backend (.env)
```bash
# Sécurité
SECRET_KEY=your-very-secure-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Base de données
DATABASE_URL=postgresql://user:password@localhost/stockdb

# CORS
ALLOWED_ORIGINS=https://your-domain.com

# Logging
LOG_LEVEL=INFO
LOG_FILE=/var/log/stock-app/backend.log
```

#### Frontend (.env.production)
```bash
VITE_API_URL=https://your-domain.com
VITE_APP_NAME=Système de Gestion de Stock
VITE_APP_VERSION=1.0.0
```

### Base de Données PostgreSQL

#### Installation
```bash
# Ubuntu/Debian
sudo apt install postgresql postgresql-contrib

# Création de la base
sudo -u postgres createdb stockdb
sudo -u postgres createuser stockuser
sudo -u postgres psql -c "ALTER USER stockuser PASSWORD 'secure_password';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE stockdb TO stockuser;"
```

#### Migration des Données
```bash
# Script de migration depuis la base en mémoire
python scripts/migrate_to_postgres.py
```

### Sécurité

#### SSL/TLS
```bash
# Certificat Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

#### Firewall
```bash
# Configuration UFW
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

#### Sauvegarde Automatique
```bash
#!/bin/bash
# /etc/cron.daily/backup-stock-db

BACKUP_DIR="/var/backups/stock-app"
DATE=$(date +%Y%m%d_%H%M%S)

# Sauvegarde base de données
pg_dump -h localhost -U stockuser stockdb > "$BACKUP_DIR/db_backup_$DATE.sql"

# Compression
gzip "$BACKUP_DIR/db_backup_$DATE.sql"

# Nettoyage (garder 30 jours)
find "$BACKUP_DIR" -name "*.gz" -mtime +30 -delete
```

## Monitoring et Maintenance

### Logs

#### Configuration des Logs
```python
# backend/app/core/logging.py
import logging
from logging.handlers import RotatingFileHandler

def setup_logging():
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            RotatingFileHandler('/var/log/stock-app/app.log', maxBytes=10485760, backupCount=5),
            logging.StreamHandler()
        ]
    )
```

#### Surveillance des Logs
```bash
# Surveillance en temps réel
tail -f /var/log/stock-app/app.log

# Analyse des erreurs
grep "ERROR" /var/log/stock-app/app.log | tail -20
```

### Métriques de Performance

#### Monitoring avec Prometheus
```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'stock-app'
    static_configs:
      - targets: ['localhost:8000']
```

#### Alertes
```yaml
# alerts.yml
groups:
  - name: stock-app
    rules:
      - alert: HighResponseTime
        expr: http_request_duration_seconds > 2
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Temps de réponse élevé détecté"
```

### Maintenance Préventive

#### Script de Maintenance Hebdomadaire
```bash
#!/bin/bash
# /etc/cron.weekly/stock-app-maintenance

# Nettoyage des logs anciens
find /var/log/stock-app -name "*.log.*" -mtime +7 -delete

# Optimisation base de données
sudo -u postgres psql stockdb -c "VACUUM ANALYZE;"

# Vérification espace disque
df -h | grep -E "(/$|/var)" | awk '$5 > 80 {print "ALERT: " $0}'

# Test de connectivité
curl -f http://localhost:8000/health || echo "ALERT: Backend non accessible"
```

## Dépannage

### Problèmes Courants

#### Backend ne démarre pas
```bash
# Vérifier les logs
poetry run python -c "from app.main import app; print('Import OK')"

# Vérifier les dépendances
poetry check

# Vérifier la configuration
cat .env
```

#### Frontend ne se connecte pas au backend
```bash
# Vérifier la configuration
cat .env

# Tester la connectivité
curl http://localhost:8000/health

# Vérifier les CORS
curl -H "Origin: http://localhost:5173" http://localhost:8000/health
```

#### Problèmes de base de données
```bash
# Vérifier la connexion
psql -h localhost -U stockuser -d stockdb -c "SELECT 1;"

# Vérifier les permissions
psql -h localhost -U stockuser -d stockdb -c "\dp"
```

### Contacts Support

- **Support Technique** : support@stock-app.com
- **Urgences** : +33 1 23 45 67 89
- **Documentation** : https://docs.stock-app.com

---

*Ce guide doit être adapté selon votre environnement de déploiement spécifique.*
