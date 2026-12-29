import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Camera,
  Image as ImageIcon,
  Library,
  Mic,
  RotateCcw,
  Square,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import type { SavedImageAsset, SavedVoiceAsset } from '../types/overrides';
import { audioEngine } from '../utils/audio';
import { readFileAsDataUrl } from '../utils/overrides';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_AUDIO_BYTES = 6 * 1024 * 1024;
export const MAX_RECORD_SECONDS = 120;

export const IMAGE_ACCEPT = 'image/*,.jpg,.jpeg,.png,.webp,.gif';
export const AUDIO_ACCEPT = 'audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac,.webm,.3gp';

export function formatRecordDuration(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function pickBestAudioMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  return candidates.find((mime) => {
    try {
      return MediaRecorder.isTypeSupported(mime);
    } catch {
      return false;
    }
  });
}

export interface RecordedClipResult {
  dataUrl: string;
  durationSec: number;
}

/** Shared live microphone recorder hook with cross-browser MIME selection and elapsed timer */
export function useVoiceRecorder(onError: (msg: string) => void, onStatus: (msg: string) => void) {
  const [recordingKey, setRecordingKey] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopRecording = useCallback(() => {
    clearTimer();
    try {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      } else {
        setRecordingKey(null);
      }
    } catch {
      setRecordingKey(null);
    }
  }, [clearTimer]);

  useEffect(() => {
    return () => {
      clearTimer();
      try {
        if (recorderRef.current && recorderRef.current.state !== 'inactive') {
          recorderRef.current.stop();
        }
      } catch {
        // ignore
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [clearTimer]);

  const startRecording = useCallback(
    async (key: string, onSave: (result: RecordedClipResult) => void) => {
      if (
        typeof window === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === 'undefined'
      ) {
        onError(
          'এই ব্রাউজার বা ডিভাইসে সরাসরি ভয়েস রেকর্ডিং সমর্থিত নয়—অনুগ্রহ করে ফোনের Voice Recorder অ্যাপ থেকে অডিও আপলোড করুন।'
        );
        return;
      }

      try {
        audioEngine.stopSpeech();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        chunksRef.current = [];
        const preferredMime = pickBestAudioMimeType();
        const recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);
        recorderRef.current = recorder;

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
        };

        recorder.onstop = () => {
          clearTimer();
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
          recorderRef.current = null;
          setRecordingKey(null);

          const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
          setElapsedSec(0);

          const mimeType = recorder.mimeType || preferredMime || 'audio/webm';
          const blob = new Blob(chunksRef.current, { type: mimeType });
          if (blob.size === 0) return;
          if (blob.size > MAX_AUDIO_BYTES) {
            onError('রেকর্ড করা অডিও ফাইলটি ৬ MB-এর চেয়ে বড়। ছোট ক্লিপ রেকর্ড করুন।');
            return;
          }

          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              onSave({ dataUrl: reader.result, durationSec });
              onStatus(`ভয়েস রেকর্ডিং (${formatRecordDuration(durationSec)}) সংরক্ষিত হয়েছে।`);
            }
          };
          reader.onerror = () => onError('রেকর্ড করা অডিও পড়তে সমস্যা হয়েছে।');
          reader.readAsDataURL(blob);
        };

        recorder.onerror = () => {
          clearTimer();
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
          recorderRef.current = null;
          setRecordingKey(null);
          setElapsedSec(0);
          onError('রেকর্ডিংয়ের সময় সমস্যা হয়েছে—আবার চেষ্টা করুন অথবা ফাইল আপলোড করুন।');
        };

        startedAtRef.current = Date.now();
        setElapsedSec(0);
        setRecordingKey(key);
        recorder.start();
        onStatus('ভয়েস রেকর্ডিং চলছে... শেষ করতে “থামান” বোতামে ট্যাপ করুন।');

        timerRef.current = window.setInterval(() => {
          const secs = Math.floor((Date.now() - startedAtRef.current) / 1000);
          setElapsedSec(secs);
          if (secs >= MAX_RECORD_SECONDS) {
            stopRecording();
          }
        }, 500);
      } catch {
        onError('মাইক্রোফোন ব্যবহারের অনুমতি পাওয়া যায়নি। অনুমতি দিন অথবা Voice Recorder থেকে ফাইল আপলোড করুন।');
        setRecordingKey(null);
        setElapsedSec(0);
      }
    },
    [clearTimer, onError, onStatus, stopRecording]
  );

  return { recordingKey, elapsedSec, startRecording, stopRecording };
}

interface VoiceClipControlProps {
  id: string;
  labelBn: string;
  clipUrl?: string;
  fallbackText: string;
  recordingKey: string | null;
  elapsedSec: number;
  savedVoices: SavedVoiceAsset[];
  onStartRecord: (key: string, onSave: (result: RecordedClipResult) => void) => void;
  onStopRecord: () => void;
  onSaveClip: (dataUrl: string | undefined) => void;
  onAddToLibrary: (label: string, dataUrl: string, source: 'recorded' | 'uploaded', durationSec?: number) => void;
  onError: (msg: string) => void;
  onStatus: (msg: string) => void;
}

