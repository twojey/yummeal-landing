import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveMcpLocale } from '../src/mcp-open/locale.mjs';

test('prefers the first supported language in the browser preference list', () => {
  assert.equal(resolveMcpLocale(['de-DE', 'zh-Hans-CN', 'fr-FR'], 'en-US'), 'zh');
});

test('normalizes region and underscore tags before matching supported languages', () => {
  assert.equal(resolveMcpLocale(['de', 'pl_PL'], 'en-US'), 'pl');
});

test('uses navigator.language when the preference list has no supported locale', () => {
  assert.equal(resolveMcpLocale(['de-DE', 'es-ES'], 'zh-CN'), 'zh');
});

test('falls back to English when no browser preference is supported', () => {
  assert.equal(resolveMcpLocale(['de-DE', 'es-ES'], 'it-IT'), 'en');
  assert.equal(resolveMcpLocale([], undefined), 'en');
});

test('prefers a supported locale explicitly requested by the recipe link', () => {
  assert.equal(resolveMcpLocale(['en-US'], 'en-US', 'fr'), 'fr');
  assert.equal(resolveMcpLocale(['en-US'], 'en-US', 'zh-Hans'), 'zh');
});

test('ignores unsupported requested locales and falls back to browser preferences', () => {
  assert.equal(resolveMcpLocale(['pl-PL'], 'en-US', 'de-DE'), 'pl');
});
