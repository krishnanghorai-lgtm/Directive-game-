import { useRef, useState } from 'react';
import {
  Camera,
  Check,
  Image as ImageIcon,
  Mic,
  Square,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { buildEpisodeScenes } from '../data/episodeBuilder';
import { toBengaliDigits } from '../data/meta';
import type { DetectiveCase } from '../types/game';
import type { SavedImageAsset, SavedVoiceAsset } from '../types/overrides';
import { audioEngine } from '../utils/audio';
import { createMediaId, readFileAsDataUrl } from '../utils/overrides';
import {
  AUDIO_ACCEPT,
  IMAGE_ACCEPT,
  MAX_AUDIO_BYTES,
  MAX_IMAGE_BYTES,
  formatRecordDuration,
  type RecordedClipResult,
} from './MediaQuickControls';

interface MediaLibraryPanelProps {
  baseCase: DetectiveCase;
  savedImages: SavedImageAsset[];
  savedVoices: SavedVoiceAsset[];
  recordingKey: string | null;
  elapsedSec: number;
  onStartRecord: (key: string, onSave: (result: RecordedClipResult) => void) => void;
  onStopRecord: () => void;
  onAddImages: (items: SavedImageAsset[]) => void;
  onRenameImage: (id: string, label: string) => void;
  onDeleteImage: (id: string) => void;
  onAssignImage: (target: string, dataUrl: string, descBn: string) => void;
  onAddVoice: (item: SavedVoiceAsset) => void;
  onRenameVoice: (id: string, label: string) => void;
  onDeleteVoice: (id: string) => void;
  onAssignVoice: (target: string, dataUrl: string, descBn: string) => void;
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
}

export function MediaLibraryPanel({
  baseCase,
  savedImages,
  savedVoices,
  recordingKey,
  elapsedSec,
  onStartRecord,
  onStopRecord,
  onAddImages,
  onRenameImage,
  onDeleteImage,
  onAssignImage,
  onAddVoice,
  onRenameVoice,
  onDeleteVoice,
  onAssignVoice,
  onStatus,
  onError,
}: MediaLibraryPanelProps) {
  const [newImageLabel, setNewImageLabel] = useState('');
  const [newVoiceLabel, setNewVoiceLabel] = useState('');
  const [assigningImageId, setAssigningImageId] = useState<string | null>(null);
  const [assigningVoiceId, setAssigningVoiceId] = useState<string | null>(null);
  const [selectedVoiceTarget, setSelectedVoiceTarget] = useState<string>('intro');
  const [selectedImageTarget, setSelectedImageTarget] = useState<string>('detective');

  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const voiceFileInputRef = useRef<HTMLInputElement | null>(null);

  const isRecordingLibraryVoice = recordingKey === 'library-new-voice';
  const scenes = buildEpisodeScenes(baseCase);

  const handleGalleryFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: SavedImageAsset[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const dataUrl = await readFileAsDataUrl(file, MAX_IMAGE_BYTES);
        const rawName = file.name.replace(/\.[^/.]+$/, '').trim();
        const label =
          newImageLabel.trim() && files.length === 1
            ? newImageLabel.trim()
            : rawName || `গ্যালারি ছবি ${toBengaliDigits(savedImages.length + added.length + 1)}`;
        added.push({
          id: createMediaId('img'),
          label,
          dataUrl,
          createdAt: Date.now(),
        });
      } catch (err) {
        onError(err instanceof Error ? err.message : `${file.name} আপলোড করা যায়নি।`);
      }
    }
    if (added.length > 0) {
      onAddImages(added);
      setNewImageLabel('');
      onStatus(`${toBengaliDigits(added.length)}টি ছবি গ্যালারি লাইব্রেরিতে যুক্ত হয়েছে।`);
    }
  };

  const handleVoiceFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    let count = 0;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const dataUrl = await readFileAsDataUrl(file, MAX_AUDIO_BYTES);
        const rawName = file.name.replace(/\.[^/.]+$/, '').trim();
        const label =
          newVoiceLabel.trim() && files.length === 1
            ? newVoiceLabel.trim()
            : rawName || `ভয়েস ক্লিপ ${toBengaliDigits(savedVoices.length + count + 1)}`;
        onAddVoice({
          id: createMediaId('vox'),
          label,
          dataUrl,
          source: 'uploaded',
          createdAt: Date.now(),
        });
        count++;
      } catch (err) {
        onError(err instanceof Error ? err.message : `${file.name} আপলোড করা যায়নি।`);
      }
    }
    if (count > 0) {
      setNewVoiceLabel('');
      onStatus(`${toBengaliDigits(count)}টি ভয়েস ক্লিপ লাইব্রেরিতে যুক্ত হয়েছে।`);
    }
  };

  const handleRecordNewVoice = () => {
    const labelSnapshot =
      newVoiceLabel.trim() || `রেকর্ড ভয়েস ${toBengaliDigits(savedVoices.length + 1)}`;
    onStartRecord('library-new-voice', ({ dataUrl, durationSec }) => {
      onAddVoice({
        id: createMediaId('vox'),
        label: labelSnapshot,
        dataUrl,
        durationSec,
        source: 'recorded',
        createdAt: Date.now(),
      });
      setNewVoiceLabel('');
    });
  };

  const imageTargets: { value: string; label: string }[] = [
    { value: 'detective', label: 'গোয়েন্দার পোর্ট্রেট' },
    { value: 'backdrop:heroKolkataNoir', label: 'টাইটেল ব্যাকড্রপ — উত্তর কলকাতা' },
    { value: 'backdrop:sceneHowrah', label: 'গ্লোবাল ব্যাকড্রপ — হাওড়া ট্রেন' },
    { value: 'backdrop:sceneStudy', label: 'গ্লোবাল ব্যাকড্রপ — স্টাডি রুম' },
    { value: 'backdrop:sceneGhat', label: 'গ্লোবাল ব্যাকড্রপ — হুগলি ঘাট' },
    { value: 'caseBackdrop', label: `কেস ${toBengaliDigits(baseCase.number)} ব্যাকড্রপ` },
    ...baseCase.suspects.map((s) => ({
      value: `suspect:${s.id}`,
      label: `চরিত্র — ${s.nameBn}`,
    })),
  ];

  const voiceTargets: { value: string; label: string }[] = [
    { value: 'intro', label: `কেস ${toBengaliDigits(baseCase.number)} ইন্ট্রো বর্ণনা` },
    ...baseCase.suspects.flatMap((s) =>
      s.dialogues.map((d, idx) => ({
        value: `dialogue:${s.id}:${d.id}`,
        label: `${s.nameBn} — সংলাপ ${toBengaliDigits(idx + 1)}`,
      }))
    ),
    ...scenes.map((sc) => ({
      value: `scene:${sc.code}`,
      label: `${sc.code} — ${sc.titleBn}`,
    })),
  ];

  return (
    <div className="space-y-6">
      {/* PHOTOS FROM GALLERY / CAMERA */}
      <section className="space-y-4 rounded-xl border border-white/10 bg-[#14161c] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-semibold text-[#f4efe4]">
              <ImageIcon className="h-4 w-4 text-[#b59352]" />
              <span>গ্যালারি থেকে আরও ছবি যুক্ত করুন ({toBengaliDigits(savedImages.length)})</span>
            </h3>
            <p className="mt-0.5 text-xs text-[#9b9588]">
              একাধিক ছবি একবারে গ্যালারি থেকে আনুন বা ক্যামেরায় তুলুন, তারপর যেকোনো গোয়েন্দা, চরিত্র বা ব্যাকড্রপে ব্যবহার করুন।
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={newImageLabel}
            onChange={(e) => setNewImageLabel(e.target.value)}
            placeholder="ছবির নাম (ঐচ্ছিক, যেমন: নতুন ভিলেন)"
            className="min-h-[42px] flex-1 rounded-md border border-white/15 bg-[#0d0e11] px-3 text-sm text-[#ece8df] placeholder-[#736e65] focus:border-[#b59352] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            className="flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#b59352] px-4 text-xs font-semibold text-[#0d0e11] hover:bg-[#cba764] cursor-pointer whitespace-nowrap"
          >
            <ImageIcon className="h-4 w-4" />
            <span>গ্যালারি থেকে যোগ করুন</span>
          </button>
          <input
            ref={galleryInputRef}
            type="file"
            accept={IMAGE_ACCEPT}
            multiple
            className="hidden"
            onChange={(e) => {
              handleGalleryFiles(e.target.files);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-white/15 bg-[#0d0e11] px-4 text-xs font-medium text-[#ece8df] hover:border-[#b59352] cursor-pointer whitespace-nowrap"
          >
            <Camera className="h-4 w-4 text-[#b59352]" />
            <span>ক্যামেরা</span>
          </button>
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              handleGalleryFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>

        {savedImages.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/15 bg-[#0d0e11] p-6 text-center text-xs text-[#8f897e]">
            এখনো কোনো অতিরিক্ত ছবি যোগ করা হয়নি। “গ্যালারি থেকে যোগ করুন” বোতামে ট্যাপ করে আপনার ফোন থেকে ছবি আনুন।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {savedImages.map((img) => {
              const isAssignOpen = assigningImageId === img.id;
              return (
                <div
                  key={img.id}
                  className="overflow-hidden rounded-lg border border-white/10 bg-[#0d0e11]"
                >
                  <div className="relative h-36 bg-[#07080a]">
                    <img
                      src={img.dataUrl}
                      alt={img.label}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="space-y-2 p-3">
                    <input
                      type="text"
                      value={img.label}
                      onChange={(e) => onRenameImage(img.id, e.target.value)}
                      className="w-full rounded border border-white/10 bg-[#14161c] px-2.5 py-1.5 text-xs text-[#ece8df] focus:border-[#b59352] focus:outline-none"
                    />
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setAssigningImageId(isAssignOpen ? null : img.id)}
                        className="flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded border border-[#b59352]/40 bg-[#1f1b13] text-[11px] font-medium text-[#f2dfb5] hover:bg-[#2a241a] cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>কোথায় ব্যবহার</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteImage(img.id);
                          onStatus(`“${img.label}” ছবিটি মুছে ফেলা হয়েছে।`);
                        }}
                        className="flex min-h-[34px] items-center justify-center rounded border border-[#b83232]/40 px-2.5 text-[#f2c9c9] hover:bg-[#2a1516] cursor-pointer"
                        title="Delete image"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {isAssignOpen && (
                      <div className="space-y-2 rounded border border-white/10 bg-[#14161c] p-2">
                        <select
                          value={selectedImageTarget}
                          onChange={(e) => setSelectedImageTarget(e.target.value)}
                          className="w-full rounded border border-white/15 bg-[#0d0e11] px-2 py-1.5 text-[11px] text-[#ece8df]"
                        >
                          {imageTargets.map((t) => (
                            <option key={t.value} value={t.value}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            const found = imageTargets.find((t) => t.value === selectedImageTarget);
                            onAssignImage(
                              selectedImageTarget,
                              img.dataUrl,
                              found?.label ?? 'নির্বাচিত স্থান'
                            );
                            setAssigningImageId(null);
                          }}
                          className="min-h-[32px] w-full rounded bg-[#b59352] text-[11px] font-semibold text-[#0d0e11] cursor-pointer"
                        >
                          এই স্থানে সেট করুন
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* VOICES FROM RECORDER / FILES */}
      <section className="space-y-4 rounded-xl border border-white/10 bg-[#14161c] p-5">
        <div>
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-[#f4efe4]">
            <Mic className="h-4 w-4 text-[#b59352]" />
            <span>ভয়েস রেকর্ডার থেকে আরও ভয়েস যুক্ত করুন ({toBengaliDigits(savedVoices.length)})</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#9b9588]">
            সরাসরি মাইক্রোফোনে রেকর্ড করুন অথবা ফোনের Voice Recorder অ্যাপের অডিও ফাইল আপলোড করে যেকোনো সংলাপ বা দৃশ্যে ব্যবহার করুন।
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={newVoiceLabel}
            onChange={(e) => setNewVoiceLabel(e.target.value)}
            placeholder="ভয়েসের নাম (ঐচ্ছিক, যেমন: গোয়েন্দা কণ্ঠ ১)"
            className="min-h-[42px] flex-1 rounded-md border border-white/15 bg-[#0d0e11] px-3 text-sm text-[#ece8df] placeholder-[#736e65] focus:border-[#b59352] focus:outline-none"
          />

          {isRecordingLibraryVoice ? (
            <button
              type="button"
              onClick={onStopRecord}
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#a83232] px-4 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>রেকর্ড থামান ({formatRecordDuration(elapsedSec)})</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={recordingKey !== null}
              onClick={handleRecordNewVoice}
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#b59352] px-4 text-xs font-semibold text-[#0d0e11] hover:bg-[#cba764] disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Mic className="h-4 w-4" />
              <span>সরাসরি রেকর্ড করুন</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => voiceFileInputRef.current?.click()}
            className="flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-white/15 bg-[#0d0e11] px-4 text-xs font-medium text-[#ece8df] hover:border-[#b59352] cursor-pointer whitespace-nowrap"
          >
            <Upload className="h-4 w-4 text-[#b59352]" />
            <span>ভয়েস ফাইল আপলোড</span>
          </button>
          <input
            ref={voiceFileInputRef}
            type="file"
            accept={AUDIO_ACCEPT}
            multiple
            className="hidden"
            onChange={(e) => {
              handleVoiceFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>

        {savedVoices.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/15 bg-[#0d0e11] p-6 text-center text-xs text-[#8f897e]">
            এখনো কোনো অতিরিক্ত ভয়েস যুক্ত হয়নি। “সরাসরি রেকর্ড করুন” বা “ভয়েস ফাইল আপলোড” ব্যবহার করে আপনার নিজের কণ্ঠ যোগ করুন।
          </div>
        ) : (
          <div className="space-y-2.5">
            {savedVoices.map((v) => {
              const isAssignOpen = assigningVoiceId === v.id;
              return (
                <div
                  key={v.id}
                  className="space-y-2 rounded-lg border border-white/10 bg-[#0d0e11] p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={v.label}
                      onChange={(e) => onRenameVoice(v.id, e.target.value)}
                      className="min-w-[160px] flex-1 rounded border border-white/10 bg-[#14161c] px-2.5 py-1.5 text-xs text-[#ece8df] focus:border-[#b59352] focus:outline-none"
                    />
                    <span className="font-mono text-[10px] text-[#9b9588]">
                      {v.source === 'recorded' ? 'রেকর্ডেড' : 'ফাইল'}
                      {v.durationSec ? ` · ${formatRecordDuration(v.durationSec)}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => audioEngine.playCustomAudio(v.dataUrl)}
                      className="flex min-h-[32px] items-center gap-1 rounded border border-white/15 px-2.5 text-[11px] text-[#e5cfa0] hover:border-[#b59352] cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>শুনুন</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAssigningVoiceId(isAssignOpen ? null : v.id)}
                      className="flex min-h-[32px] items-center gap-1 rounded border border-[#b59352]/40 bg-[#1f1b13] px-2.5 text-[11px] text-[#f2dfb5] hover:bg-[#2a241a] cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>ব্যবহার</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteVoice(v.id);
                        onStatus(`“${v.label}” ভয়েসটি মুছে ফেলা হয়েছে।`);
                      }}
                      className="flex min-h-[32px] items-center rounded border border-[#b83232]/40 px-2 text-[#f2c9c9] hover:bg-[#2a1516] cursor-pointer"
                      title="Delete voice"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {isAssignOpen && (
                    <div className="flex flex-col gap-2 rounded border border-white/10 bg-[#14161c] p-2.5 sm:flex-row">
                      <select
                        value={selectedVoiceTarget}
                        onChange={(e) => setSelectedVoiceTarget(e.target.value)}
                        className="min-h-[34px] flex-1 rounded border border-white/15 bg-[#0d0e11] px-2 text-[11px] text-[#ece8df]"
                      >
                        {voiceTargets.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const found = voiceTargets.find((t) => t.value === selectedVoiceTarget);
                          onAssignVoice(
                            selectedVoiceTarget,
                            v.dataUrl,
                            found?.label ?? 'নির্বাচিত সংলাপ'
                          );
                          setAssigningVoiceId(null);
                        }}
                        className="min-h-[34px] rounded bg-[#b59352] px-4 text-[11px] font-semibold text-[#0d0e11] cursor-pointer whitespace-nowrap"
                      >
                        এই সংলাপে সেট করুন
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
