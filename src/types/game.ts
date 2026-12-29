export type LanguageMode = 'bn' | 'en';

export type ExpressionState =
  | 'neutral'
  | 'happy'
  | 'nervous'
  | 'angry'
  | 'sad'
  | 'crying'
  | 'shocked'
  | 'suspicious'
  | 'fearful'
  | 'evasive'
  | 'confused'
  | 'broken';

export type CaseDifficulty = 'সহজ' | 'মধ্যম' | 'কঠিন' | 'অত্যন্ত কঠিন';

export type CaseCategory =
  | 'হত্যা রহস্য'
  | 'নিখোঁজ ব্যক্তি'
  | 'প্রতারণা'
  | 'চুরি'
  | 'ব্ল্যাকমেইল'
  | 'পরিচয় রহস্য'
  | 'ঐতিহাসিক রহস্য'
  | 'পারিবারিক গোপনীয়তা'
  | 'মনস্তাত্ত্বিক রহস্য';

export type ScreenView =
  | 'title'
  | 'cases'
  | 'investigate'
  | 'creator'
  | 'studio'
  | 'notebook'
  | 'board'
  | 'achievements'
  | 'settings'
  | 'about';

export type InvestigationTab =
  | 'scene'
  | 'interrogate'
  | 'board'
  | 'notebook'
  | 'deduce';

export interface Chapter {
  id: number;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  locationBn: string;
  backdrop: 'heroKolkataNoir' | 'sceneHowrah' | 'sceneStudy' | 'sceneGhat';
  requiredSolved: number;
}

export interface EvidenceItem {
  id: string;
  nameBn: string;
  nameEn: string;
  categoryBn: string;
  descriptionBn: string;
  forensicNoteBn: string;
  /** Percentage position inside the interactive crime scene (0-100) */
  x: number;
  y: number;
  /** Optional hidden clue requiring zoom/inspection mode */
  hidden?: boolean;
  /** Can trigger contradiction on a suspect question */
  isKeyEvidence?: boolean;
  /** Method used to gather */
  method: 'examine' | 'fingerprint' | 'document' | 'photo' | 'collect';
  timestampBn: string;
}

export interface DialogueChoice {
  id: string;
  questionBn: string;
  questionEn: string;
  replyBn: string;
  replyExpression: ExpressionState;
  /** Optional contradiction revealed when presenting a specific evidence item */
  contradictionEvidenceId?: string;
  contradictionReplyBn?: string;
  contradictionExpression?: ExpressionState;
  contradictionNoteBn?: string;
  alibiTimeBn?: string;
  suspicionDelta?: number;
}

export interface Suspect {
  id: string;
  nameBn: string;
  nameEn: string;
  age: number;
  roleBn: string;
  bioBn: string;
  motiveBn: string;
  alibiBn: string;
  defaultExpression: ExpressionState;
  /** Photorealistic portrait or high-craft noir dossier styling */
  portraitType: 'photo_woman' | 'photo_man_ref' | 'dossier_noir';
  gender: 'M' | 'F';
  silhouetteHue: string;
  initials: string;
  statementSummaryBn: string;
  dialogues: DialogueChoice[];
}

export interface TimelineEntry {
  id: string;
  timeBn: string;
  eventBn: string;
  sourceBn: string;
  isDisputed?: boolean;
}

export interface DeductionQuestion {
  whatOptions: { id: string; labelBn: string }[];
  whoOptions: { id: string; labelBn: string }[];
  whyOptions: { id: string; labelBn: string }[];
  proofOptions: { id: string; labelBn: string }[];
  correctWhatId: string;
  correctWhoId: string;
  correctWhyId: string;
  correctProofId: string;
}

export interface BoardConnection {
  id: string;
  fromId: string;
  toId: string;
  labelBn?: string;
}

export interface DetectiveCase {
  id: string;
  number: number;
  chapterId: number;
  titleBn: string;
  titleEn: string;
  category: CaseCategory;
  difficulty: CaseDifficulty;
  locationBn: string;
  dateBn: string;
  backdrop: 'heroKolkataNoir' | 'sceneHowrah' | 'sceneStudy' | 'sceneGhat';
  weatherEffect: 'rain' | 'fog' | 'drizzle' | 'calm';
  summaryBn: string;
  introNarrationBn: string;
  victimProfileBn: string;
  objectivesBn: string[];
  requiredEvidenceCount: number;
  evidence: EvidenceItem[];
  suspects: Suspect[];
  timeline: TimelineEntry[];
  hintsBn: string[];
  redHerringBn: string;
  deduction: DeductionQuestion;
  finalReportBn: string;
  pointsReward: number;
  isFullyHandcrafted: boolean;
}

export interface CaseProgress {
  caseId: string;
  status: 'unstarted' | 'in_progress' | 'solved';
  collectedEvidenceIds: string[];
  photographedIds: string[];
  askedDialogueIds: string[];
  contradictionsFound: string[];
  boardConnections: BoardConnection[];
  hintsUsed: number;
  wrongAttempts: number;
  bestRating: number; // 0 to 5 stars
  pointsEarned: number;
  solvedAt?: number;
  notes: string;
}

export interface Achievement {
  id: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  requirementBn: string;
  points: number;
}

export interface AudioSettings {
  muted: boolean;
  masterVolume: number; // 0 to 1
  musicVolume: number; // 0 to 1
  dialogueVolume: number; // 0 to 1
  sfxVolume: number; // 0 to 1
  rainAmbience: boolean;
  voiceNarration: boolean;
  sfxEnabled: boolean;
}

export type GraphicsMode = 'low' | 'medium' | 'high';

export type CameraFraming = 'wide' | 'medium' | 'closeup';
export type AspectLayout = '16:9' | '9:16';
export type TransitionStyle = 'fade' | 'noir' | 'cut';
export type DialogueSpeed = 'slow' | 'normal' | 'fast';

export interface EpisodeFormat {
  id: 'short' | 'standard' | 'special' | 'multipart';
  labelBn: string;
  labelEn: string;
  durationBn: string;
  minutes: number;
}

export interface EpisodeScene {
  index: number; // 1..10
  code: string;
  titleBn: string;
  titleEn: string;
  narrationBn: string;
  speakerBn: string;
  expression?: ExpressionState;
  suspectId?: string;
  evidenceId?: string;
  cameraDefault: CameraFraming;
  durationHintSec: number;
  isAudiencePrompt?: boolean;
  audienceQuestionBn?: string;
  isReveal?: boolean;
  subtitleTagBn: string;
}

export interface CreatorPack {
  caseId: string;
  titleSuggestionsBn: string[];
  descriptionBn: string;
  hashtags: string[];
  thumbnailTextBn: string;
  introScriptBn: string;
  narrationTipsBn: string[];
  audienceQuestionsBn: string[];
  outroNarrationBn: string;
  nextEpisodeTeaserBn: string;
}

export interface GameSaveData {
  version: number;
  language: LanguageMode;
  graphicsMode: GraphicsMode;
  totalPoints: number;
  activeCaseId: string | null;
  caseProgress: Record<string, CaseProgress>;
  unlockedAchievements: string[];
  audio: AudioSettings;
  lastSavedAt: number;
}
