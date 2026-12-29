import { ALL_CASES } from '../src/data/cases';
import { CHAPTERS } from '../src/data/meta';
import type { DetectiveCase } from '../src/types/game';

interface AuditIssue {
  severity: 'P0' | 'P1' | 'P2' | 'P3';
  caseId: string;
  field: string;
  message: string;
}

const issues: AuditIssue[] = [];
const seenCaseIds = new Set<string>();
const seenCaseNumbers = new Set<number>();
const seenTitlesBn = new Set<string>();
const seenEvidenceIds = new Set<string>();
const seenSuspectIds = new Set<string>();
const seenDialogueIds = new Set<string>();

let dataValidated = 0;
let logicValidated = 0;

function hasBengali(text: string): boolean {
  return /[\u0980-\u09FF]/.test(text);
}

for (const c of ALL_CASES as DetectiveCase[]) {
  let caseDataOk = true;
  let caseLogicOk = true;

  // Duplicate case ID / number / title
  if (seenCaseIds.has(c.id)) {
    issues.push({ severity: 'P0', caseId: c.id, field: 'id', message: `Duplicate case ID: ${c.id}` });
    caseDataOk = false;
  }
  seenCaseIds.add(c.id);

  if (seenCaseNumbers.has(c.number)) {
    issues.push({ severity: 'P0', caseId: c.id, field: 'number', message: `Duplicate case number: ${c.number}` });
    caseDataOk = false;
  }
  seenCaseNumbers.add(c.number);

  if (seenTitlesBn.has(c.titleBn)) {
    issues.push({ severity: 'P2', caseId: c.id, field: 'titleBn', message: `Duplicate Bengali title: ${c.titleBn}` });
    caseDataOk = false;
  }
  seenTitlesBn.add(c.titleBn);

  // Valid chapter
  const chapter = CHAPTERS.find((ch) => ch.id === c.chapterId);
  if (!chapter) {
    issues.push({ severity: 'P0', caseId: c.id, field: 'chapterId', message: `Invalid chapterId: ${c.chapterId}` });
    caseDataOk = false;
  }

  // Bengali strings check
  for (const [k, v] of [
    ['titleBn', c.titleBn],
    ['locationBn', c.locationBn],
    ['summaryBn', c.summaryBn],
    ['introNarrationBn', c.introNarrationBn],
    ['victimProfileBn', c.victimProfileBn],
    ['finalReportBn', c.finalReportBn],
    ['redHerringBn', c.redHerringBn],
  ] as const) {
    if (!v || !v.trim()) {
      issues.push({ severity: 'P1', caseId: c.id, field: k, message: `Empty required Bengali field: ${k}` });
      caseDataOk = false;
    } else if (!hasBengali(v)) {
      issues.push({ severity: 'P2', caseId: c.id, field: k, message: `Field lacks Bengali script: ${k}` });
    }
  }

  // Minimum 4 distinct suspects
  if (c.suspects.length < 4) {
    issues.push({ severity: 'P1', caseId: c.id, field: 'suspects', message: `Fewer than 4 suspects (${c.suspects.length})` });
    caseDataOk = false;
  }

  const localSuspectNames = new Set<string>();
  const localEvIds = new Set<string>();
  let contradictionCount = 0;

  for (const ev of c.evidence) {
    if (seenEvidenceIds.has(ev.id)) {
      issues.push({ severity: 'P0', caseId: c.id, field: 'evidence.id', message: `Duplicate evidence ID: ${ev.id}` });
      caseDataOk = false;
    }
    seenEvidenceIds.add(ev.id);
    localEvIds.add(ev.id);

    if (ev.x < 5 || ev.x > 95 || ev.y < 5 || ev.y > 95) {
      issues.push({ severity: 'P2', caseId: c.id, field: `evidence.${ev.id}`, message: `Coordinates near/outside edge: (${ev.x}, ${ev.y})` });
    }
    if (!ev.descriptionBn?.trim() || !ev.forensicNoteBn?.trim()) {
      issues.push({ severity: 'P1', caseId: c.id, field: `evidence.${ev.id}`, message: `Missing Bengali description/forensic note` });
      caseDataOk = false;
    }
  }

  if (c.evidence.length < c.requiredEvidenceCount) {
    issues.push({ severity: 'P0', caseId: c.id, field: 'requiredEvidenceCount', message: `requiredEvidenceCount (${c.requiredEvidenceCount}) > evidence.length (${c.evidence.length})` });
    caseLogicOk = false;
  }

  for (const s of c.suspects) {
    if (seenSuspectIds.has(s.id)) {
      issues.push({ severity: 'P0', caseId: c.id, field: 'suspect.id', message: `Duplicate suspect ID: ${s.id}` });
      caseDataOk = false;
    }
    seenSuspectIds.add(s.id);

    if (localSuspectNames.has(s.nameBn)) {
      issues.push({ severity: 'P1', caseId: c.id, field: 'suspect.nameBn', message: `Duplicate suspect name in case: ${s.nameBn}` });
      caseLogicOk = false;
    }
    localSuspectNames.add(s.nameBn);

    if (!s.bioBn?.trim() || !s.alibiBn?.trim() || !s.motiveBn?.trim()) {
      issues.push({ severity: 'P1', caseId: c.id, field: `suspect.${s.id}`, message: `Incomplete suspect profile (bio/alibi/motive)` });
      caseDataOk = false;
    }
    if (!s.dialogues || s.dialogues.length === 0) {
      issues.push({ severity: 'P1', caseId: c.id, field: `suspect.${s.id}.dialogues`, message: `Suspect has no dialogue options` });
      caseLogicOk = false;
    }

    for (const d of s.dialogues) {
      if (seenDialogueIds.has(d.id)) {
        issues.push({ severity: 'P0', caseId: c.id, field: 'dialogue.id', message: `Duplicate dialogue ID: ${d.id}` });
        caseDataOk = false;
      }
      seenDialogueIds.add(d.id);

      if (d.contradictionEvidenceId) {
        contradictionCount++;
        if (!localEvIds.has(d.contradictionEvidenceId)) {
          issues.push({
            severity: 'P0',
            caseId: c.id,
            field: `dialogue.${d.id}`,
            message: `Invalid contradictionEvidenceId: ${d.contradictionEvidenceId}`,
          });
          caseLogicOk = false;
        }
        if (!d.contradictionReplyBn?.trim()) {
          issues.push({ severity: 'P1', caseId: c.id, field: `dialogue.${d.id}`, message: `Missing contradictionReplyBn` });
          caseLogicOk = false;
        }
      }
    }
  }

  // Must have at least one discoverable contradiction
  if (contradictionCount === 0) {
    issues.push({ severity: 'P1', caseId: c.id, field: 'contradictions', message: `Case has zero discoverable contradictions` });
    caseLogicOk = false;
  }

  // Check duplicate/weird initials or portrait mismatches
  for (const s of c.suspects) {
    if (s.portraitType === 'photo_woman' && s.gender === 'M') {
      issues.push({ severity: 'P2', caseId: c.id, field: `suspect.${s.id}.portraitType`, message: `Male suspect (${s.nameBn}) assigned female photoreal portrait!` });
    }
    if (s.portraitType === 'photo_man_ref' && s.gender === 'F') {
      issues.push({ severity: 'P2', caseId: c.id, field: `suspect.${s.id}.portraitType`, message: `Female suspect (${s.nameBn}) assigned male portrait!` });
    }
  }

  // Check English typos or Bengali spelling anomalies in case titles/culprit names
  if (c.titleBn.includes('সায়ন') || c.victimProfileBn.includes('সায়ন') || c.titleBn.includes('গায়িকা') || c.locationBn.includes('ওয়েটার')) {
    issues.push({ severity: 'P3', caseId: c.id, field: 'bengali_norm', message: `Minor Unicode normalization variation (য় vs য+়)` });
  }

  // Check Deduction Answer Validity
  const d = c.deduction;
  const checkOpt = (opts: { id: string; labelBn: string }[], correctId: string, name: string) => {
    const matches = opts.filter((o) => o.id === correctId);
    if (matches.length !== 1) {
      issues.push({ severity: 'P0', caseId: c.id, field: `deduction.${name}`, message: `Invalid correct ID "${correctId}"` });
      caseLogicOk = false;
    }
    if (opts.length < 3) {
      issues.push({ severity: 'P2', caseId: c.id, field: `deduction.${name}`, message: `Fewer than 3 options` });
    }
  };
  checkOpt(d.whatOptions, d.correctWhatId, 'what');
  checkOpt(d.whoOptions, d.correctWhoId, 'who');
  checkOpt(d.whyOptions, d.correctWhyId, 'why');
  checkOpt(d.proofOptions, d.correctProofId, 'proof');

  // Check timeline
  if (!c.timeline || c.timeline.length < 3) {
    issues.push({ severity: 'P2', caseId: c.id, field: 'timeline', message: `Timeline has fewer than 3 entries` });
  }

  // Check hints
  if (!c.hintsBn || c.hintsBn.length < 2) {
    issues.push({ severity: 'P2', caseId: c.id, field: 'hintsBn', message: `Fewer than 2 hints` });
  }

  // Check Bengali spelling/weird typos we might have written in handcrafted/catalog
  for (const s of c.suspects) {
    if (s.bioBn.includes('এলাকায়') || s.statementSummaryBn.includes('এলাকায়') || s.nameBn.includes('অমিতাব')) {
      issues.push({ severity: 'P3', caseId: c.id, field: `spelling.${s.id}`, message: `Check Bengali spelling in suspect: ${s.nameBn}` });
    }
  }

  if (caseDataOk) dataValidated++;
  if (caseDataOk && caseLogicOk) logicValidated++;
}

