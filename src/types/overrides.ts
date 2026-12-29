export interface VoiceTuning {
  voiceURI: string;
  rate: number; // 0.5 to 1.8
  pitch: number; // 0.5 to 1.6
}

export interface BrandOverrides {
  gameTitleBn?: string;
  subtitleEn?: string;
  taglineBn?: string;
  detectiveNameBn?: string;
  detectiveNameEn?: string;
  detectiveProfessionBn?: string;
  detectiveLocationBn?: string;
  detectiveBioBn?: string;
  detectivePortraitUrl?: string; // Data URL or path
}

export interface EvidenceOverride {
  nameBn?: string;
  descriptionBn?: string;
  forensicNoteBn?: string;
}

export interface DialogueOverride {
  questionBn?: string;
  replyBn?: string;
  contradictionReplyBn?: string;
  contradictionNoteBn?: string;
  voiceClipUrl?: string; // Custom recorded/uploaded audio data URL
}

export interface SuspectOverride {
  nameBn?: string;
  roleBn?: string;
  bioBn?: string;
  alibiBn?: string;
  statementSummaryBn?: string;
  portraitUrl?: string; // Custom image data URL for this suspect
  dialogues?: Record<string, DialogueOverride>;
}

export interface SceneTextOverride {
  titleBn?: string;
  speakerBn?: string;
  narrationBn?: string;
  voiceClipUrl?: string; // Custom audio data URL for Creator Mode scene
}

export interface CaseOverride {
  titleBn?: string;
  summaryBn?: string;
  locationBn?: string;
  dateBn?: string;
  introNarrationBn?: string;
  introVoiceClipUrl?: string;
  victimProfileBn?: string;
  finalReportBn?: string;
  backdropUrl?: string; // Custom scene background data URL
  evidence?: Record<string, EvidenceOverride>;
  suspects?: Record<string, SuspectOverride>;
  episodeScenes?: Record<string, SceneTextOverride>; // keyed by SC-01 .. SC-10
}

export interface SavedImageAsset {
  id: string;
  label: string;
  dataUrl: string;
  createdAt: number;
}

export interface SavedVoiceAsset {
  id: string;
  label: string;
  dataUrl: string;
  durationSec?: number;
  source: 'recorded' | 'uploaded';
  createdAt: number;
}

export interface ContentOverrides {
  version: 1;
  brand: BrandOverrides;
  voice: VoiceTuning;
  backdrops: Record<string, string>; // heroKolkataNoir | sceneHowrah | sceneStudy | sceneGhat
  cases: Record<string, CaseOverride>; // keyed by case.id
  customImages: SavedImageAsset[];
  customVoices: SavedVoiceAsset[];
  updatedAt: number;
}
