import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults and empty credentials without argument', () => {
  const config = normalizeConfig();
  assert.equal(config.poll_frequency, DEFAULT_CONFIG.poll_frequency);
  assert.equal(config.email, '');
  assert.equal(config.password, '');
});

test('normalizeConfig trims the email and coerces the interval', () => {
  const config = normalizeConfig({ email: ' a@b.c ', password: 'x', poll_frequency: '300' });
  assert.equal(config.email, 'a@b.c');
  assert.equal(config.poll_frequency, 300);
});

test('the interval never goes under one minute', () => {
  assert.equal(normalizeConfig({ poll_frequency: 5 }).poll_frequency, 60);
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 120);
});
