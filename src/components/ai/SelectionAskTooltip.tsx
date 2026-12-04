import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export default function SelectionAskTooltip() {
  const [selection, setSelection] = useState<{ text: string; x: number; y: number } | null>(null);

  useEffect(() => {
    const handleSelection = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        setSelection(null);
        return;
      }

      const text = sel.toString().trim();
      if (text.length < 2 || text.length > 140) {
        setSelection(null);
        return;
      }

      // 본문(.lesson-prose) 영역 안의 드래그에만 표시
      const anchorNode = sel.anchorNode;
      const anchorEl = anchorNode instanceof Element ? anchorNode : anchorNode?.parentElement;
      if (!anchorEl || !anchorEl.closest('.lesson-prose')) {
        setSelection(null);
        return;
      }

      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        setSelection(null);
        return;
      }

      setSelection({
        text,
        x: Math.max(90, Math.min(window.innerWidth - 90, rect.left + rect.width / 2)),
        y: Math.max(64, rect.top - 10),
      });
    };

    const handleScroll = () => setSelection(null);

    document.addEventListener('mouseup', handleSelection);
    document.addEventListener('keyup', handleSelection);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      document.removeEventListener('mouseup', handleSelection);
      document.removeEventListener('keyup', handleSelection);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  if (!selection) return null;

  const ask = () => {
    const text = selection.text;
    setSelection(null);
    window.getSelection()?.removeAllRanges();
    window.dispatchEvent(
      new CustomEvent('modu-sound:ask-ai', {
        detail: {
          mode: 'tutor',
          prompt: `본문에서 선택한 “${text}” 부분을 예배 현장 사례와 함께 더 쉽게 풀어서 설명해 주세요.`,
          selectedText: text,
        },
      }),
    );
  };

  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={ask}
      style={{
        left: `${selection.x}px`,
        top: `${selection.y}px`,
        transform: 'translate(-50%, -100%)',
      }}
      className="no-print fixed z-50 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg transition hover:bg-[var(--accent-hover)]"
    >
      <Sparkles className="h-3.5 w-3.5" />
      AI 팀장에게 물어보기
    </button>
  );
}