// Check chapter distribution
const chapterCounts = CHAPTERS.map((ch) => ({
  chapterId: ch.id,
  count: ALL_CASES.filter((c) => c.chapterId === ch.id).length,
}));
for (const cc of chapterCounts) {
  if (cc.count < 10) {
    issues.push({ severity: 'P1', caseId: `chapter-${cc.chapterId}`, field: 'count', message: `Chapter ${cc.chapterId} has only ${cc.count} cases (expected >= 10)` });
  }
}

console.log('=== ANTORALE CASE DATABASE AUDIT ===');
console.log(`Total cases: ${ALL_CASES.length}`);
console.log(`Data validated (strict): ${dataValidated}/${ALL_CASES.length}`);
console.log(`Logic validated (strict): ${logicValidated}/${ALL_CASES.length}`);
console.log('Chapter counts:', chapterCounts.map((c) => `Ch${c.chapterId}:${c.count}`).join(', '));
console.log(`Total issues found: ${issues.length}`);

const bySev = { P0: 0, P1: 0, P2: 0, P3: 0 };
for (const i of issues) bySev[i.severity]++;
console.log('Severity breakdown:', bySev);

if (issues.length > 0) {
  console.log('\n--- Issues ---');
  for (const i of issues.slice(0, 60)) {
    console.log(`[${i.severity}] ${i.caseId} (${i.field}): ${i.message}`);
  }
  if (issues.length > 60) {
    console.log(`... and ${issues.length - 60} more`);
  }
}

process.exit(bySev.P0 > 0 || bySev.P1 > 0 ? 1 : 0);
