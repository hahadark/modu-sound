import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, User, X } from 'lucide-react';
import {
  addLearner,
  getLearnerList,
  removeLearner,
  renameLearner,
  switchLearner,
  type LearnerList,
} from '../../lib/storage';
import {
  SYNC_STATUS_EVENT,
  createSyncCode,
  getSyncStatus,
  loadSyncCode,
  startSync,
  syncLearner,
  unlinkSyncCode,
} from '../../lib/sync';
import { NAME_MAX, formatCode } from '../../lib/sync-shared';

type Mode = 'idle' | 'add' | 'rename' | 'delete' | 'unlink';

const BUTTON =
  'rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--accent)]/60 disabled:cursor-not-allowed disabled:opacity-45';
const PRIMARY =
  'rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-45';
const INPUT =
  'min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-base sm:text-sm text-[var(--ink)]';

export default function LearnerMenu() {
  const [list, setList] = useState<LearnerList | null>(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('idle');
  const [name, setName] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [, setStatusTick] = useState(0);

  useEffect(() => {
    const refresh = () => setList(getLearnerList());
    const onStatus = () => setStatusTick((n) => n + 1);
    refresh();
    window.addEventListener('modu-sound:learners-changed', refresh);
    window.addEventListener(SYNC_STATUS_EVENT, onStatus);
    const stop = startSync();
    return () => {
      window.removeEventListener('modu-sound:learners-changed', refresh);
      window.removeEventListener(SYNC_STATUS_EVENT, onStatus);
      stop();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const active = list?.learners.find((l) => l.id === list.activeId);
  const status = active ? getSyncStatus(active.id) : undefined;

  const reset = () => {
    setMode('idle');
    setMessage('');
  };

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setMessage('');
    try {
      await task();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const submitName = (e: { preventDefault(): void }) => {
    e.preventDefault();
    if (!active || !name.trim()) return;
    if (mode === 'add') addLearner(name);
    else renameLearner(active.id, name);
    reset();
  };

  const submitCode = (e: { preventDefault(): void }) => {
    e.preventDefault();
    void run(async () => {
      const learner = await loadSyncCode(codeInput);
      setCodeInput('');
      setMessage(`‘${learner.name}’ 학습자를 불러왔다.`);
    });
  };

  const copyCode = (code: string) =>
    void run(async () => {
      try {
        await navigator.clipboard.writeText(formatCode(code));
      } catch {
        throw new Error('복사하지 못했다.');
      }
      setMessage('코드를 복사했다.');
    });

  const confirmBox = (text: string, label: string, action: () => void): ReactNode => (
    <div className="rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] p-3">
      <p className="m-0 text-xs leading-relaxed text-[var(--ink)]">{text}</p>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          className={BUTTON}
          onClick={() => {
            action();
            reset();
          }}
        >
          {label}
        </button>
        <button type="button" className={BUTTON} onClick={reset}>
          취소
        </button>
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => {
          reset();
          setOpen(true);
        }}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--accent)]/60"
        title="학습자 전환"
        aria-label={`학습자 전환 (현재: ${active?.name ?? '기본 학습자'})`}
        aria-haspopup="dialog"
      >
        <User className="hidden h-3.5 w-3.5 shrink-0 text-[var(--accent)] sm:block" />
        <span className="max-w-[48px] truncate sm:max-w-[84px]">{active?.name ?? '기본 학습자'}</span>
      </button>

      {open &&
        list &&
        active &&
        createPortal(
          <div
            className="no-print fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="학습자"
          >
            <div
              className="flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="m-0 text-base font-bold text-[var(--ink)]">학습자</h2>
                  <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
                    진도와 퀴즈 결과는 학습자마다 따로 저장한다. 교회 장비 프로필은 이 기기에서 함께 쓴다.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)]"
                  aria-label="닫기"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                {list.learners.map((learner) => (
                  <li key={learner.id} className="m-0">
                    <button
                      type="button"
                      onClick={() => {
                        reset();
                        switchLearner(learner.id);
                      }}
                      aria-pressed={learner.id === active.id}
                      className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm ${
                        learner.id === active.id
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-bold text-[var(--ink)]'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]'
                      }`}
                    >
                      <span className="min-w-0 flex-1 truncate">{learner.name}</span>
                      {learner.code && (
                        <span className="font-mono-num text-[11px] text-[var(--ink-muted)]">
                          {formatCode(learner.code)}
                        </span>
                      )}
                      <Check
                        className={`h-4 w-4 shrink-0 text-[var(--accent)] ${learner.id === active.id ? '' : 'invisible'}`}
                      />
                    </button>
                  </li>
                ))}
              </ul>

              {(mode === 'add' || mode === 'rename') && (
                <form onSubmit={submitName} className="flex gap-2">
                  <input
                    className={INPUT}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={NAME_MAX}
                    placeholder="이름"
                    aria-label="학습자 이름"
                    autoFocus
                  />
                  <button type="submit" className={PRIMARY} disabled={!name.trim()}>
                    {mode === 'add' ? '추가' : '저장'}
                  </button>
                  <button type="button" className={BUTTON} onClick={reset}>
                    취소
                  </button>
                </form>
              )}

              {mode === 'delete' &&
                confirmBox(
                  `‘${active.name}’의 진도와 퀴즈 결과를 이 기기에서 삭제한다.${
                    active.code ? ' 서버에 저장한 데이터는 남으며 코드로 다시 불러올 수 있다.' : ' 되돌릴 수 없다.'
                  }`,
                  '삭제',
                  () => removeLearner(active.id),
                )}

              {mode === 'idle' && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={BUTTON}
                    onClick={() => {
                      setName('');
                      setMessage('');
                      setMode('add');
                    }}
                  >
                    학습자 추가
                  </button>
                  <button
                    type="button"
                    className={BUTTON}
                    onClick={() => {
                      setName(active.name);
                      setMessage('');
                      setMode('rename');
                    }}
                  >
                    이름 바꾸기
                  </button>
                  <button
                    type="button"
                    className={BUTTON}
                    onClick={() => setMode('delete')}
                    disabled={list.learners.length < 2}
                  >
                    삭제
                  </button>
                </div>
              )}

              <section className="border-t border-[var(--border)] pt-4">
                <h3 className="m-0 text-sm font-bold text-[var(--ink)]">다른 기기에서 이어보기</h3>
                {active.code ? (
                  <>
                    <p className="font-mono-num m-0 mt-2 text-2xl font-bold tracking-widest text-[var(--ink)]">
                      {formatCode(active.code)}
                    </p>
                    <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
                      다른 기기에서 이 코드를 입력하면 같은 진도를 이어서 쓴다. 코드를 아는 사람은 누구나 불러올 수
                      있다.
                    </p>
                    <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]" role="status">
                      {status?.state === 'syncing' && '동기화 중이다.'}
                      {status?.state === 'ok' && '동기화를 마쳤다.'}
                      {status?.state === 'error' && <span className="text-[var(--danger)]">{status.message}</span>}
                    </p>
                    {mode === 'unlink' ? (
                      <div className="mt-2">
                        {confirmBox(
                          '이 기기의 연결만 끊는다. 이 기기의 진도는 남고, 이후 변경은 서버에 올리지 않는다.',
                          '연결 끊기',
                          () => unlinkSyncCode(active.id),
                        )}
                      </div>
                    ) : (
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button type="button" className={BUTTON} onClick={() => copyCode(active.code!)}>
                          코드 복사
                        </button>
                        <button type="button" className={BUTTON} onClick={() => void syncLearner(active.id)}>
                          지금 동기화
                        </button>
                        <button type="button" className={BUTTON} onClick={() => setMode('unlink')}>
                          코드 연결 끊기
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
                      이름, 진도, 퀴즈 결과, 장비 프로필을 서버에 저장한다. 마지막 저장 후 1년이 지나면 삭제한다.
                    </p>
                    <button
                      type="button"
                      className={`${PRIMARY} mt-2`}
                      disabled={busy}
                      onClick={() => void run(() => createSyncCode(active.id))}
                    >
                      동기화 코드 만들기
                    </button>
                  </>
                )}

                <form onSubmit={submitCode} className="mt-4 flex gap-2">
                  <input
                    className={`${INPUT} font-mono-num uppercase`}
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    maxLength={9}
                    placeholder="AB39-72"
                    aria-label="동기화 코드"
                    autoCapitalize="characters"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <button type="submit" className={BUTTON} disabled={busy || !codeInput.trim()}>
                    코드로 불러오기
                  </button>
                </form>
                {message && (
                  <p className="m-0 mt-2 text-xs text-[var(--ink)]" role="status">
                    {message}
                  </p>
                )}
              </section>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
