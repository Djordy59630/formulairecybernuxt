<template>
  <div class="h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col">
    <div v-if="currentQuestion" class="h-full flex flex-col overflow-hidden">
      <!-- Header compact avec contrôles -->
      <div class="flex justify-between items-center p-3 bg-gray-900 bg-opacity-80 flex-shrink-0">
        <button
          @click="exitFullscreen"
          class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
        >
          ✕ Quitter
        </button>
        <div class="flex items-center gap-6">
          <span class="text-green-400 font-mono text-lg">
            Question {{ currentQuestionIndex + 1 }} / {{ questions.length }}
          </span>
          <span class="text-blue-400 font-mono text-lg">
            📊 {{ answersCount.answeredCount }} / {{ answersCount.totalParticipants }} réponses
          </span>
        </div>
        <div class="flex gap-2">
          <!-- Navigation selon la phase -->
          <button
            v-if="currentPhase === 'answer'"
            @click="setPhase('results')"
            class="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded transition-colors"
          >
            📊 Voir les résultats
          </button>
          <button
            v-else-if="currentPhase === 'results'"
            @click="setPhase('conclusion')"
            class="px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded transition-colors"
          >
            📈 Conclusion
          </button>
          <button
            v-else-if="currentPhase === 'conclusion' && currentQuestionIndex < questions.length - 1"
            @click="nextQuestion"
            class="px-6 py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors"
          >
            ➡️ Question suivante
          </button>
        </div>
      </div>

      <!-- PHASE 1: Answer -->
      <div v-if="currentPhase === 'answer'" class="flex-1 flex flex-col p-4 overflow-hidden">
        <!-- Question -->
        <div class="mb-4 flex-shrink-0">
          <h1 class="text-4xl md:text-5xl font-bold text-white text-center">
            {{ currentQuestion.question }}
          </h1>
        </div>

        <!-- Grid de réponses fullscreen -->
        <div class="flex-1 grid grid-cols-2 gap-4 overflow-hidden">
          <div
            v-for="(option, index) in currentQuestion.options"
            :key="index"
            :class="[
              'rounded-3xl border-8 flex items-center justify-center p-4 transition-all',
              getOptionColor(index)
            ]"
          >
            <div class="text-center">
              <div class="text-6xl font-black mb-3">
                {{ String.fromCharCode(65 + index) }}
              </div>
              <div class="text-2xl font-bold leading-tight">
                {{ option }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PHASE 2: Results -->
      <div v-else-if="currentPhase === 'results' && stats" class="flex-1 flex flex-col p-4 overflow-hidden">
        <!-- Question -->
        <div class="mb-4 flex-shrink-0">
          <h1 class="text-3xl md:text-4xl font-bold text-white text-center">
            {{ currentQuestion.question }}
          </h1>
        </div>

        <!-- Grid de réponses avec stats -->
        <div class="flex-1 grid grid-cols-2 gap-4 overflow-hidden">
          <div
            v-for="(option, index) in currentQuestion.options"
            :key="index"
            :class="[
              'rounded-3xl border-8 flex flex-col items-center justify-center p-4 transition-all relative overflow-hidden',
              getOptionColor(index),
              index === stats.correctAnswer && 'ring-8 ring-yellow-400'
            ]"
          >
            <!-- Barre de progression -->
            <div
              class="absolute bottom-0 left-0 right-0 bg-white bg-opacity-30 transition-all duration-1000"
              :style="{ height: `${getOptionStat(index).percentage}%` }"
            ></div>

            <div class="text-center relative z-10">
              <div class="text-5xl font-black mb-2">
                {{ String.fromCharCode(65 + index) }}
              </div>
              <div class="text-xl font-bold mb-2">
                {{ option }}
              </div>
              <div class="text-4xl font-black text-yellow-300">
                {{ getOptionStat(index).percentage }}%
              </div>
              <div class="text-lg mt-1">
                ({{ getOptionStat(index).count }} / {{ stats.totalParticipants }})
              </div>
              <div v-if="index === stats.correctAnswer" class="text-3xl mt-2">
                ✅ CORRECT
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PHASE 3: Conclusion -->
      <div v-else-if="currentPhase === 'conclusion' && stats" class="flex-1 flex items-center justify-center p-8 overflow-y-auto">
        <div class="max-w-7xl w-full">
          <!-- Titre de la question -->
          <h2 class="text-4xl font-bold text-white text-center mb-8">
            {{ currentQuestion.question }}
          </h2>

          <!-- Stats principales compactes -->
          <div class="grid grid-cols-3 gap-6 mb-8">
            <div class="bg-green-600 rounded-2xl p-6 text-center">
              <div class="text-4xl mb-2">✅</div>
              <div class="text-3xl font-black text-white">{{ stats.correctCount }}</div>
              <div class="text-lg text-white">Bonnes réponses</div>
              <div class="text-2xl font-black text-yellow-300 mt-2">{{ stats.successRate }}%</div>
            </div>
            <div class="bg-red-600 rounded-2xl p-6 text-center">
              <div class="text-4xl mb-2">❌</div>
              <div class="text-3xl font-black text-white">{{ stats.incorrectCount }}</div>
              <div class="text-lg text-white">Mauvaises réponses</div>
              <div class="text-2xl font-black text-gray-300 mt-2">{{ 100 - stats.successRate }}%</div>
            </div>
            <div class="bg-blue-600 rounded-2xl p-6 text-center">
              <div class="text-4xl mb-2">👥</div>
              <div class="text-3xl font-black text-white">{{ stats.totalParticipants }}</div>
              <div class="text-lg text-white">Participants</div>
            </div>
          </div>

          <!-- Conclusion selon l'ID de la question -->

          <!-- Question 1: Phishing -->
          <div v-if="currentQuestion.id === 1" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-red-400 mb-6">
              🎣 Le Phishing en Chiffres
            </h3>
            <div class="grid grid-cols-2 gap-6">
              <div class="bg-red-600 rounded-2xl p-6 text-center">
                <div class="text-6xl font-black text-white">90%</div>
                <div class="text-xl text-white mt-2">des cyberattaques commencent par un email</div>
              </div>
              <div class="bg-orange-600 rounded-2xl p-6 text-center">
                <div class="text-6xl font-black text-white">4.9M$</div>
                <div class="text-xl text-white mt-2">coût moyen d'une attaque réussie</div>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-yellow-400 font-bold text-center">
                🛡️ Vérifiez toujours l'expéditeur, l'URL et ne cliquez jamais sur des liens suspects !
              </p>
            </div>
          </div>

          <!-- Question 2: Longueur mot de passe -->
          <div v-else-if="currentQuestion.id === 2" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-yellow-400 mb-6">
              ⏱️ Temps pour casser un mot de passe
            </h3>
            <div class="overflow-x-auto">
              <table class="w-full text-center">
                <thead>
                  <tr class="text-white">
                    <th class="p-3 bg-gray-700">Longueur</th>
                    <th class="p-3 bg-gray-700">Chiffres</th>
                    <th class="p-3 bg-gray-700">Minuscules</th>
                    <th class="p-3 bg-gray-700">Min + Maj</th>
                    <th class="p-3 bg-gray-700">+ Chiffres</th>
                    <th class="p-3 bg-gray-700">+ Symboles</th>
                  </tr>
                </thead>
                <tbody class="text-sm font-bold">
                  <tr v-for="row in passwordMatrix" :key="row.length">
                    <td class="p-3 bg-gray-700 text-white">{{ row.length }}</td>
                    <td :class="getPasswordCellColor(row.numbersOnly)">{{ row.numbersOnly }}</td>
                    <td :class="getPasswordCellColor(row.lowercase)">{{ row.lowercase }}</td>
                    <td :class="getPasswordCellColor(row.mixed)">{{ row.mixed }}</td>
                    <td :class="getPasswordCellColor(row.withNumbers)">{{ row.withNumbers }}</td>
                    <td :class="getPasswordCellColor(row.withSymbols)">{{ row.withSymbols }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="mt-6 text-center">
              <p class="text-2xl text-green-400 font-bold">
                💡 Recommandation : Minimum 12 caractères avec majuscules, minuscules, chiffres et symboles !
              </p>
            </div>
          </div>

          <!-- Question 3: Ransomware -->
          <div v-else-if="currentQuestion.id === 3" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-red-400 mb-6">
              🔐 Le Ransomware : Une Menace Croissante
            </h3>
            <div class="grid grid-cols-3 gap-6">
              <div class="bg-red-600 rounded-2xl p-6 text-center">
                <div class="text-5xl font-black text-white">65%</div>
                <div class="text-lg text-white mt-2">des entreprises touchées paient la rançon</div>
              </div>
              <div class="bg-orange-600 rounded-2xl p-6 text-center">
                <div class="text-5xl font-black text-white">21 jours</div>
                <div class="text-lg text-white mt-2">pour récupérer après une attaque</div>
              </div>
              <div class="bg-yellow-600 rounded-2xl p-6 text-center">
                <div class="text-5xl font-black text-white">46%</div>
                <div class="text-lg text-white mt-2">ne récupèrent pas toutes leurs données</div>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-green-400 font-bold text-center">
                💾 Sauvegardez régulièrement vos données et gardez-les hors ligne !
              </p>
            </div>
          </div>

          <!-- Question 4: HTTPS -->
          <div v-else-if="currentQuestion.id === 4" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-green-400 mb-6">
              🔒 HTTP vs HTTPS
            </h3>
            <div class="grid grid-cols-2 gap-8">
              <div class="bg-red-900 rounded-2xl p-6 border-4 border-red-500">
                <div class="text-center mb-4">
                  <span class="text-5xl">⚠️</span>
                  <h4 class="text-3xl font-bold text-red-400 mt-2">HTTP</h4>
                </div>
                <div class="space-y-3 text-white text-lg">
                  <p>❌ Données non chiffrées</p>
                  <p>❌ Visible par tous</p>
                  <p>❌ Facilement interceptable</p>
                  <p>❌ Pas de vérification d'identité</p>
                </div>
              </div>
              <div class="bg-green-900 rounded-2xl p-6 border-4 border-green-500">
                <div class="text-center mb-4">
                  <span class="text-5xl">✅</span>
                  <h4 class="text-3xl font-bold text-green-400 mt-2">HTTPS</h4>
                </div>
                <div class="space-y-3 text-white text-lg">
                  <p>✅ Données chiffrées (SSL/TLS)</p>
                  <p>✅ Confidentialité garantie</p>
                  <p>✅ Protection contre l'interception</p>
                  <p>✅ Certificat vérifié</p>
                </div>
              </div>
            </div>
            <div class="mt-6 text-center">
              <p class="text-2xl text-yellow-400 font-bold">
                💡 Toujours vérifier le cadenas 🔒 avant d'entrer des informations sensibles !
              </p>
            </div>
          </div>

          <!-- Question 5: Authentification 2FA -->
          <div v-else-if="currentQuestion.id === 5" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-blue-400 mb-6">
              🔐 L'Authentification à Deux Facteurs (2FA)
            </h3>
            <div class="grid grid-cols-2 gap-8">
              <div class="bg-blue-900 rounded-2xl p-6 border-4 border-blue-500">
                <h4 class="text-2xl font-bold text-blue-300 mb-4 text-center">Sans 2FA</h4>
                <div class="text-center mb-6">
                  <div class="text-6xl mb-2">🔓</div>
                  <div class="text-4xl font-black text-red-400">80%</div>
                  <div class="text-lg text-white mt-2">des comptes piratés</div>
                </div>
              </div>
              <div class="bg-green-900 rounded-2xl p-6 border-4 border-green-500">
                <h4 class="text-2xl font-bold text-green-300 mb-4 text-center">Avec 2FA</h4>
                <div class="text-center mb-6">
                  <div class="text-6xl mb-2">🔐</div>
                  <div class="text-4xl font-black text-green-400">99.9%</div>
                  <div class="text-lg text-white mt-2">de protection</div>
                </div>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-yellow-400 font-bold text-center">
                💡 Activez la 2FA partout où c'est possible : email, banque, réseaux sociaux !
              </p>
            </div>
          </div>

          <!-- Question 6: Types d'attaques -->
          <div v-else-if="currentQuestion.id === 6" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-red-400 mb-6">
              🎯 Les Principales Techniques d'Attaque
            </h3>
            <div class="grid grid-cols-2 gap-6">
              <div class="bg-red-700 rounded-2xl p-6">
                <div class="text-4xl mb-3 text-center">🎣</div>
                <h4 class="text-xl font-bold text-white mb-2 text-center">Phishing</h4>
                <p class="text-white text-center">Emails frauduleux pour voler vos identifiants</p>
              </div>
              <div class="bg-orange-700 rounded-2xl p-6">
                <div class="text-4xl mb-3 text-center">🕵️</div>
                <h4 class="text-xl font-bold text-white mb-2 text-center">Man-in-the-Middle</h4>
                <p class="text-white text-center">Interception des communications</p>
              </div>
              <div class="bg-yellow-700 rounded-2xl p-6">
                <div class="text-4xl mb-3 text-center">💪</div>
                <h4 class="text-xl font-bold text-white mb-2 text-center">Brute Force</h4>
                <p class="text-white text-center">Tester toutes les combinaisons possibles</p>
              </div>
              <div class="bg-purple-700 rounded-2xl p-6">
                <div class="text-4xl mb-3 text-center">💉</div>
                <h4 class="text-xl font-bold text-white mb-2 text-center">SQL Injection</h4>
                <p class="text-white text-center">Exploiter les failles des bases de données</p>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-green-400 font-bold text-center">
                🛡️ Restez vigilant et formez-vous aux bonnes pratiques !
              </p>
            </div>
          </div>

          <!-- Question 7: VPN -->
          <div v-else-if="currentQuestion.id === 7" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-purple-400 mb-6">
              🌐 Le VPN : Votre Tunnel Privé
            </h3>
            <div class="grid grid-cols-2 gap-8">
              <div class="bg-red-900 rounded-2xl p-6 border-4 border-red-500">
                <h4 class="text-2xl font-bold text-red-300 mb-4 text-center">Sans VPN</h4>
                <div class="space-y-4 text-white">
                  <p>❌ IP visible</p>
                  <p>❌ Localisation exposée</p>
                  <p>❌ Données non chiffrées</p>
                  <p>❌ Activité tracée par le FAI</p>
                </div>
              </div>
              <div class="bg-green-900 rounded-2xl p-6 border-4 border-green-500">
                <h4 class="text-2xl font-bold text-green-300 mb-4 text-center">Avec VPN</h4>
                <div class="space-y-4 text-white">
                  <p>✅ IP masquée</p>
                  <p>✅ Localisation anonyme</p>
                  <p>✅ Tunnel chiffré</p>
                  <p>✅ Navigation privée</p>
                </div>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-yellow-400 font-bold text-center">
                💡 Indispensable sur les réseaux WiFi publics !
              </p>
            </div>
          </div>

          <!-- Question 8: Email suspect -->
          <div v-else-if="currentQuestion.id === 8" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-red-400 mb-6">
              📧 Comment Détecter un Email Suspect
            </h3>
            <div class="space-y-4">
              <div class="bg-red-900 rounded-2xl p-6 border-l-8 border-red-500">
                <div class="flex items-center gap-4">
                  <span class="text-5xl">⚠️</span>
                  <div>
                    <h4 class="text-2xl font-bold text-white mb-2">Vérifiez l'expéditeur</h4>
                    <p class="text-lg text-gray-300">support@amazon-security.tk ≠ amazon.com</p>
                  </div>
                </div>
              </div>
              <div class="bg-orange-900 rounded-2xl p-6 border-l-8 border-orange-500">
                <div class="flex items-center gap-4">
                  <span class="text-5xl">🔗</span>
                  <div>
                    <h4 class="text-2xl font-bold text-white mb-2">Survolez les liens</h4>
                    <p class="text-lg text-gray-300">Sans cliquer ! Vérifiez l'URL réelle</p>
                  </div>
                </div>
              </div>
              <div class="bg-yellow-900 rounded-2xl p-6 border-l-8 border-yellow-500">
                <div class="flex items-center gap-4">
                  <span class="text-5xl">⏰</span>
                  <div>
                    <h4 class="text-2xl font-bold text-white mb-2">Méfiez-vous de l'urgence</h4>
                    <p class="text-lg text-gray-300">"Votre compte sera bloqué dans 24h !"</p>
                  </div>
                </div>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-green-400 font-bold text-center">
                🛡️ En cas de doute, contactez directement l'entreprise par téléphone !
              </p>
            </div>
          </div>

          <!-- Question 9: Malware -->
          <div v-else-if="currentQuestion.id === 9" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-red-400 mb-6">
              🦠 Les Types de Malware
            </h3>
            <div class="grid grid-cols-2 gap-6">
              <div class="bg-red-700 rounded-2xl p-6">
                <div class="text-5xl mb-3 text-center">🐛</div>
                <h4 class="text-2xl font-bold text-white mb-2 text-center">Virus</h4>
                <p class="text-white">Se réplique et infecte d'autres fichiers</p>
              </div>
              <div class="bg-orange-700 rounded-2xl p-6">
                <div class="text-5xl mb-3 text-center">🪱</div>
                <h4 class="text-2xl font-bold text-white mb-2 text-center">Ver</h4>
                <p class="text-white">Se propage automatiquement sur le réseau</p>
              </div>
              <div class="bg-yellow-700 rounded-2xl p-6">
                <div class="text-5xl mb-3 text-center">🐴</div>
                <h4 class="text-2xl font-bold text-white mb-2 text-center">Trojan</h4>
                <p class="text-white">Se déguise en logiciel légitime</p>
              </div>
              <div class="bg-purple-700 rounded-2xl p-6">
                <div class="text-5xl mb-3 text-center">👁️</div>
                <h4 class="text-2xl font-bold text-white mb-2 text-center">Spyware</h4>
                <p class="text-white">Espionne vos activités à votre insu</p>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-green-400 font-bold text-center">
                🛡️ Antivirus à jour + prudence = protection maximale !
              </p>
            </div>
          </div>

          <!-- Question 10: Mots de passe -->
          <div v-else-if="currentQuestion.id === 10" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-yellow-400 mb-6">
              🔑 Les Règles d'Or des Mots de Passe
            </h3>
            <div class="space-y-4">
              <div class="bg-red-900 rounded-2xl p-6 flex items-center gap-6">
                <span class="text-6xl">❌</span>
                <div class="flex-1">
                  <h4 class="text-2xl font-bold text-red-300 mb-2">À NE PAS FAIRE</h4>
                  <p class="text-xl text-white">Utiliser le même mot de passe partout</p>
                </div>
                <div class="text-5xl font-black text-red-400">83%</div>
              </div>
              <div class="bg-green-900 rounded-2xl p-6 flex items-center gap-6">
                <span class="text-6xl">✅</span>
                <div class="flex-1">
                  <h4 class="text-2xl font-bold text-green-300 mb-2">BONNE PRATIQUE</h4>
                  <p class="text-xl text-white">Gestionnaire de mots de passe</p>
                </div>
                <div class="text-5xl font-black text-green-400">100%</div>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-yellow-400 font-bold text-center">
                💡 1Password, Bitwarden, LastPass... Choisissez-en un !
              </p>
            </div>
          </div>

          <!-- Question 11: DDoS -->
          <div v-else-if="currentQuestion.id === 11" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-red-400 mb-6">
              💥 Attaque DDoS : Submergé de Requêtes
            </h3>
            <div class="text-center mb-8">
              <div class="text-8xl mb-4">🌊</div>
              <div class="text-6xl font-black text-red-400">1 Tbps</div>
              <div class="text-2xl text-white mt-2">Record d'attaque DDoS en 2023</div>
            </div>
            <div class="grid grid-cols-3 gap-6">
              <div class="bg-red-700 rounded-2xl p-6 text-center">
                <div class="text-4xl font-black text-white">50k€</div>
                <div class="text-lg text-white mt-2">Coût moyen par heure</div>
              </div>
              <div class="bg-orange-700 rounded-2xl p-6 text-center">
                <div class="text-4xl font-black text-white">6h</div>
                <div class="text-lg text-white mt-2">Durée moyenne</div>
              </div>
              <div class="bg-yellow-700 rounded-2xl p-6 text-center">
                <div class="text-4xl font-black text-white">30%</div>
                <div class="text-lg text-white mt-2">Augmentation en 2023</div>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-green-400 font-bold text-center">
                🛡️ Protection : CDN, anti-DDoS, répartition de charge
              </p>
            </div>
          </div>

          <!-- Question 12: Zero-day -->
          <div v-else-if="currentQuestion.id === 12" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-purple-400 mb-6">
              ⚡ Zero-Day : La Vulnérabilité Inconnue
            </h3>
            <div class="text-center mb-8">
              <div class="text-8xl mb-4">🔓</div>
              <p class="text-2xl text-white leading-relaxed">
                Une faille de sécurité exploitée <span class="text-red-400 font-bold">AVANT</span><br/>
                que l'éditeur ne la découvre et la corrige
              </p>
            </div>
            <div class="grid grid-cols-2 gap-6">
              <div class="bg-red-700 rounded-2xl p-6 text-center">
                <div class="text-5xl font-black text-white mb-2">66</div>
                <div class="text-xl text-white">Zero-days découverts en 2023</div>
              </div>
              <div class="bg-orange-700 rounded-2xl p-6 text-center">
                <div class="text-5xl font-black text-white mb-2">100k$+</div>
                <div class="text-xl text-white">Prix au marché noir</div>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-yellow-400 font-bold text-center">
                💡 Mises à jour automatiques = votre meilleure défense !
              </p>
            </div>
          </div>

          <!-- Question 13: Social Engineering -->
          <div v-else-if="currentQuestion.id === 13" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-blue-400 mb-6">
              🎭 Social Engineering : Hacker les Humains
            </h3>
            <div class="space-y-4">
              <div class="bg-blue-900 rounded-2xl p-6 border-l-8 border-blue-500">
                <h4 class="text-2xl font-bold text-white mb-3">📞 Pretexting</h4>
                <p class="text-lg text-gray-300">"Bonjour, je suis du support technique..."</p>
              </div>
              <div class="bg-purple-900 rounded-2xl p-6 border-l-8 border-purple-500">
                <h4 class="text-2xl font-bold text-white mb-3">🎁 Baiting</h4>
                <p class="text-lg text-gray-300">Clé USB "gratuite" laissée sur un parking</p>
              </div>
              <div class="bg-pink-900 rounded-2xl p-6 border-l-8 border-pink-500">
                <h4 class="text-2xl font-bold text-white mb-3">🚪 Tailgating</h4>
                <p class="text-lg text-gray-300">Suivre quelqu'un pour entrer dans un bâtiment sécurisé</p>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <div class="text-center">
                <div class="text-6xl font-black text-red-400 mb-2">98%</div>
                <p class="text-xl text-white">des cyberattaques utilisent l'ingénierie sociale</p>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-yellow-400 font-bold text-center">
                🛡️ La meilleure défense : la formation et la vigilance !
              </p>
            </div>
          </div>

          <!-- Question 14: Pare-feu -->
          <div v-else-if="currentQuestion.id === 14" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-orange-400 mb-6">
              🧱 Le Pare-feu : Votre Gardien Numérique
            </h3>
            <div class="text-center mb-8">
              <div class="text-8xl mb-4">🛡️</div>
              <p class="text-2xl text-white">
                Filtre le trafic réseau entrant et sortant
              </p>
            </div>
            <div class="grid grid-cols-2 gap-8">
              <div class="bg-green-900 rounded-2xl p-6 border-4 border-green-500">
                <h4 class="text-2xl font-bold text-green-300 mb-4 text-center">✅ Autorisé</h4>
                <div class="space-y-3 text-white text-lg">
                  <p>🌐 Navigateur web (port 80, 443)</p>
                  <p>📧 Email (port 25, 587)</p>
                  <p>💬 Applications approuvées</p>
                </div>
              </div>
              <div class="bg-red-900 rounded-2xl p-6 border-4 border-red-500">
                <h4 class="text-2xl font-bold text-red-300 mb-4 text-center">❌ Bloqué</h4>
                <div class="space-y-3 text-white text-lg">
                  <p>🚫 Connexions suspectes</p>
                  <p>🚫 Ports non sécurisés</p>
                  <p>🚫 Malware tentant de sortir</p>
                </div>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-yellow-400 font-bold text-center">
                💡 Activé par défaut sur Windows et macOS !
              </p>
            </div>
          </div>

          <!-- Question 15: SQL Injection -->
          <div v-else-if="currentQuestion.id === 15" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-red-400 mb-6">
              💉 SQL Injection : Exploiter les Bases de Données
            </h3>
            <div class="bg-gray-900 rounded-2xl p-6 mb-6">
              <h4 class="text-xl font-bold text-red-300 mb-4">Exemple d'attaque :</h4>
              <code class="block bg-black p-4 rounded text-green-400 text-lg font-mono">
                ' OR '1'='1' --
              </code>
              <p class="text-white mt-4 text-lg">
                ➡️ Cette requête peut contourner l'authentification !
              </p>
            </div>
            <div class="grid grid-cols-2 gap-6">
              <div class="bg-red-700 rounded-2xl p-6 text-center">
                <div class="text-5xl font-black text-white mb-2">274M</div>
                <div class="text-xl text-white">enregistrements volés en 2023</div>
              </div>
              <div class="bg-orange-700 rounded-2xl p-6 text-center">
                <div class="text-5xl font-black text-white mb-2">#1</div>
                <div class="text-xl text-white">risque OWASP Top 10</div>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-green-400 font-bold text-center">
                🛡️ Protection : requêtes préparées, validation des entrées
              </p>
            </div>
          </div>

          <!-- Question 16: Mises à jour -->
          <div v-else-if="currentQuestion.id === 16" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-blue-400 mb-6">
              🔄 Les Mises à Jour : Votre Bouclier Invisible
            </h3>
            <div class="text-center mb-8">
              <div class="text-8xl mb-4">🛡️</div>
              <div class="text-6xl font-black text-green-400 mb-4">60%</div>
              <p class="text-2xl text-white">
                des cyberattaques exploitent des vulnérabilités<br/>
                pour lesquelles un patch existe déjà
              </p>
            </div>
            <div class="grid grid-cols-3 gap-6">
              <div class="bg-green-700 rounded-2xl p-6 text-center">
                <div class="text-4xl mb-3">🔒</div>
                <div class="text-2xl font-bold text-white mb-2">Sécurité</div>
                <p class="text-white">Corrige les failles</p>
              </div>
              <div class="bg-blue-700 rounded-2xl p-6 text-center">
                <div class="text-4xl mb-3">⚡</div>
                <div class="text-2xl font-bold text-white mb-2">Performance</div>
                <p class="text-white">Optimise le code</p>
              </div>
              <div class="bg-purple-700 rounded-2xl p-6 text-center">
                <div class="text-4xl mb-3">✨</div>
                <div class="text-2xl font-bold text-white mb-2">Fonctionnalités</div>
                <p class="text-white">Apporte du nouveau</p>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-yellow-400 font-bold text-center">
                💡 Activez les mises à jour automatiques !
              </p>
            </div>
          </div>

          <!-- Question 17: Certificat SSL -->
          <div v-else-if="currentQuestion.id === 17" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-green-400 mb-6">
              🔐 Certificat SSL/TLS : La Clé du HTTPS
            </h3>
            <div class="text-center mb-8">
              <div class="text-8xl mb-4">🔒</div>
              <p class="text-2xl text-white">
                Garantit que vous communiquez bien avec le bon site web
              </p>
            </div>
            <div class="bg-gray-900 rounded-2xl p-6 mb-6">
              <h4 class="text-2xl font-bold text-yellow-400 mb-4 text-center">Ce qu'il vérifie :</h4>
              <div class="space-y-3 text-lg text-white">
                <p>✅ L'identité du site web (nom de domaine)</p>
                <p>✅ La validité du certificat (pas expiré)</p>
                <p>✅ La signature d'une autorité de certification reconnue</p>
                <p>✅ Le chiffrement des données en transit</p>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-red-400 font-bold text-center">
                ⚠️ Avertissement navigateur = DANGER, ne continuez pas !
              </p>
            </div>
          </div>

          <!-- Question 18: Dark Web -->
          <div v-else-if="currentQuestion.id === 18" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-purple-400 mb-6">
              🕵️ Le Dark Web : Face Cachée d'Internet
            </h3>
            <div class="grid grid-cols-3 gap-6 mb-8">
              <div class="text-center">
                <div class="text-6xl font-black text-blue-400">96%</div>
                <div class="text-xl text-white mt-2">Surface Web</div>
                <p class="text-sm text-gray-400 mt-1">Google, Facebook, etc.</p>
              </div>
              <div class="text-center">
                <div class="text-6xl font-black text-yellow-400">4%</div>
                <div class="text-xl text-white mt-2">Deep Web</div>
                <p class="text-sm text-gray-400 mt-1">Non indexé</p>
              </div>
              <div class="text-center">
                <div class="text-6xl font-black text-red-400">0.1%</div>
                <div class="text-xl text-white mt-2">Dark Web</div>
                <p class="text-sm text-gray-400 mt-1">Tor, I2P</p>
              </div>
            </div>
            <div class="bg-red-900 rounded-2xl p-6 mb-6">
              <h4 class="text-2xl font-bold text-red-300 mb-4">On y trouve :</h4>
              <div class="grid grid-cols-2 gap-4 text-white">
                <p>💳 Données bancaires volées</p>
                <p>🔑 Identifiants piratés</p>
                <p>💊 Produits illégaux</p>
                <p>🔫 Armes</p>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-yellow-400 font-bold text-center">
                ⚠️ Vérifiez si vos données ont fuité : haveibeenpwned.com
              </p>
            </div>
          </div>

          <!-- Question 19: Ordinateur infecté -->
          <div v-else-if="currentQuestion.id === 19" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-red-400 mb-6">
              🦠 Que Faire si Votre PC est Infecté ?
            </h3>
            <div class="space-y-4">
              <div class="bg-red-900 rounded-2xl p-6 flex items-center gap-6 border-l-8 border-red-500">
                <span class="text-6xl">1️⃣</span>
                <div class="flex-1">
                  <h4 class="text-2xl font-bold text-white mb-2">Déconnectez-vous</h4>
                  <p class="text-lg text-gray-300">Coupez Internet immédiatement (WiFi + Ethernet)</p>
                </div>
              </div>
              <div class="bg-orange-900 rounded-2xl p-6 flex items-center gap-6 border-l-8 border-orange-500">
                <span class="text-6xl">2️⃣</span>
                <div class="flex-1">
                  <h4 class="text-2xl font-bold text-white mb-2">Mode sans échec</h4>
                  <p class="text-lg text-gray-300">Redémarrez en mode sans échec avec réseau</p>
                </div>
              </div>
              <div class="bg-yellow-900 rounded-2xl p-6 flex items-center gap-6 border-l-8 border-yellow-500">
                <span class="text-6xl">3️⃣</span>
                <div class="flex-1">
                  <h4 class="text-2xl font-bold text-white mb-2">Scan antivirus</h4>
                  <p class="text-lg text-gray-300">Analyse complète du système</p>
                </div>
              </div>
              <div class="bg-green-900 rounded-2xl p-6 flex items-center gap-6 border-l-8 border-green-500">
                <span class="text-6xl">4️⃣</span>
                <div class="flex-1">
                  <h4 class="text-2xl font-bold text-white mb-2">Changez vos mots de passe</h4>
                  <p class="text-lg text-gray-300">Depuis un autre appareil sain</p>
                </div>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-yellow-400 font-bold text-center">
                ⚠️ Si rien ne fonctionne : réinstallation complète
              </p>
            </div>
          </div>

          <!-- Question 20: Chiffrement E2E -->
          <div v-else-if="currentQuestion.id === 20" class="bg-gray-800 rounded-3xl p-8">
            <h3 class="text-3xl font-bold text-center text-green-400 mb-6">
              🔐 Chiffrement de Bout en Bout (E2EE)
            </h3>
            <div class="text-center mb-8">
              <div class="text-8xl mb-4">🔒</div>
              <p class="text-2xl text-white leading-relaxed">
                Seuls l'expéditeur et le destinataire peuvent lire les messages<br/>
                <span class="text-red-400 font-bold">Même le serveur ne peut pas les déchiffrer !</span>
              </p>
            </div>
            <div class="grid grid-cols-2 gap-8 mb-6">
              <div class="bg-red-900 rounded-2xl p-6 border-4 border-red-500">
                <h4 class="text-2xl font-bold text-red-300 mb-4 text-center">❌ Sans E2EE</h4>
                <div class="text-center">
                  <div class="text-6xl mb-4">📱 ➡️ 🏢 ➡️ 📱</div>
                  <p class="text-lg text-white">Le serveur peut lire vos messages</p>
                </div>
              </div>
              <div class="bg-green-900 rounded-2xl p-6 border-4 border-green-500">
                <h4 class="text-2xl font-bold text-green-300 mb-4 text-center">✅ Avec E2EE</h4>
                <div class="text-center">
                  <div class="text-6xl mb-4">📱 ➡️ 🔒 ➡️ 📱</div>
                  <p class="text-lg text-white">Chiffré du début à la fin</p>
                </div>
              </div>
            </div>
            <div class="bg-blue-900 rounded-2xl p-6 mb-6">
              <h4 class="text-2xl font-bold text-blue-300 mb-4 text-center">Applications avec E2EE :</h4>
              <div class="flex justify-center gap-6 text-4xl">
                <span title="WhatsApp">💬</span>
                <span title="Signal">🔐</span>
                <span title="Telegram (chats secrets)">✈️</span>
                <span title="iMessage">💙</span>
              </div>
            </div>
            <div class="mt-6 bg-gray-900 rounded-2xl p-6">
              <p class="text-2xl text-yellow-400 font-bold text-center">
                💡 Signal = référence pour la confidentialité !
              </p>
            </div>
          </div>

          <!-- Fallback : conclusion générique pour les autres questions -->
          <div v-else class="bg-gray-800 rounded-3xl p-8">
            <div class="text-center">
              <h3 class="text-3xl font-bold text-yellow-400 mb-6">✅ Bonne réponse</h3>
              <div class="text-6xl font-black text-white mb-4">
                {{ String.fromCharCode(65 + stats.correctAnswer) }}
              </div>
              <div class="text-3xl font-bold text-white">
                {{ currentQuestion.options[stats.correctAnswer] }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'admin'
})

