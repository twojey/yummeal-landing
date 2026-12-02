import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read } from './lib/sources.mjs';

test('la politique décrit les données échangées par le connecteur MCP', () => {
  const policy = read('src/PrivacyPolicy.tsx');

  assert.match(policy, /outils publics de recherche de recettes, sans liaison de compte Yummeal/);
  assert.match(policy, /ingrédients, les exclusions alimentaires, le temps maximal, le nombre de convives, le régime indiqué/);
  assert.match(policy, /une envie formulée en texte libre/);
  assert.match(policy, /champ d’envie est actuellement reçu par le serveur mais ignoré par cette recherche/);
  assert.match(policy, /outil distinct transmet son nom court/);
  assert.match(policy, /vos contraintes alimentaires/);
  assert.match(policy, /Si des contraintes sont transmises avec le nom, le serveur refuse cette recherche/);
  assert.match(policy, /il ne vérifie pas si un plat respecte ces contraintes/);
  assert.match(policy, /pas le reste de votre conversation/);
  assert.match(policy, /traitement de la conversation dans l’assistant externe dépend du service utilisé/);
  assert.match(policy, /Lorsque le suivi est activé, certaines informations techniques du connecteur public MCP peuvent aussi servir à mesurer le fonctionnement de la recherche/);
});

test('la politique nomme les mesures et prestataires observés sans promettre une rétention inconnue', () => {
  const policy = read('src/PrivacyPolicy.tsx');

  assert.match(policy, /Lorsque le suivi est activé dans la configuration du serveur et que la clé <code>POSTHOG_API_KEY<\/code> est renseignée/);
  assert.match(policy, /<code>mcp_tool_called<\/code>/);
  assert.match(policy, /<code>mcp_zero_results<\/code>/);
  assert.match(policy, /<code>mcp_db_latency<\/code>/);
  assert.match(policy, /<code>mcp_quota_refused<\/code>/);
  assert.match(policy, /compteurs d’ingrédients et de résultats/);
  assert.match(policy, /l’étape ou la raison d’un résultat vide/);
  assert.match(policy, /identifiant aléatoire distinct/);
  assert.match(policy, /Le texte des ingrédients n’est pas inclus dans ces événements PostHog/);
  assert.match(policy, /journaux techniques du serveur/);
  assert.match(policy, /motifs de requêtes rejetées et des erreurs techniques de recherche/);
  assert.match(policy, /clé <code>mcp-proto:&lt;IP résolue&gt;<\/code>/);
  assert.match(policy, /<code>mcp_deeplink_opened<\/code>/);
  assert.match(policy, /la redirection GET vers l’application ne l’appelle pas automatiquement/);
  assert.match(policy, /identifiant public de la recette/);
  assert.match(policy, /cache de recherche pendant dix minutes au maximum/);
  assert.match(policy, /adresse IP transmise par le proxy/);
  assert.match(policy, /expirer après trente minutes .* et deux heures/);
  assert.doesNotMatch(policy, /Nous ne partageons pas vos données avec des tiers/);
  assert.doesNotMatch(policy, /Aucune donnée personnelle sensible n’est requise/);
  assert.doesNotMatch(policy, /PostHog.{0,200}conservées? pendant \d+ jours/i);
});

test('la politique distingue l’endpoint MCP protégé des outils publics', () => {
  const policy = read('src/PrivacyPolicy.tsx');

  assert.match(policy, /Accès MCP avec authentification/);
  assert.match(policy, /adresse MCP distincte, protégée par OAuth/);
  assert.match(policy, /requêtes sans authentification valide y sont refusées/);
  assert.match(policy, /traitements associés aux appels authentifiés sont distincts des recherches publiques/);
  assert.doesNotMatch(policy, /compte_yummeal|60 secondes au maximum/);
});
