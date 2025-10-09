export const cyberSecurityQuestions = [
  {
    question: "Quel indicateur dans un email est le PLUS suspect pour détecter une tentative de phishing ?",
    options: [
      "L'email contient des images",
      "Le nom de domaine de l'expéditeur diffère légèrement du site officiel",
      "L'email est en HTML",
      "Le message est court"
    ],
    correctAnswer: 1,
    order: 1
  },
  {
    question: "Combien de temps faudrait-il à un ordinateur moderne pour craquer un mot de passe de 8 caractères avec minuscules et majuscules ?",
    options: [
      "Quelques secondes",
      "Plusieurs années",
      "Quelques heures",
      "Instantanément"
    ],
    correctAnswer: 2,
    order: 2
  },
  {
    question: "Quelle est la première action à faire si votre système est infecté par un ransomware ?",
    options: [
      "Payer immédiatement la rançon",
      "Redémarrer l'ordinateur en mode sans échec",
      "Déconnecter immédiatement du réseau",
      "Formater le disque dur"
    ],
    correctAnswer: 2,
    order: 3
  },
  {
    question: "Un site affiche 'HTTPS' et un cadenas vert. Est-il nécessairement sûr ?",
    options: [
      "Oui, HTTPS garantit que le site est légitime",
      "Oui, le cadenas prouve l'authenticité du propriétaire",
      "Non, HTTPS chiffre seulement la communication, pas l'identité réelle du site",
      "Non, seuls les sites en HTTP sont sécurisés"
    ],
    correctAnswer: 2,
    order: 4
  },
  {
    question: "Quelle méthode de 2FA est considérée comme la MOINS sécurisée ?",
    options: [
      "Application d'authentification (Google Authenticator, Authy)",
      "Clé de sécurité physique (YubiKey)",
      "SMS sur téléphone mobile",
      "Code de sauvegarde unique"
    ],
    correctAnswer: 2,
    order: 5
  },
  {
    question: "Combien de tentatives par seconde un attaquant peut-il faire lors d'une attaque brute force hors ligne sur un hash MD5 ?",
    options: [
      "Environ 1 000",
      "Environ 10 millions",
      "Plusieurs milliards",
      "Une centaine"
    ],
    correctAnswer: 2,
    order: 6
  },
  {
    question: "Un VPN protège-t-il contre tous les types de tracking en ligne ?",
    options: [
      "Oui, il rend totalement anonyme",
      "Non, les cookies et fingerprinting fonctionnent toujours",
      "Oui, mais seulement avec un VPN payant",
      "Non, seul Tor peut faire ça"
    ],
    correctAnswer: 1,
    order: 7
  },
  {
    question: "Quelle technique les banques légitimes n'utilisent JAMAIS dans leurs emails ?",
    options: [
      "Vous saluer par votre nom complet",
      "Inclure leur logo officiel",
      "Demander de cliquer sur un lien pour 'vérifier votre compte'",
      "Vous envoyer des notifications de transaction"
    ],
    correctAnswer: 2,
    order: 8
  },
  {
    question: "Quel type de malware peut se propager sans action de l'utilisateur ?",
    options: [
      "Ver (Worm)",
      "Trojan (Cheval de Troie)",
      "Spyware",
      "Adware"
    ],
    correctAnswer: 0,
    order: 9
  },
  {
    question: "Quelle est la vulnérabilité des gestionnaires de mots de passe ?",
    options: [
      "Ils stockent tout en clair",
      "Le mot de passe maître devient un point de défaillance unique",
      "Ils ne peuvent pas générer de mots de passe forts",
      "Ils ne fonctionnent pas avec l'authentification à deux facteurs"
    ],
    correctAnswer: 1,
    order: 10
  },
  {
    question: "Quelle est la capacité maximale typique d'une attaque DDoS moderne enregistrée en 2023 ?",
    options: [
      "10 Gbps",
      "100 Gbps",
      "Plus de 1 Tbps",
      "500 Mbps"
    ],
    correctAnswer: 2,
    order: 11
  },
  {
    question: "Pourquoi une vulnérabilité 'Zero-day' est-elle particulièrement dangereuse ?",
    options: [
      "Elle ne peut jamais être corrigée",
      "Les attaquants l'exploitent avant qu'un patch existe",
      "Elle affecte tous les systèmes d'exploitation",
      "Elle est gratuite sur le dark web"
    ],
    correctAnswer: 1,
    order: 12
  },
  {
    question: "Quelle technique de social engineering consiste à suivre quelqu'un dans un bâtiment sécurisé ?",
    options: [
      "Phishing",
      "Pretexting",
      "Tailgating",
      "Baiting"
    ],
    correctAnswer: 2,
    order: 13
  },
  {
    question: "Un pare-feu Windows Defender activé protège-t-il contre les attaques internes (lateral movement) ?",
    options: [
      "Oui, complètement",
      "Non, il bloque uniquement le trafic externe",
      "Partiellement, selon la configuration des règles",
      "Seulement si combiné avec un antivirus"
    ],
    correctAnswer: 2,
    order: 14
  },
  {
    question: "Quelle injection SQL permet de contourner une authentification basique ?",
    options: [
      "SELECT * FROM users",
      "DROP TABLE users;",
      "' OR '1'='1' --",
      "UPDATE users SET admin=1"
    ],
    correctAnswer: 2,
    order: 15
  },
  {
    question: "Quel pourcentage des cyberattaques exploitent des vulnérabilités pour lesquelles un patch existe déjà ?",
    options: [
      "Environ 20%",
      "Environ 40%",
      "Environ 60%",
      "Environ 90%"
    ],
    correctAnswer: 2,
    order: 16
  },
  {
    question: "Que vérifie réellement un certificat SSL/TLS ?",
    options: [
      "Que le site web est sûr et sans virus",
      "L'identité du propriétaire du domaine et le chiffrement",
      "Que vos données ne seront jamais volées",
      "La vitesse de connexion au serveur"
    ],
    correctAnswer: 1,
    order: 17
  },
  {
    question: "Quelle proportion d'Internet représente approximativement le Dark Web ?",
    options: [
      "50%",
      "25%",
      "Moins de 1%",
      "10%"
    ],
    correctAnswer: 2,
    order: 18
  },
  {
    question: "Quel pourcentage des entreprises qui paient une rançon récupèrent réellement toutes leurs données ?",
    options: [
      "100%",
      "80%",
      "Moins de 50%",
      "65%"
    ],
    correctAnswer: 2,
    order: 19
  },
  {
    question: "Dans quel cas le chiffrement E2E peut-il être compromis ?",
    options: [
      "Jamais, c'est impossible",
      "Si l'appareil de l'utilisateur est compromis (malware, keylogger)",
      "Si le serveur est hacké",
      "Uniquement avec une autorisation judiciaire"
    ],
    correctAnswer: 1,
    order: 20
  },
  {
    question: "Quel protocole permet d'établir une connexion sécurisée entre un client et un serveur VPN ?",
    options: [
      "HTTP",
      "FTP",
      "OpenVPN ou WireGuard",
      "SMTP"
    ],
    correctAnswer: 2,
    order: 21
  },
  {
    question: "Combien de bits contient une clé de chiffrement AES-256 ?",
    options: [
      "128 bits",
      "256 bits",
      "512 bits",
      "1024 bits"
    ],
    correctAnswer: 1,
    order: 22
  },
  {
    question: "Quelle est la principale faiblesse du protocole WEP pour les réseaux WiFi ?",
    options: [
      "Il est trop lent",
      "Il peut être cracké en quelques minutes avec les bons outils",
      "Il ne fonctionne pas avec les smartphones",
      "Il consomme trop d'énergie"
    ],
    correctAnswer: 1,
    order: 23
  },
  {
    question: "Qu'est-ce qu'un 'honeypot' en cybersécurité ?",
    options: [
      "Un type de malware sucré",
      "Un système piège conçu pour attirer et détecter les attaquants",
      "Un gestionnaire de mots de passe",
      "Un protocole de chiffrement"
    ],
    correctAnswer: 1,
    order: 24
  },
  {
    question: "Quelle attaque consiste à intercepter la communication entre deux parties ?",
    options: [
      "Phishing",
      "DDoS",
      "Man-in-the-Middle (MITM)",
      "Brute Force"
    ],
    correctAnswer: 2,
    order: 25
  },
  {
    question: "Quel port TCP est utilisé par défaut pour les connexions HTTPS ?",
    options: [
      "80",
      "443",
      "8080",
      "21"
    ],
    correctAnswer: 1,
    order: 26
  },
  {
    question: "Qu'est-ce que le 'privilege escalation' ?",
    options: [
      "Augmenter la vitesse d'un processeur",
      "Obtenir des droits d'accès supérieurs dans un système",
      "Améliorer les performances réseau",
      "Installer plusieurs antivirus"
    ],
    correctAnswer: 1,
    order: 27
  },
  {
    question: "Quelle technique utilise des caractères spéciaux pour exploiter une commande système ?",
    options: [
      "Buffer Overflow",
      "SQL Injection",
      "Command Injection",
      "Cross-Site Scripting"
    ],
    correctAnswer: 2,
    order: 28
  },
  {
    question: "Combien de temps faut-il garder des logs de sécurité selon les bonnes pratiques ?",
    options: [
      "1 semaine",
      "1 mois",
      "Au minimum 6 mois à 1 an",
      "Pas besoin de les garder"
    ],
    correctAnswer: 2,
    order: 29
  },
  {
    question: "Qu'est-ce qu'une attaque par force brute distribuée (Distributed Brute Force) ?",
    options: [
      "Une attaque depuis plusieurs machines pour éviter la détection",
      "Un virus qui se propage rapidement",
      "Un type de ransomware",
      "Une technique de phishing avancée"
    ],
    correctAnswer: 0,
    order: 30
  }
]