const route = useRoute()
const sessionId = computed(() => parseInt(route.params.id as string))

const session = ref<any>(null)
const questions = ref<any[]>([])
const currentQuestionIndex = ref(0)
const answersCount = ref({ totalParticipants: 0, answeredCount: 0 })
const currentPhase = ref<'answer' | 'results' | 'conclusion'>('answer')
const stats = ref<any>(null)

const currentQuestion = computed(() => {
  return questions.value[currentQuestionIndex.value]
})

const getOptionColor = (index: number) => {
  const colors = [
    'bg-red-600 border-red-400 text-white',
    'bg-blue-600 border-blue-400 text-white',
    'bg-yellow-600 border-yellow-400 text-white',
    'bg-green-600 border-green-400 text-white'
  ]
  return colors[index] || colors[0]
}

const getOptionStat = (index: number) => {
  if (!stats.value) return { count: 0, percentage: 0 }
  return stats.value.optionStats[index] || { count: 0, percentage: 0 }
}

// Matrice des mots de passe (basée sur l'image fournie)
const passwordMatrix = [
  { length: 4, numbersOnly: 'Instantly', lowercase: 'Instantly', mixed: 'Instantly', withNumbers: 'Instantly', withSymbols: 'Instantly' },
  { length: 5, numbersOnly: 'Instantly', lowercase: 'Instantly', mixed: 'Instantly', withNumbers: 'Instantly', withSymbols: 'Instantly' },
  { length: 6, numbersOnly: 'Instantly', lowercase: 'Instantly', mixed: 'Instantly', withNumbers: '23 mins', withSymbols: '48 mins' },
  { length: 7, numbersOnly: 'Instantly', lowercase: 'Instantly', mixed: '7 hours', withNumbers: '24 hours', withSymbols: '2 days' },
  { length: 8, numbersOnly: 'Instantly', lowercase: '1 hour', mixed: '2 weeks', withNumbers: '2 months', withSymbols: '5 months' },
  { length: 9, numbersOnly: 'Instantly', lowercase: '2 days', mixed: '2 years', withNumbers: '10 years', withSymbols: '31 years' },
  { length: 10, numbersOnly: 'Instantly', lowercase: '1 month', mixed: '112 years', withNumbers: '651 years', withSymbols: '2k years' },
  { length: 11, numbersOnly: '41 mins', lowercase: '3 years', mixed: '5k years', withNumbers: '40k years', withSymbols: '153k years' },
  { length: 12, numbersOnly: '7 hours', lowercase: '74 years', mixed: '303k years', withNumbers: '2m years', withSymbols: '10m years' },
  { length: 13, numbersOnly: '3 days', lowercase: '1k years', mixed: '15m years', withNumbers: '155m years', withSymbols: '751m years' },
  { length: 14, numbersOnly: '4 weeks', lowercase: '50k years', mixed: '819m years', withNumbers: '9bn years', withSymbols: '52bn years' },
  { length: 15, numbersOnly: '9 months', lowercase: '1m years', mixed: '42bn years', withNumbers: '596bn years', withSymbols: '3tn years' },
  { length: 16, numbersOnly: '8 years', lowercase: '33m years', mixed: '2tn years', withNumbers: '36tn years', withSymbols: '257tn years' },
  { length: 17, numbersOnly: '78 years', lowercase: '879m years', mixed: '115tn years', withNumbers: '2qd years', withSymbols: '18qd years' },
  { length: 18, numbersOnly: '776 years', lowercase: '22bn years', mixed: '5qd years', withNumbers: '142qd years', withSymbols: '1qn years' }
]

