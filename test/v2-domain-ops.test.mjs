import test from 'node:test';
import assert from 'node:assert/strict';
import { rankHsCandidatesV2 } from '../lib/v2-domain-ops.js';

test('rankHsCandidatesV2 ranks candidates and computes fixed-point MFN duty', () => {
  const res = rankHsCandidatesV2(
    [
      { hsCode: '8471300000', description: 'Laptop', confidenceScore: 0.92, declaredValueText: '10,000.00' },
      { hsCode: '8517629900', description: 'Comm module', confidenceScore: 0.75, declaredValueText: '10,000.00' },
    ],
    {
      snapshotId: 'tariff-2026',
      effectiveFrom: '2026-01-01',
      effectiveTo: '2026-12-31',
      mfnRatesBps: { '8471300000': 0, '8517629900': 800 },
    },
    '2026-05-01',
  );
  assert.equal(res.schemaVersion, 'DomainResult/v1');
  assert.equal(res.data[0]?.hsCode, '8471300000');
  assert.equal(res.data[1]?.estimatedDutyFormatted, '800.00');
});