export function VoiceClipControl({
  id,
  labelBn,
  clipUrl,
  fallbackText,
  recordingKey,
  elapsedSec,
  savedVoices,
  onStartRecord,
  onStopRecord,
  onSaveClip,
  onAddToLibrary,
  onError,
  onStatus,
}: VoiceClipControlProps) {
  const isRecording = recordingKey === id;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file, MAX_AUDIO_BYTES);
      onSaveClip(dataUrl);
      onStatus(`${labelBn} — অডিও ফাইল সংরক্ষিত হয়েছে।`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'অডিও আপলোড করা যায়নি।');
    }
  };

  return (
    <div className="mt-2 rounded-md border border-white/10 bg-[#0d0e11] p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-[#cfc8ba]">
          {labelBn}{' '}
          {isRecording ? (
            <span className="ml-1 inline-flex items-center gap-1 font-mono text-[#ff8b8b]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#e04040]" />
              {formatRecordDuration(elapsedSec)}
            </span>
          ) : clipUrl ? (
            <span className="text-[#e5cfa0]">· কাস্টম অডিও যুক্ত আছে</span>
          ) : (
            <span className="text-[#8f897e]">· TTS ফলব্যাক চালু</span>
          )}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => audioEngine.playCustomAudio(clipUrl, fallbackText)}
            className="flex min-h-[32px] items-center gap-1 rounded border border-white/15 px-2.5 text-[11px] text-[#e5cfa0] hover:border-[#b59352] cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>শুনুন</span>
          </button>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex min-h-[32px] items-center gap-1 rounded border border-white/15 px-2.5 text-[11px] text-[#cfc8ba] hover:border-[#b59352] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>ফাইল</span>
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={AUDIO_ACCEPT}
            className="hidden"
            onChange={(e) => {
              handleUpload(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          {isRecording ? (
            <button
              type="button"
              onClick={onStopRecord}
              className="flex min-h-[32px] items-center gap-1 rounded bg-[#a83232] px-2.5 text-[11px] font-semibold text-white cursor-pointer"
            >
              <Square className="h-3 w-3 fill-current" />
              <span>থামান</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={recordingKey !== null}
              onClick={() => onStartRecord(id, ({ dataUrl }) => onSaveClip(dataUrl))}
              className="flex min-h-[32px] items-center gap-1 rounded border border-[#b59352]/40 bg-[#1c1913] px-2.5 text-[11px] text-[#f2dfb5] disabled:opacity-40 cursor-pointer"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>রেকর্ড</span>
            </button>
          )}

          {savedVoices.length > 0 && (
            <button
              type="button"
              onClick={() => setShowPicker((v) => !v)}
              className="flex min-h-[32px] items-center gap-1 rounded border border-white/15 px-2.5 text-[11px] text-[#cfc8ba] hover:border-[#b59352] cursor-pointer"
            >
              <Library className="h-3.5 w-3.5 text-[#b59352]" />
              <span>লাইব্রেরি</span>
            </button>
          )}

          {clipUrl && (
            <button
              type="button"
              onClick={() => {
                onAddToLibrary(labelBn, clipUrl, 'uploaded');
                onStatus(`“${labelBn}” ভয়েস লাইব্রেরিতে সেভ হয়েছে।`);
              }}
              className="flex min-h-[32px] items-center gap-1 rounded border border-white/15 px-2 text-[11px] text-[#e5cfa0] hover:border-[#b59352] cursor-pointer"
              title="ভয়েস লাইব্রেরিতে সেভ করুন"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
            </button>
          )}

          {clipUrl && (
            <button
              type="button"
              onClick={() => {
                onSaveClip(undefined);
                onStatus(`${labelBn} — কাস্টম অডিও মুছে ফেলা হয়েছে।`);
              }}
              className="flex min-h-[32px] items-center gap-1 rounded border border-[#b83232]/40 px-2 text-[11px] text-[#f2c9c9] hover:bg-[#2a1516] cursor-pointer"
              title="Clear custom audio"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {showPicker && savedVoices.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5 border-t border-white/10 pt-2">
          {savedVoices.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => {
                onSaveClip(v.dataUrl);
                setShowPicker(false);
                onStatus(`“${v.label}” ভয়েস ক্লিপটি যুক্ত হয়েছে।`);
              }}
              className="flex min-h-[30px] items-center gap-1.5 rounded border border-[#b59352]/35 bg-[#1b1812] px-2.5 text-[11px] text-[#f2dfb5] hover:bg-[#282218] cursor-pointer"
            >
              <Mic className="h-3 w-3 text-[#b59352]" />
              <span className="max-w-[160px] truncate">{v.label}</span>
              {v.durationSec ? (
                <span className="font-mono text-[10px] text-[#9b9588]">
                  {formatRecordDuration(v.durationSec)}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface ImagePickerControlProps {
  labelBn: string;
  currentUrl?: string;
  savedImages: SavedImageAsset[];
  cameraFacing?: 'user' | 'environment';
  compact?: boolean;
  onSelect: (dataUrl: string) => void;
  onReset?: () => void;
  onAddToLibrary: (label: string, dataUrl: string) => void;
  onError: (msg: string) => void;
  onStatus: (msg: string) => void;
}

/** Shared gallery + camera + library image selector for portraits and scene backdrops */
export function ImagePickerControl({
  labelBn,
  currentUrl,
  savedImages,
  cameraFacing = 'environment',
  compact = false,
  onSelect,
  onReset,
  onAddToLibrary,
  onError,
  onStatus,
}: ImagePickerControlProps) {
  const galleryRef = useRef<HTMLInputElement | null>(null);
  const cameraRef = useRef<HTMLInputElement | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file, MAX_IMAGE_BYTES);
      onSelect(url);
      onStatus(`${labelBn} — ছবি আপডেট হয়েছে।`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'ছবি আপলোড করতে সমস্যা হয়েছে।');
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => galleryRef.current?.click()}
          className={`flex items-center justify-center gap-1.5 rounded-md border border-[#b59352]/45 bg-[#1e1a13] font-medium text-[#f2dfb5] hover:bg-[#2a241a] cursor-pointer ${
            compact ? 'min-h-[34px] px-2.5 text-[11px]' : 'min-h-[40px] flex-1 px-3 text-xs'
          }`}
        >
          <ImageIcon className="h-3.5 w-3.5 shrink-0" />
          <span>গ্যালারি</span>
        </button>
        <input
          ref={galleryRef}
          type="file"
          accept={IMAGE_ACCEPT}
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <button
          type="button"
          onClick={() => cameraRef.current?.click()}
          className={`flex items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#0d0e11] text-[#dfd9cc] hover:border-[#b59352] cursor-pointer ${
            compact ? 'min-h-[34px] px-2.5 text-[11px]' : 'min-h-[40px] px-3 text-xs'
          }`}
          title="ক্যামেরা দিয়ে ছবি তুলুন"
        >
          <Camera className="h-3.5 w-3.5 shrink-0 text-[#b59352]" />
          <span>ক্যামেরা</span>
        </button>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture={cameraFacing}
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        {savedImages.length > 0 && (
          <button
            type="button"
            onClick={() => setShowPicker((v) => !v)}
            className={`flex items-center justify-center gap-1 rounded-md border border-white/15 bg-[#0d0e11] text-[#dfd9cc] hover:border-[#b59352] cursor-pointer ${
              compact ? 'min-h-[34px] px-2.5 text-[11px]' : 'min-h-[40px] px-3 text-xs'
            }`}
          >
            <Library className="h-3.5 w-3.5 shrink-0 text-[#b59352]" />
            <span>লাইব্রেরি</span>
          </button>
        )}

        {currentUrl && (
          <button
            type="button"
            onClick={() => {
              onAddToLibrary(labelBn, currentUrl);
              onStatus(`“${labelBn}” গ্যালারি লাইব্রেরিতে সেভ হয়েছে।`);
            }}
            className={`flex items-center justify-center rounded-md border border-white/15 text-[#e5cfa0] hover:border-[#b59352] cursor-pointer ${
              compact ? 'min-h-[34px] px-2 text-[11px]' : 'min-h-[40px] px-2.5 text-xs'
            }`}
            title="লাইব্রেরিতে সেভ করুন"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
          </button>
        )}

        {currentUrl && onReset && (
          <button
            type="button"
            onClick={onReset}
            className={`flex items-center justify-center gap-1 rounded-md border border-white/15 text-[#cfc8ba] hover:border-[#b59352] cursor-pointer ${
              compact ? 'min-h-[34px] px-2 text-[11px]' : 'min-h-[40px] px-3 text-xs'
            }`}
            title="ডিফল্ট ছবিতে ফিরুন"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {!compact && <span>রিসেট</span>}
          </button>
        )}
      </div>

      {showPicker && savedImages.length > 0 && (
        <div className="grid grid-cols-3 gap-2 rounded-md border border-white/10 bg-[#0d0e11] p-2 sm:grid-cols-4">
          {savedImages.map((img) => (
            <button
              key={img.id}
              type="button"
              onClick={() => {
                onSelect(img.dataUrl);
                setShowPicker(false);
                onStatus(`“${img.label}” ছবিটি যুক্ত হয়েছে।`);
              }}
              className="group overflow-hidden rounded border border-white/10 bg-[#14161c] text-left hover:border-[#b59352] cursor-pointer"
            >
              <img src={img.dataUrl} alt={img.label} className="h-14 w-full object-cover object-top" />
              <p className="truncate px-1.5 py-1 text-[10px] text-[#d9d3c7]">{img.label}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