const getPasswordCellColor = (time: string) => {
  if (time === 'Instantly' || time.includes('mins') || time.includes('hour')) {
    return 'p-3 bg-pink-600 text-white'
  } else if (time.includes('days') || time.includes('weeks') || time.includes('months')) {
    return 'p-3 bg-red-600 text-white'
  } else if (time.includes('years') && !time.includes('k') && !time.includes('m') && !time.includes('bn') && !time.includes('tn') && !time.includes('qd') && !time.includes('qn')) {
    const years = parseInt(time)
    if (years < 100) return 'p-3 bg-orange-500 text-white'
    return 'p-3 bg-yellow-500 text-black'
  } else if (time.includes('k years') || time.includes('m years')) {
    return 'p-3 bg-yellow-500 text-black'
  } else if (time.includes('bn years') || time.includes('tn years')) {
    return 'p-3 bg-green-600 text-white'
  } else {
    return 'p-3 bg-green-700 text-white'
  }
}

const fetchSession = async () => {
  try {
    const data = await useApi(`/api/sessions/${sessionId.value}`)
    session.value = data.session
    currentQuestionIndex.value = session.value.currentQuestion
    currentPhase.value = session.value.questionPhase || 'answer'
  } catch (err) {
    console.error('Erreur lors de la récupération de la session:', err)
  }
}

