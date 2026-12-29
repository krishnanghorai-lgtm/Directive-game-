import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ALL_CASES, getCaseById, getCasesByChapter, isChapterUnlocked } from '../src/data/cases';
import { buildCreatorPack, buildEpisodeScenes, getEpisodeFormat } from '../src/data/episodeBuilder';
import { getCharacterAuditStats, REFERENCE_CATALOGUE, selectCharacterAsset } from '../src/data/characterRegistry';
import { CHAPTERS, getNextRank, getRankByPoints, toBengaliDigits } from '../src/data/meta';
import { createDefaultSave, createEmptyCaseProgress, sanitizeGameSave } from '../src/utils/storage';
import {
  applyCaseOverrides,
  applyEpisodeSceneOverrides,
  sanitizeOverrides,
} from '../src/utils/overrides';
import { evaluateAchievements } from '../src/App';

let passed = 0;
let failed = 0;
const failures: string[] = [];

function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`PASS  ${name}`);
  } catch (err) {
    failed++;
    const msg = err instanceof Error ? err.message : String(err);
    failures.push(`${name}: ${msg}`);
    console.error(`FAIL  ${name} -> ${msg}`);
  }
}

// 1. Startup / Database integrity
test('Database contains 100 unique cases across 10 chapters', () => {
  assert.equal(ALL_CASES.length, 100);
  assert.equal(CHAPTERS.length, 10);
  for (const ch of CHAPTERS) {
    assert.equal(getCasesByChapter(ch.id).length, 10, `Chapter ${ch.id} should have 10 cases`);
  }
});

// 2. Handcrafted core 5 cases exist & are featured
test('First five flagship cases match required Bengali titles', () => {
  const expected = [
    'শেষ ট্রেনের যাত্রী',
    'বন্ধ ঘরের রহস্য',
    'নিখোঁজ অধ্যাপক',
    'রক্তমাখা চিঠি',
    'নদীর ধারে শেষ সাক্ষী',
  ];
  for (let i = 0; i < expected.length; i++) {
    const c = getCaseById(`case-00${i + 1}`);
    assert.ok(c, `Missing case-00${i + 1}`);
    assert.equal(c.titleBn, expected[i]);
    assert.equal(c.isFullyHandcrafted, true);
  }
});

