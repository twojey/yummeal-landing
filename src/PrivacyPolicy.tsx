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
      Vos données sont utilisées pour fournir les services Yummeal. Lorsque le suivi est activé, certaines informations techniques du connecteur public MCP peuvent aussi servir à mesurer le fonctionnement de la recherche.
    </p>
    <h2 className="text-xl font-semibold mt-6 mb-2">Connecteur public de recherche MCP</h2>
    <p>
      Cette information concerne les outils publics de recherche de recettes, sans liaison de compte Yummeal. Pour chercher à partir des ingrédients, l’assistant peut transmettre les ingrédients, les exclusions alimentaires, le temps maximal, le nombre de convives, le régime indiqué et une envie formulée en texte libre. Le champ d’envie est actuellement reçu par le serveur mais ignoré par cette recherche. Pour chercher un plat par son nom, un outil distinct transmet son nom court et, si vous en indiquez, vos contraintes alimentaires. Si des contraintes sont transmises avec le nom, le serveur refuse cette recherche et renvoie une indication ; il ne vérifie pas si un plat respecte ces contraintes. Le serveur reçoit les arguments des outils, pas le reste de votre conversation. Le traitement de la conversation dans l’assistant externe dépend du service utilisé.
    </p>
    <p className="mt-3">
      Lorsque le suivi est activé dans la configuration du serveur et que la clé <code>POSTHOG_API_KEY</code> est renseignée, le serveur tente d’envoyer à PostHog des événements techniques MCP, notamment <code>mcp_tool_called</code>, <code>mcp_zero_results</code>, <code>mcp_db_latency</code> et <code>mcp_quota_refused</code>. Selon l’événement, les propriétés peuvent inclure le type de client, des compteurs d’ingrédients et de résultats, la durée de recherche, l’étape ou la raison d’un résultat vide, ou le délai indiqué après un quota refusé. Chaque événement reçoit un identifiant aléatoire distinct, renouvelé pour l’événement suivant. Le texte des ingrédients n’est pas inclus dans ces événements PostHog.
    </p>
    <p className="mt-3">
      Ces événements PostHog sont distincts des journaux techniques du serveur. Le code consigne aussi des diagnostics de requêtes MCP, des motifs de requêtes rejetées et des erreurs techniques de recherche. Certains avertissements du limiteur de protocole peuvent inclure la clé <code>mcp-proto:&lt;IP résolue&gt;</code>. Le code prévoit un événement PostHog <code>mcp_deeplink_opened</code> lorsqu’une route de suivi distincte est appelée ; la redirection GET vers l’application ne l’appelle pas automatiquement. Si cet événement est envoyé, il comprend l’identifiant public de la recette.
    </p>
    <p className="mt-3">
      Le serveur conserve en mémoire un cache de recherche pendant dix minutes au maximum. Sa clé utilise notamment les identifiants des ingrédients reconnus, les exclusions normalisées et les filtres de recherche. Pour limiter les abus, l’adresse IP transmise par le proxy sert aussi à appliquer des quotas ; les clés de quota sont configurées pour expirer après trente minutes pour les recherches et deux heures pour les requêtes de protocole.
    </p>
    <h2 className="text-xl font-semibold mt-6 mb-2">Accès MCP avec authentification</h2>
    <p>
      Le serveur expose une adresse MCP distincte, protégée par OAuth. Les requêtes sans authentification valide y sont refusées. Les traitements associés aux appels authentifiés sont distincts des recherches publiques décrites ci-dessus.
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
