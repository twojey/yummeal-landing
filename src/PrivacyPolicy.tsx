import React from "react";
import { CONTACT_EMAIL } from './config';

const PrivacyPolicy: React.FC = () => (
  <div className="max-w-2xl mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-4">Politique de confidentialité</h1>
    <p className="mb-4">
      Votre vie privée est importante pour nous. Cette page explique comment nous collectons, utilisons et protégeons vos données personnelles lorsque vous utilisez Yummeal.
    </p>
    <h2 className="text-xl font-semibold mt-6 mb-2">Collecte des données</h2>
    <p>
      Nous collectons les informations que vous choisissez de renseigner et celles nécessaires au fonctionnement des services Yummeal, notamment les ingrédients et les préférences de recettes. Une allergie ou une exclusion alimentaire que vous saisissez peut révéler une information liée à la santé.
    </p>
    <h2 className="text-xl font-semibold mt-6 mb-2">Utilisation des données</h2>
    <p>
      Vos données sont utilisées pour fournir les services Yummeal et en mesurer le fonctionnement.
    </p>
    <h2 className="text-xl font-semibold mt-6 mb-2">Connecteur public de recherche MCP</h2>
    <p>
      Cette information concerne les outils publics de recherche de recettes, sans liaison de compte Yummeal. Pour chercher à partir des ingrédients, l’assistant peut transmettre les ingrédients, les exclusions alimentaires, le temps maximal, le nombre de convives, le régime indiqué et une envie formulée en texte libre. Le champ d’envie est actuellement reçu par le serveur mais ignoré par cette recherche. Pour chercher un plat par son nom, un outil distinct transmet son nom court et, si vous en indiquez, vos contraintes alimentaires. Si des contraintes sont transmises avec le nom, le serveur refuse cette recherche et renvoie une indication ; il ne vérifie pas si un plat respecte ces contraintes. Le serveur reçoit les arguments des outils, pas le reste de votre conversation. Le traitement de la conversation dans l’assistant externe dépend du service utilisé.
    </p>
    <p className="mt-3">
      Le code du serveur prévoit l’envoi à PostHog d’événements techniques ; quand cet envoi est activé, ils peuvent contenir le nom de l’événement (par exemple une recherche, un résultat vide, une mesure de latence ou un quota refusé), le type de client, des compteurs d’ingrédients et de résultats, la durée de la recherche, une étape ou un motif d’erreur métier. Ces exemples ne couvrent pas tous les événements ni toutes les erreurs. Chaque événement reçoit un identifiant aléatoire distinct ; un nouvel identifiant est généré pour chaque événement. Le texte des ingrédients n’est pas inclus dans ces événements. La redirection vers l’application ne déclenche pas à elle seule l’événement de clic : une route de suivi distincte doit être appelée ; si elle l’est, elle transmet l’identifiant public de la recette.
    </p>
    <p className="mt-3">
      Le serveur conserve en mémoire un cache de recherche pendant dix minutes au maximum. Sa clé utilise notamment les identifiants des ingrédients reconnus, les exclusions normalisées et les filtres de recherche. Pour limiter les abus, l’adresse IP transmise par le proxy sert aussi à appliquer des quotas ; les clés de quota sont configurées pour expirer après trente minutes pour les recherches et deux heures pour les requêtes de protocole.
    </p>
    <h2 className="text-xl font-semibold mt-6 mb-2">Sécurité</h2>
    <p>
      Nous mettons en œuvre des mesures de sécurité pour protéger vos informations contre tout accès non autorisé.
    </p>
    <h2 className="text-xl font-semibold mt-6 mb-2">Éditeur du site</h2>
    <p className="mb-2">
      <strong>Le site Yummeal est la propriété de la société Yidla.</strong>
    </p>
    <ul className="list-disc pl-6 space-y-1">
      <li><strong>Nom complet :</strong> Yidla (YIDLA)</li>
      <li><strong>Raison sociale :</strong> YIDLA</li>
      <li><strong>Numéro Siren :</strong> 898271184</li>
      <li><strong>Numéro Siret :</strong> 89827118400019 (siège de l'entreprise)</li>
      <li><strong>Numéro TVA intracommunautaire :</strong> FR13898271184</li>
      <li><strong>Greffe :</strong> RCS Versailles</li>
    </ul>
    <h2 className="text-xl font-semibold mt-6 mb-2">Contact</h2>
    <p>
      Pour toute question concernant la confidentialité, contactez-nous à {CONTACT_EMAIL}.
    </p>
  </div>
);

export default PrivacyPolicy;