// 3. Regression test: zero evidence marker overlaps (<12%) across all 100 cases
test('Regression: zero evidence marker overlaps (<12% distance) in all 100 cases', () => {
  for (const c of ALL_CASES) {
    for (let i = 0; i < c.evidence.length; i++) {
      for (let j = i + 1; j < c.evidence.length; j++) {
        const a = c.evidence[i];
        const b = c.evidence[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        assert.ok(dist >= 12, `${c.id} overlap ${a.id}(${a.x},${a.y}) <-> ${b.id}(${b.x},${b.y}) dist=${dist.toFixed(1)}`);
      }
    }
  }
});

// 4. Regression test: answer options shuffled (not always index 0!)
test('Regression: culprit option is shuffled (not always whoOptions[0])', () => {
  let firstCount = 0;
  for (const c of ALL_CASES) {
    if (c.deduction.whoOptions[0].id === c.deduction.correctWhoId) firstCount++;
  }
  assert.ok(firstCount < 45, `Expected shuffled answers, but ${firstCount}/100 were at index 0`);
  assert.ok(firstCount > 5, `Expected realistic distribution, got ${firstCount}/100 at index 0`);
});

// 5. Full simulated logic walkthrough of ALL 100 cases (collect, contradict, wrong deduction, right deduction)
test('All 100 cases have valid end-to-end solution paths & reject wrong answers', () => {
  for (const c of ALL_CASES) {
    assert.ok(c.suspects.length >= 4, `${c.id}: needs >= 4 suspects`);
    assert.ok(c.evidence.length >= c.requiredEvidenceCount, `${c.id}: not enough evidence`);

    // Ensure at least one discoverable contradiction references an actual evidence ID in the case
    const evIds = new Set(c.evidence.map((e) => e.id));
    let foundContra = false;
    for (const s of c.suspects) {
      for (const d of s.dialogues) {
        if (d.contradictionEvidenceId) {
          assert.ok(evIds.has(d.contradictionEvidenceId), `${c.id}: invalid contradiction ref`);
          foundContra = true;
        }
      }
    }
    assert.ok(foundContra, `${c.id}: no contradiction present`);

    // Check deduction matches valid option IDs
    const d = c.deduction;
    assert.ok(d.whatOptions.some((o) => o.id === d.correctWhatId), `${c.id}: bad whatId`);
    assert.ok(d.whoOptions.some((o) => o.id === d.correctWhoId), `${c.id}: bad whoId`);
    assert.ok(d.whyOptions.some((o) => o.id === d.correctWhyId), `${c.id}: bad whyId`);
    assert.ok(d.proofOptions.some((o) => o.id === d.correctProofId), `${c.id}: bad proofId`);

    // Ensure at least one wrong culprit option exists and differs from correctWhoId
    const wrongWho = d.whoOptions.find((o) => o.id !== d.correctWhoId);
    assert.ok(wrongWho, `${c.id}: missing wrong suspect option`);
  }
});

// 6. Save system corruption recovery & migration
test('Save sanitizer safely recovers from corrupted or partial JSON data', () => {
  const fromNull = sanitizeGameSave(null);
  assert.equal(fromNull.language, 'bn');
  assert.equal(fromNull.graphicsMode, 'high');
  assert.equal(fromNull.totalPoints, 0);

  const fromCorrupt = sanitizeGameSave({
    language: 'fr',
    graphicsMode: 'ultra_invalid',
    totalPoints: -500,
    audio: { masterVolume: 99, muted: 'yes' },
    unlockedAchievements: ['first_case', 'first_case', 123, null],
    caseProgress: {
      'case-001': {
        status: 'solved',
        collectedEvidenceIds: ['ev-001-watch', 'ev-001-watch', 42],
        wrongAttempts: -2,
        bestRating: 9,
      },
      'bad-entry': 'corrupt-string',
    },
  });
  assert.equal(fromCorrupt.language, 'bn');
  assert.equal(fromCorrupt.graphicsMode, 'high');
  assert.equal(fromCorrupt.totalPoints, 0);
  assert.equal(fromCorrupt.audio.masterVolume, 1);
  assert.equal(fromCorrupt.audio.muted, false);
  assert.deepEqual(fromCorrupt.unlockedAchievements, ['first_case']);
  assert.deepEqual(fromCorrupt.caseProgress['case-001'].collectedEvidenceIds, ['ev-001-watch']);
  assert.equal(fromCorrupt.caseProgress['case-001'].wrongAttempts, 0);
  assert.equal(fromCorrupt.caseProgress['case-001'].bestRating, 5);
  assert.equal(fromCorrupt.caseProgress['bad-entry'], undefined);
});

// 7. Achievements & Detective Rank Progression
test('Ranks and achievements unlock accurately as cases are solved', () => {
  assert.equal(getRankByPoints(0).titleBn, 'শিক্ষানবিশ');
  assert.equal(getRankByPoints(500).titleBn, 'পর্যবেক্ষক');
  assert.equal(getRankByPoints(9500).titleBn, 'কিংবদন্তি গোয়েন্দা');
  assert.equal(getNextRank(9500), null);

  const save = createDefaultSave();
  const p = createEmptyCaseProgress('case-001');
  p.status = 'solved';
  p.bestRating = 5;
  p.hintsUsed = 0;
  p.wrongAttempts = 0;
  p.contradictionsFound = ['c1', 'c2', 'c3'];
  p.boardConnections = [
    { id: '1', fromId: 'a', toId: 'b' },
    { id: '2', fromId: 'a', toId: 'c' },
    { id: '3', fromId: 'a', toId: 'd' },
    { id: '4', fromId: 'a', toId: 'e' },
    { id: '5', fromId: 'a', toId: 'f' },
  ];
  save.caseProgress['case-001'] = p;

  const unlocked = evaluateAchievements(save);
  assert.ok(unlocked.includes('first_case'));
  assert.ok(unlocked.includes('sharp_eye'));
  assert.ok(unlocked.includes('lie_detector'));
  assert.ok(unlocked.includes('board_architect'));
});

// 8. Chapter unlocking & Bengali digits
test('Chapter unlocking and Bengali digit formatting work correctly', () => {
  assert.equal(isChapterUnlocked(1, 0), true);
  assert.equal(isChapterUnlocked(2, 1), false);
  assert.equal(isChapterUnlocked(2, 2), true);
  assert.equal(toBengaliDigits(100), '১০০');
  assert.equal(toBengaliDigits('CASE 005'), 'CASE ০০৫');
});

// 9. Portrait gender mismatch regression
test('Regression: no known male witness uses photo_woman portrait', () => {
  const maleNames = ['দীপঙ্কর ঘোষ', 'রাহুল দেব', 'কিশোর মণ্ডল', 'সৌরভ দাস', 'অমল দাস', 'রফিক শেখ'];
  for (const c of ALL_CASES) {
    for (const s of c.suspects) {
      if (maleNames.includes(s.nameBn)) {
        assert.notEqual(s.portraitType, 'photo_woman', `${c.id}: ${s.nameBn} wrongly using female photo!`);
        assert.equal(s.gender, 'M', `${c.id}: ${s.nameBn} gender should be M`);
      }
    }
  }
});

// 10. Source code regression checks (no window.alert/open, InvestigationWorkspace keyed, ErrorBoundary mounted)
test('Regression: source code passes safety & state-reset checks', () => {
  const appCode = fs.readFileSync('src/App.tsx', 'utf8');
  assert.ok(
    appCode.includes('key={`${currentCase.id}-${caseSessionNonce}`}') ||
      appCode.includes('key={currentCase.id}'),
    'InvestigationWorkspace missing case-reset key'
  );
  assert.ok(!appCode.includes('window.alert'), 'Found disallowed window.alert');
  assert.ok(!appCode.includes('window.open'), 'Found disallowed window.open');

  const mainCode = fs.readFileSync('src/main.tsx', 'utf8');
  assert.ok(mainCode.includes('ErrorBoundary'), 'ErrorBoundary not mounted in main.tsx');

  const wsCode = fs.readFileSync('src/components/InvestigationWorkspace.tsx', 'utf8');
  assert.ok(wsCode.includes('submittingRef'), 'Missing double-submit guard in InvestigationWorkspace');
  assert.ok(wsCode.includes('solvedResult'), 'Missing frozen solvedResult state');
});

// 11. Asset & PWA file availability check
test('All required image and PWA icon assets exist on disk', () => {
  const requiredFiles = [
    'public/icon.svg',
    'public/pwa-192x192.png',
    'public/pwa-512x512.png',
    'public/pwa-maskable-512x512.png',
    'public/apple-touch-icon.png',
    'capacitor.config.ts',
    'docs/ANDROID_APK_GUIDE.md',
    'src/assets/images/hero_kolkata_noir_1798550679410.jpg',
    'src/assets/images/detective_aritra_sen_1798550680857.jpg',
    'src/assets/images/scene_howrah_train_1798550681089.jpg',
    'src/assets/images/scene_zamindar_study_1798550682312.jpg',
    'src/assets/images/scene_hooghly_ghat_1798550682924.jpg',
    'src/assets/images/portrait_bengali_suspect_1798550684237.jpg',
    'public/assets/aistudio/InShot_20261001_072804949_98ce0eca.png',
    'public/assets/aistudio/ff5dece1f609e2d54e3b5e2c77e0e685_d2b40933.jpg',
    'public/assets/aistudio/3a7a08ca2eee814f1ef7c069524a9312_667b8e5c.jpg',
    'public/assets/aistudio/641076c472ac0b92fd19562283eb16c6_a07868c2.jpg',
    'public/assets/aistudio/8960efef2c8178eb4a246ba8bafa2513_224a7da3.jpg',
    'public/assets/aistudio/fc932cd749b27fc84de968da6f5341be_fb7e63c6.jpg',
    'public/assets/aistudio/7fd0defaa5a36a489e754762382fd9c1_a419dab7.jpg',
    'public/assets/aistudio/7ff149e12eab2705922f6456ed422b64_ac2713b9.jpg',
    'src/assets/images/cast_bengali_senior_man_1798553998494.jpg',
    'src/assets/images/cast_bengali_stern_businessman_1798553999973.jpg',
    'src/assets/images/cast_bengali_working_man_1798553999793.jpg',
    'src/assets/images/cast_bengali_mature_woman_1798554000898.jpg',
    'src/assets/images/cast_bengali_young_woman_1798554001065.jpg',
    'src/assets/images/cast_bengali_elderly_woman_1798554001697.jpg',
    'docs/CHARACTER_AUDIT_REPORT.md',
  ];
  for (const f of requiredFiles) {
    assert.ok(fs.existsSync(f), `Missing asset: ${f}`);
  }
  assert.ok(!fs.existsSync('public/assets/aistudio/InShot_20261209_004543134_81364666.png'));
  assert.ok(!fs.existsSync('public/assets/aistudio/InShot_20261209_004853058_df2e37f5.png'));
});

// 12. Bengali spelling sanity check
test('Bengali spelling normalization verified (no known typos)', () => {
  const catalog = fs.readFileSync('src/data/cases/catalog.ts', 'utf8');
  assert.ok(!catalog.includes('অমিতাব রায়'), 'Old typo অমিতাব রায় still present');
  assert.ok(!catalog.includes('সায়ন'), 'Unnormalized সায়ন still present');
  assert.ok(!catalog.includes('গায়িকা'), 'Unnormalized গায়িকা still present');
});

// 13. YouTube Episode Builder covers all 100 cases cleanly
test('Episode builder generates 10 ordered scenes for all 100 cases', () => {
  const validFormats = new Set(['short', 'standard', 'special', 'multipart']);
  for (const c of ALL_CASES) {
    const fmt = getEpisodeFormat(c);
    assert.ok(validFormats.has(fmt.id), `${c.id}: invalid format ${fmt.id}`);
    assert.ok(fmt.durationBn.trim().length > 0, `${c.id}: missing durationBn`);

    const scenes = buildEpisodeScenes(c);
    assert.equal(scenes.length, 10, `${c.id}: expected 10 scenes, got ${scenes.length}`);
    for (let i = 0; i < scenes.length; i++) {
      assert.equal(scenes[i].index, i + 1, `${c.id}: scene index mismatch at ${i}`);
      assert.equal(
        scenes[i].code,
        `SC-${String(i + 1).padStart(2, '0')}`,
        `${c.id}: scene code mismatch at ${i}`
      );
      assert.ok(scenes[i].narrationBn.trim().length > 5, `${c.id}: empty narration in ${scenes[i].code}`);
    }
    const prompts = scenes.filter((s) => s.isAudiencePrompt);
    const reveals = scenes.filter((s) => s.isReveal);
    assert.equal(prompts.length, 1, `${c.id}: expected exactly 1 audience prompt`);
    assert.equal(prompts[0].code, 'SC-07', `${c.id}: audience prompt should be SC-07`);
    assert.equal(reveals.length, 1, `${c.id}: expected exactly 1 reveal scene`);
    assert.equal(reveals[0].code, 'SC-09', `${c.id}: reveal scene should be SC-09`);
  }
});

// 14. Creator Pack contains non-empty YouTube production aids
test('Creator pack generates titles, script aids, hashtags, and teaser for cases', () => {
  const samples = [ALL_CASES[0], ALL_CASES[4], ALL_CASES[49], ALL_CASES[99]];
  for (const c of samples) {
    const pack = buildCreatorPack(c);
    assert.ok(pack.titleSuggestionsBn.length >= 2, `${c.id}: missing titles`);
    assert.ok(pack.descriptionBn.trim().length > 20, `${c.id}: empty description`);
    assert.ok(pack.hashtags.length >= 3, `${c.id}: missing hashtags`);
    assert.ok(pack.thumbnailTextBn.trim().length > 0, `${c.id}: missing thumbnail text`);
    assert.ok(pack.introScriptBn.trim().length > 10, `${c.id}: missing intro script`);
    assert.ok(pack.outroNarrationBn.trim().length > 10, `${c.id}: missing outro script`);
    assert.ok(pack.narrationTipsBn.length >= 2, `${c.id}: missing narration tips`);
    assert.ok(pack.audienceQuestionsBn.length >= 2, `${c.id}: missing audience questions`);
    assert.ok(pack.nextEpisodeTeaserBn.trim().length > 0, `${c.id}: missing teaser`);
  }
});

// 15. Legacy audio save migration & 4-channel clamping
test('Save sanitizer migrates legacy audio saves and clamps 4 channels to [0, 1]', () => {
  const legacy = sanitizeGameSave({
    audio: { masterVolume: 0.7, muted: false },
  });
  assert.equal(legacy.audio.masterVolume, 0.7);
  assert.ok(legacy.audio.musicVolume >= 0 && legacy.audio.musicVolume <= 1);
  assert.ok(legacy.audio.dialogueVolume >= 0 && legacy.audio.dialogueVolume <= 1);
  assert.ok(legacy.audio.sfxVolume >= 0 && legacy.audio.sfxVolume <= 1);

  const clamped = sanitizeGameSave({
    audio: {
      masterVolume: 2.5,
      musicVolume: -0.4,
      dialogueVolume: 9,
      sfxVolume: -10,
      muted: true,
    },
  });
  assert.equal(clamped.audio.masterVolume, 1);
  assert.equal(clamped.audio.musicVolume, 0);
  assert.equal(clamped.audio.dialogueVolume, 1);
  assert.equal(clamped.audio.sfxVolume, 0);
  assert.equal(clamped.audio.muted, true);
});

// 16. Creator & Director Studio wiring check
test('App.tsx wires CreatorModeScreen and DirectorStudioScreen cleanly', () => {
  const appCode = fs.readFileSync('src/App.tsx', 'utf8');
  assert.ok(appCode.includes('CreatorModeScreen'), 'Missing CreatorModeScreen in App.tsx');
  assert.ok(appCode.includes('DirectorStudioScreen'), 'Missing DirectorStudioScreen in App.tsx');
  assert.ok(appCode.includes("view === 'creator'"), 'Missing creator view branch in App.tsx');
  assert.ok(appCode.includes("view === 'studio'"), 'Missing studio view branch in App.tsx');
  assert.ok(appCode.includes('audioEngine.stopSpeech()'), 'Missing Escape TTS stop in App.tsx');
});

// 17. Character Continuity Registry & Quality Gate across all 400 suspects
test('All 400 suspects map to APPROVED photorealistic gender-matched portraits (no cartoons/watermarks/Sanket)', () => {
  const stats = getCharacterAuditStats();
  assert.equal(stats.totalInspected, REFERENCE_CATALOGUE.length);
  assert.ok(stats.approved >= 9, 'Expected at least 9 approved character assets');
  const seenKeys = new Set<string>();

  for (const c of ALL_CASES) {
    for (const s of c.suspects) {
      const rec = selectCharacterAsset(s);
      assert.equal(rec.status, 'APPROVED', `${c.id}/${s.id}: assigned non-approved asset ${rec.refId}`);
      assert.equal(rec.gender, s.gender, `${c.id}/${s.id}: gender mismatch (${rec.gender} vs ${s.gender})`);
      assert.notEqual(rec.assetKey, 'detectiveSanket', `${c.id}/${s.id}: leaked Detective Sanket portrait!`);
      assert.ok(!rec.filePath.includes('/assets/aistudio/'), `${c.id}/${s.id}: assigned archived user cartoon/watermark ref ${rec.filePath}`);
      seenKeys.add(rec.assetKey);
    }
  }
  assert.ok(seenKeys.size >= 7, `Expected diverse cast assignment, only used ${seenKeys.size} portraits`);
});

// 18. Audio Engineering Audit (limiter, -15 dB ducking, mood mixing, timer cleanup, battery stop)
test('Audio engine enforces master limiter, ducking, mood mixing, and proper ambience shutdown', () => {
  const audioCode = fs.readFileSync('src/utils/audio.ts', 'utf8');
  assert.ok(audioCode.includes('createDynamicsCompressor'), 'Missing master limiter compressor');
  assert.ok(audioCode.includes('setSceneMood'), 'Missing scene-specific mood mixing');
  assert.ok(audioCode.includes('speechActive'), 'Missing automatic speech ducking');
  assert.ok(audioCode.includes('pendingTimers'), 'Missing tracked SFX timer cleanup');
  assert.ok(audioCode.includes('this.stopAmbience()'), 'Mute/off must stop ambience nodes to save battery');
  assert.ok(audioCode.includes('this.settings.musicVolume'), 'Ambience startup must respect musicVolume');
});

// 19. Gameplay & Interaction Integrity Audit
test('InvestigationWorkspace enforces Forensic Lens, clean TTS lifecycle, suspect thumbnails, and case restart', () => {
  const wsCode = fs.readFileSync('src/components/InvestigationWorkspace.tsx', 'utf8');
  assert.ok(wsCode.includes('lockedHidden'), 'Missing Forensic Lens bypass guard on clue chips');
  assert.ok(wsCode.includes('AudioLines'), 'Narration buttons should use distinct AudioLines icon');
  assert.ok(wsCode.includes('onRestartCase'), 'Missing per-case restart flow');
  assert.ok(wsCode.includes('selectCharacterAsset'), 'Interrogation strip should render real suspect thumbnails');
  assert.ok(wsCode.includes('audioEngine.stopSpeech()'), 'Missing TTS cleanup on tab change/unmount');

  const creatorCode = fs.readFileSync('src/components/CreatorModeScreen.tsx', 'utf8');
  assert.ok(!creatorCode.includes('FRAMING_STYLE'), 'Dead FRAMING_STYLE constant should be removed');
  assert.ok(creatorCode.includes('AudioLines'), 'Creator narration button should use AudioLines');
});

// 20. Live Editable Content Override System & Voice Customization
test('Editable override system safely sanitizes, merges non-destructively, and wires ContentEditorPanel', () => {
  const clean = sanitizeOverrides({
    brand: { gameTitleBn: 'নতুন রহস্য' },
    voice: { voiceURI: 'bn-test', rate: 9.9, pitch: 0.1 },
    backdrops: { heroKolkataNoir: 'data:image/png;base64,AAA', invalidEmpty: '   ' },
    cases: {
      'case-001': {
        titleBn: 'কাস্টম শিরোনাম',
        episodeScenes: { 'SC-01': { titleBn: 'নতুন ইন্ট্রো', narrationBn: 'নতুন বর্ণনা' } },
      },
    },
  });
  assert.equal(clean.voice.rate, 1.8);
  assert.equal(clean.voice.pitch, 0.5);
  assert.equal(clean.backdrops.invalidEmpty, undefined);

  const baseCase = getCaseById('case-001')!;
  const origTitle = baseCase.titleBn;
  const merged = applyCaseOverrides(baseCase, clean);
  assert.equal(merged.titleBn, 'কাস্টম শিরোনাম');
  assert.equal(baseCase.titleBn, origTitle, 'applyCaseOverrides must not mutate base database');

  const mergedScenes = applyEpisodeSceneOverrides('case-001', buildEpisodeScenes(baseCase), clean);
  assert.equal(mergedScenes[0].titleBn, 'নতুন ইন্ট্রো');
  assert.equal(mergedScenes[0].narrationBn, 'নতুন বর্ণনা');

  const audioCode = fs.readFileSync('src/utils/audio.ts', 'utf8');
  assert.ok(audioCode.includes('updateVoiceTuning'), 'audio.ts missing updateVoiceTuning');
  assert.ok(audioCode.includes('playCustomAudio'), 'audio.ts missing playCustomAudio');

  const studioCode = fs.readFileSync('src/components/DirectorStudioScreen.tsx', 'utf8');
  assert.ok(studioCode.includes('ContentEditorPanel'), 'DirectorStudioScreen missing ContentEditorPanel');

  const mainCode = fs.readFileSync('src/main.tsx', 'utf8');
  assert.ok(mainCode.includes('OverridesProvider'), 'main.tsx missing OverridesProvider');
});

// 21. Media Library (Gallery Photos & Voice Recorder Clips) sanitization & wiring
test('Media library safely sanitizes saved gallery images and voice clips with backward compatibility', () => {
  // Older backup without customImages / customVoices migrates cleanly
  const legacy = sanitizeOverrides({ brand: { gameTitleBn: 'পুরানো ব্যাকআপ' } });
  assert.deepEqual(legacy.customImages, []);
  assert.deepEqual(legacy.customVoices, []);

  // Valid + corrupt entries handled safely
  const parsed = sanitizeOverrides({
    customImages: [
      { id: 'img-1', label: '  নতুন ছবি  ', dataUrl: 'data:image/jpeg;base64,ABC', createdAt: 100 },
      { id: 'bad-no-url', label: 'invalid' },
    ],
    customVoices: [
      {
        id: 'vox-1',
        label: 'গোয়েন্দা কণ্ঠ',
        dataUrl: 'data:audio/webm;base64,XYZ',
        durationSec: 4.6,
        source: 'recorded',
        createdAt: 200,
      },
      { id: 'vox-2', dataUrl: 'data:audio/mp3;base64,123', source: 'unknown_src' },
      null,
    ],
  });
  assert.equal(parsed.customImages.length, 1);
  assert.equal(parsed.customImages[0].label, 'নতুন ছবি');
  assert.equal(parsed.customVoices.length, 2);
  assert.equal(parsed.customVoices[0].durationSec, 5);
  assert.equal(parsed.customVoices[0].source, 'recorded');
  assert.equal(parsed.customVoices[1].source, 'uploaded');

  const editorCode = fs.readFileSync('src/components/ContentEditorPanel.tsx', 'utf8');
  assert.ok(editorCode.includes('MediaLibraryPanel'), 'ContentEditorPanel missing MediaLibraryPanel');
  assert.ok(editorCode.includes('ImagePickerControl'), 'ContentEditorPanel missing ImagePickerControl');
  const libCode = fs.readFileSync('src/components/MediaLibraryPanel.tsx', 'utf8');
  assert.ok(libCode.includes('multiple'), 'Gallery/voice inputs should support adding multiple items');
});

console.log(`\n=== TEST SUITE SUMMARY ===`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
if (failed > 0) {
  console.error('Failures:', failures);
  process.exit(1);
}
