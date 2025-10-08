# 🔐 Cyber Quiz - Plateforme Interactive de Cybersécurité

Application de quiz interactif en temps réel pour des conférences sur la cybersécurité, construite avec Nuxt 3, TypeORM et MariaDB.

## 🎯 Fonctionnalités

### Pour les Administrateurs
- ✅ Créer et gérer des sessions de quiz
- ✅ Générer des QR codes pour que les participants rejoignent
- ✅ Afficher les questions en temps réel sur grand écran
- ✅ Contrôler le flux du quiz (démarrer, passer aux questions suivantes, terminer)
- ✅ Voir le nombre de participants en temps réel

### Pour les Participants
- ✅ S'inscrire/Se connecter facilement
- ✅ Rejoindre une session via QR code ou code manuel
- ✅ Répondre aux 20 questions de cybersécurité depuis leur téléphone
- ✅ Interface mobile optimisée (télécommande)
- ✅ Recevoir un certificat PDF "Vous êtes hacker" par email après le quiz

### Caractéristiques Techniques
- ✅ 20 questions de cybersécurité pour adultes
- ✅ Authentification requise pour accéder au questionnaire
- ✅ Mots de passe stockés en clair (comme demandé, pour une démo)
- ✅ Base de données MariaDB avec TypeORM
- ✅ Génération automatique de PDF personnalisés
- ✅ Envoi d'emails avec certificats
- ✅ Design moderne avec Tailwind CSS

## 📋 Prérequis

- Node.js 18+
- MariaDB/MySQL
- Un serveur SMTP (Gmail, etc.) pour l'envoi d'emails

## 🚀 Installation

### 1. Cloner le projet et installer les dépendances

```bash
cd formulairecybernuxt
npm install
```

### 2. Configurer la base de données

Créez une base de données MariaDB :

```sql
CREATE DATABASE cyber_quiz CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Configurer les variables d'environnement

Copiez le fichier `.env.example` vers `.env` et modifiez les valeurs :

```bash
cp .env.example .env
```

Éditez `.env` :

```env
# Base de données MariaDB
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=votre_mot_de_passe
DB_NAME=cyber_quiz

# Configuration de l'application
BASE_URL=http://localhost:3001

# Configuration SMTP pour l'envoi d'emails
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=votre-email@gmail.com
SMTP_PASS=votre-mot-de-passe-app
SMTP_FROM=noreply@cyberquiz.com
```

**Note pour Gmail :** Utilisez un "mot de passe d'application" et non votre mot de passe Gmail habituel.

### 4. Démarrer l'application

```bash
npm run dev
```

L'application sera accessible sur http://localhost:3001

Au premier démarrage, TypeORM créera automatiquement les tables et ajoutera les 20 questions de cybersécurité.

## 📱 Utilisation

### Pour l'Administrateur

1. Allez sur http://localhost:3001
2. Cliquez sur "Inscription"
3. Cochez "Je suis administrateur"
4. Créez votre compte
5. Vous serez redirigé vers `/admin`
6. Créez une nouvelle session
7. Cliquez sur "QR Code" pour afficher le QR code
8. Cliquez sur "Gérer" pour contrôler le quiz
9. Démarrez la session quand les participants sont prêts
10. Naviguez entre les questions avec les boutons

### Pour les Participants

**Via QR Code :**
1. Scannez le QR code affiché par l'admin
2. Inscrivez-vous/Connectez-vous
3. Vous rejoignez automatiquement la session

**Via Code Manuel :**
1. Allez sur http://localhost:3001
2. Inscrivez-vous/Connectez-vous
3. Entrez le code de session (6 caractères)
4. Cliquez sur "Rejoindre"

**Pendant le Quiz :**
1. Attendez que l'admin démarre la session
2. Répondez aux questions sur votre téléphone
3. Voyez instantanément si votre réponse est correcte
4. À la fin, demandez votre certificat par email

## 🎓 Les 20 Questions de Cybersécurité

Le quiz comprend 20 questions couvrant :
- Phishing et ingénierie sociale
- Mots de passe et authentification
- Malwares et ransomwares
- Protocoles de sécurité (HTTPS, SSL, VPN)
- Attaques courantes (DDoS, SQL injection, brute force)
- Bonnes pratiques de sécurité

## 🏗️ Architecture

```
formulairecybernuxt/
├── server/
│   ├── api/              # API endpoints
│   │   ├── auth/         # Authentification
│   │   ├── sessions/     # Gestion des sessions
│   │   ├── questions/    # Questions
│   │   ├── answers/      # Réponses
│   │   └── certificate/  # Génération de certificats
│   ├── db/               # Configuration TypeORM
│   ├── entities/         # Entités TypeORM
│   ├── data/             # Données (questions)
│   └── plugins/          # Plugins Nitro
├── pages/
│   ├── index.vue         # Page d'accueil / Inscription
│   ├── dashboard.vue     # Dashboard utilisateur
│   ├── quiz/[id].vue     # Interface de quiz
│   ├── join/[code].vue   # Rejoindre via QR code
│   └── admin/            # Pages admin
├── composables/          # Composables Vue
├── middleware/           # Middlewares Nuxt
└── assets/               # CSS et assets
```

## 📊 Base de Données

### Tables
- **users** : Utilisateurs (admin ou user)
- **sessions** : Sessions de quiz
- **session_participants** : Participants dans les sessions
- **questions** : Les 20 questions de cybersécurité
- **answers** : Réponses des participants

## 🎨 Design

L'interface utilise un thème cyberpunk avec :
- Palette de couleurs : noir, bleu marine, violet, vert néon
- Police monospace pour le style hacker
- Design responsive pour mobile et desktop
- Animations et transitions fluides

## 🔒 Sécurité

⚠️ **ATTENTION** : Cette application est conçue pour une démonstration/conférence.

**Limitations de sécurité (par design) :**
- Les mots de passe sont stockés en clair
- Pas de validation CSRF
- Session simple basée sur cookies

**Pour une utilisation en production, il faudrait :**
- Hasher les mots de passe (bcrypt)
- Ajouter JWT ou sessions sécurisées
- Implémenter HTTPS
- Ajouter rate limiting
- Valider et sanitizer toutes les entrées

## 📧 Configuration Email

Pour Gmail :
1. Activez la validation en 2 étapes
2. Créez un "mot de passe d'application" : https://myaccount.google.com/apppasswords
3. Utilisez ce mot de passe dans `.env`

Pour d'autres services SMTP, ajustez les paramètres dans `.env`.

## 🐛 Dépannage

**Erreur de connexion à la base de données :**
- Vérifiez que MariaDB est démarré
- Vérifiez les credentials dans `.env`
- Assurez-vous que la base de données existe

**Erreur d'envoi d'email :**
- Vérifiez les paramètres SMTP dans `.env`
- Pour Gmail, utilisez un mot de passe d'application

**Les questions ne s'affichent pas :**
- Vérifiez que le plugin de base de données a bien initialisé les questions
- Consultez les logs du serveur

## 📝 License

Projet de démonstration pour conférence sur la cybersécurité.

## 👨‍💻 Auteur

Créé avec Claude Code pour une conférence interactive sur la cybersécurité.
