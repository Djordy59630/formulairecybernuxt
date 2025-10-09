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
    question: "Quelle est la vulnérabilité des gestionnaires de mots de passe ?",
    options: [
      "Ils stockent tout en clair",
      "Le mot de passe maître devient un point de défaillance unique",
      "Ils ne peuvent pas générer de mots de passe forts",
      "Ils ne fonctionnent pas avec l'authentification à deux facteurs"
    ],
    correctAnswer: 1,
    order: 9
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
    order: 10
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
    order: 11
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
    order: 12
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
    order: 13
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
    order: 14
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
    order: 15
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
    order: 16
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
    order: 17
  },
  {
    question: "Votre collègue vous demande votre mot de passe par email. Comment réagissez-vous ?",
    options: [
      "Je lui donne si c'est pour le travail",
      "Je refuse catégoriquement et signale l'incident",
      "Je lui donne mais lui demande de le changer après",
      "Je lui envoie par SMS plutôt que par email"
    ],
    correctAnswer: 1,
    order: 18
  },
  {
    question: "Vous trouvez une clé USB dans le parking de votre entreprise. Que faites-vous ?",
    options: [
      "Je la branche sur mon ordinateur pour voir à qui elle appartient",
      "Je la ramène à la sécurité sans la brancher",
      "Je la garde pour mon usage personnel",
      "Je la jette directement à la poubelle"
    ],
    correctAnswer: 1,
    order: 19
  },
  {
    question: "Vous êtes dans un café avec WiFi gratuit. Devriez-vous consulter votre compte bancaire ?",
    options: [
      "Oui, si le WiFi a un cadenas",
      "Oui, en navigation privée",
      "Non, jamais sur un réseau WiFi public sans VPN",
      "Oui, si j'utilise Chrome"
    ],
    correctAnswer: 2,
    order: 20
  },
  {
    question: "Quelqu'un vous envoie un fichier pdf par email. Quelle est votre réaction ?",
    options: [
      "Je l'ouvre pour voir ce que c'est",
      "Je le supprime immédiatement sans l'ouvrir",
      "Je le scanne avec mon antivirus puis je l'ouvre",
      "Je le renomme en .txt pour le lire"
    ],
    correctAnswer: 1,
    order: 21
  },
  {
    question: "Vous devez partager un mot de passe temporaire avec un collègue. Comment procédez-vous ?",
    options: [
      "Je l'envoie par email",
      "Je l'écris sur un post-it",
      "Je le dis oralement ou via un outil de partage sécurisé qui s'autodétruit",
      "Je le mets dans le chat d'équipe"
    ],
    correctAnswer: 2,
    order: 22
  },
  {
    question: "Vous quittez votre bureau pour déjeuner. Que faites-vous de votre ordinateur ?",
    options: [
      "Je le laisse allumé, personne ne viendra",
      "Je verrouille ma session (Win+L ou Cmd+Ctrl+Q)",
      "Je ferme juste l'écran",
      "J'éteins complètement l'ordinateur"
    ],
    correctAnswer: 1,
    order: 23
  },
  {
    question: "Vous recevez un appel de quelqu'un se présentant comme 'le support technique Microsoft'. Que faites-vous ?",
    options: [
      "Je suis ses instructions pour 'réparer' mon PC",
      "Je raccroche immédiatement, Microsoft n'appelle jamais les particuliers",
      "Je lui donne accès à distance à mon ordinateur",
      "Je lui donne ma carte bancaire pour le service"
    ],
    correctAnswer: 1,
    order: 24
  },
  {
    question: "Quelle est la meilleure façon de créer un mot de passe que vous pouvez retenir ?",
    options: [
      "Utiliser le nom de votre animal de compagnie",
      "Créer une phrase secrète longue que vous transformez (ex: 'J'adore manger 3 pizzas!' → Jam3p!)",
      "Utiliser votre date de naissance",
      "Utiliser 'motdepasse123'"
    ],
    correctAnswer: 1,
    order: 25
  },
  {
    question: "Un popup s'affiche : 'Votre ordinateur est infecté ! Appelez ce numéro maintenant'. Que faites-vous ?",
    options: [
      "J'appelle le numéro par précaution",
      "Je ferme le popup et je scanne mon PC avec mon antivirus officiel",
      "Je paie pour le 'nettoyage' proposé",
      "Je clique sur 'Nettoyer maintenant'"
    ],
    correctAnswer: 1,
    order: 26
  },
  {
    question: "Quelle affirmation résume le mieux la cybersécurité au quotidien ?",
    options: [
      "Seuls les hackers et les experts en informatique doivent s'en préoccuper",
      "Le meilleur antivirus, c'est vous-même et votre bon sens",
      "Tant que j'ai un antivirus, je peux tout faire sans risque",
      "La cybersécurité ne concerne que les grandes entreprises"
    ],
    correctAnswer: 1,
    order: 27
  }
]
