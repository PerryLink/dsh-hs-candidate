export interface TariffScheduleSnapshot {
  readonly snapshotId: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly mfnRatesBps: Readonly<Record<string, number>>;
}

export interface HsCandidateInput {
  readonly hsCode: string;
  readonly description: string;
  readonly confidenceScore: number;
  readonly declaredValueText: string;
}

export interface RankedHsCandidate {
  readonly hsCode: string;
  readonly mfnRateBps: number;
  readonly estimatedDutyFormatted: string;
  readonly confidenceScore: number;
}

export interface DomainResultV1<T> {
  readonly schemaVersion: 'DomainResult/v1';
  readonly domain: 'hs-candidate';
  readonly pinnedSnapshotId: string;
  readonly disclaimer: string;
  readonly data: T;
  readonly warnings: readonly string[];
}

function parseCents(raw: string): bigint {
  const clean = raw.trim().replace(/[,_\s¥$]/g, '');
  if (!/^\d+(\.\d+)?$/.test(clean)) throw new Error(`Invalid customs value: ${raw}`);
  const [w, f = ''] = clean.split('.');
  return BigInt(w ?? '0') * 100n + BigInt(f.padEnd(2, '0').slice(0, 2));
}

function formatCents(v: bigint): string {
  return `${(v / 100n).toString()}.${(v % 100n).toString().padStart(2, '0')}`;
}

export function rankHsCandidatesV2(
  candidates: readonly HsCandidateInput[],
  snapshot: TariffScheduleSnapshot,
  asOfDate: string,
): DomainResultV1<readonly RankedHsCandidate[]> {
  const warnings: string[] = [];
  if (asOfDate < snapshot.effectiveFrom || asOfDate > snapshot.effectiveTo) {
    warnings.push(`Tariff snapshot ${snapshot.snapshotId} is outside effective period.`);
  }
  const ranked = candidates
    .map((c) => {
      if (!/^\d{8,10}$/.test(c.hsCode)) {
        warnings.push(`HS code ${c.hsCode} is not 8-10 digits.`);
      }
      const rateBps = snapshot.mfnRatesBps[c.hsCode] ?? 0;
      const value = parseCents(c.declaredValueText);
      const duty = (value * BigInt(rateBps) + 5000n) / 10000n;
      return {
        hsCode: c.hsCode,
        mfnRateBps: rateBps,
        estimatedDutyFormatted: formatCents(duty),
        confidenceScore: c.confidenceScore,
      };
    })
    .sort((a, b) => b.confidenceScore - a.confidenceScore);

  return {
    schemaVersion: 'DomainResult/v1',
    domain: 'hs-candidate',
    pinnedSnapshotId: snapshot.snapshotId,
    disclaimer: 'Advisory HS classification candidate list only; not a binding customs ruling.',
    data: ranked,
    warnings,
  };
}
