import { NAV, type PageKey } from '../nav';

export function Rail({
  page, onGo, badges,
}: {
  page: PageKey;
  onGo: (p: PageKey) => void;
  badges: Partial<Record<PageKey, number>>;
}) {
  return (
    <nav className="rail" aria-label="เมนูหลัก">
      <div className="rail-brand">
        <svg className="rail-mark" viewBox="0 0 22 22" aria-hidden="true">
          <rect width="22" height="22" rx="2" fill="var(--crimson)" />
          <path d="M6 6h10v2.6H8.9v2.5h6.3v2.6H8.9V17H6z" fill="#fff" />
        </svg>
        <div>
          <div className="rail-name">FujiDoc</div>
          <div className="rail-sub">Fujita Rashi · EMS</div>
        </div>
      </div>

      {NAV.map((e, i) =>
        e.kind === 'group' ? (
          <div className="rail-grp" key={`g${i}`}>{e.label}</div>
        ) : (
          <button
            key={e.page}
            className="rail-a"
            aria-current={page === e.page ? 'page' : undefined}
            onClick={() => onGo(e.page)}
          >
            <span>{e.label}</span>
            {badges[e.page] ? (
              <span className="rail-b">{badges[e.page]}</span>
            ) : (
              e.clause && <span className="cl">{e.clause}</span>
            )}
          </button>
        ),
      )}

      <div className="rail-foot">ISO 14001:2026</div>
    </nav>
  );
}
