import { useEffect, useState } from 'react';
import { Check, Sliders, X } from 'lucide-react';
import {
  DEFAULT_CHURCH_PROFILE,
  getChurchProfile,
  saveChurchProfile,
  type ChurchProfile,
  type MixerType,
  type MonitorType,
  type RoomSizeType,
  type StreamingType,
} from '../../lib/storage';

const MIXERS: MixerType[] = ['X32/M32', 'XR18/X-Air', 'WING', '아날로그 믹서', '기타 디지털'];
const MONITORS: MonitorType[] = ['웨지 스피커', '인이어(IEM)', '웨지 + 인이어 병행', '모니터 없음'];
const STREAMINGS: StreamingType[] = ['유튜브 송출 함', '송출 안 함', '준비 중'];
const ROOMS: RoomSizeType[] = ['소형(100석 이하)', '중형(100~400석)', '대형(400석 이상)'];

export default function ChurchProfileModal() {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<ChurchProfile>(DEFAULT_CHURCH_PROFILE);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setProfile(getChurchProfile());
    const onOpen = () => {
      setProfile(getChurchProfile());
      setOpen(true);
      setSavedToast(false);
    };
    window.addEventListener('modu-sound:open-profile', onOpen);
    return () => window.removeEventListener('modu-sound:open-profile', onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  const handleSave = () => {
    saveChurchProfile(profile);
    setSavedToast(true);
    window.setTimeout(() => {
      setOpen(false);
    }, 550);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="우리 교회 장비 프로필 설정"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--amber-soft)] text-[var(--amber)]">
              <Sliders className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="m-0 text-base font-bold text-[var(--ink)]">우리 교회 장비 프로필</h2>
              <p className="m-0 text-xs text-[var(--ink-muted)]">
                저장해 두면 AI 음향 팀장이 우리 교회 믹서와 공간에 딱 맞춰 안내합니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
            aria-label="닫기"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* 믹서 */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink)]">1. 메인 믹서 콘솔</label>
            <div className="flex flex-wrap gap-1.5">
              {MIXERS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, mixer: m }))}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    profile.mixer === m
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* 모니터 */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink)]">2. 무대 모니터 환경</label>
            <div className="flex flex-wrap gap-1.5">
              {MONITORS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, monitor: m }))}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    profile.monitor === m
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* 유튜브 송출 */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink)]">3. 온라인(유튜브) 방송 송출</label>
            <div className="flex flex-wrap gap-1.5">
              {STREAMINGS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, streaming: s }))}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    profile.streaming === s
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* 예배당 규모 */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink)]">4. 예배당 규모</label>
            <div className="flex flex-wrap gap-1.5">
              {ROOMS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, roomSize: r }))}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    profile.roomSize === r
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <span className="text-[11px] text-[var(--ink-muted)]">브라우저에만 안전하게 저장됩니다.</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)]"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              {savedToast ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  저장됨!
                </>
              ) : (
                '프로필 저장하기'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
