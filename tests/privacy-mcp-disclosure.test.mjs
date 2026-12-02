import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read } from './lib/sources.mjs';

test('la politique décrit les données échangées par le connecteur MCP', () => {
  const policy = read('src/PrivacyPolicy.tsx');

  assert.match(policy, /connecteur public MCP de Yummeal/);
  assert.match(policy, /ingrédients et contraintes/);
  assert.match(policy, /ne demande pas de compte Yummeal/);
  assert.match(policy, /non le reste de votre conversation/);
  assert.match(policy, /traitement de la conversation dans l’assistant externe dépend du service utilisé/);
});

test('la politique nomme les mesures et prestataires observés sans promettre une rétention inconnue', () => {
  const policy = read('src/PrivacyPolicy.tsx');

  assert.match(policy, /PostHog/);
  assert.match(policy, /compteurs d’ingrédients et de résultats/);
  assert.match(policy, /durée de la recherche et son statut/);
  assert.match(policy, /Le texte des ingrédients n’est pas inclus/);
  assert.match(policy, /identifiant public de la recette/);
  assert.match(policy, /cache de recherche pendant dix minutes au maximum/);
  assert.match(policy, /adresse IP transmise par le proxy/);
  assert.match(policy, /expirer après trente minutes .* et deux heures/);
  assert.doesNotMatch(policy, /Nous ne partageons pas vos données avec des tiers/);
  assert.doesNotMatch(policy, /Aucune donnée personnelle sensible n’est requise/);
  assert.doesNotMatch(policy, /PostHog.{0,200}conservées? pendant \d+ jours/i);
});