const fetchQuestions = async () => {
  try {
    const data = await useApi('/api/questions')
    questions.value = data.questions
  } catch (err) {
    console.error('Erreur lors de la récupération des questions:', err)
  }
}

const fetchStats = async () => {
  try {
    const data = await useApi(`/api/sessions/${sessionId.value}/stats`)
    stats.value = data.stats
  } catch (err) {
    console.error('Erreur lors de la récupération des stats:', err)
  }
}

const setPhase = async (phase: 'answer' | 'results' | 'conclusion') => {
  try {
    await useApi(`/api/sessions/${sessionId.value}/phase`, {
      method: 'PUT',
      body: { phase }
    })
    currentPhase.value = phase

    // Charger les stats si on passe en phase results ou conclusion
    if (phase === 'results' || phase === 'conclusion') {
      await fetchStats()
    }
  } catch (err) {
    console.error('Erreur lors du changement de phase:', err)
  }
}

const setCurrentQuestion = async (index: number) => {
  currentQuestionIndex.value = index
  try {
    await useApi(`/api/sessions/${sessionId.value}/update`, {
      method: 'POST',
      body: { currentQuestion: index }
    })
    // Réinitialiser à la phase answer
    await setPhase('answer')
  } catch (err) {
    console.error('Erreur lors du changement de question:', err)
  }
}

const nextQuestion = () => {
  if (currentQuestionIndex.value < questions.value.length - 1) {
    setCurrentQuestion(currentQuestionIndex.value + 1)
  }
}

const previousQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    setCurrentQuestion(currentQuestionIndex.value - 1)
  }
}

const exitFullscreen = () => {
  navigateTo(`/admin/session/${sessionId.value}`)
}

let pollingInterval: NodeJS.Timeout | null = null

const fetchAnswersCount = async () => {
  try {
    const data = await useApi(`/api/sessions/${sessionId.value}/answers-count`)
    answersCount.value = data
  } catch (err) {
    // Silent error
  }
}

const pollSession = async () => {
  try {
    const data = await useApi(`/api/sessions/${sessionId.value}`)
    session.value = data.session

    // Synchro de la question seulement si elle a changé
    if (currentQuestionIndex.value !== session.value.currentQuestion) {
      currentQuestionIndex.value = session.value.currentQuestion
    }

    // Récupérer le nombre de réponses
    await fetchAnswersCount()

    // Charger les stats si on est en phase results ou conclusion
    if (currentPhase.value === 'results' || currentPhase.value === 'conclusion') {
      await fetchStats()
    }
  } catch (err) {
    // Silent error
  }
}

onMounted(async () => {
  await Promise.all([fetchSession(), fetchQuestions(), fetchAnswersCount()])

  // Polling pour synchroniser la question courante et le nombre de réponses
  pollingInterval = setInterval(pollSession, 1000)
})

onUnmounted(() => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
  }
})
</script>
