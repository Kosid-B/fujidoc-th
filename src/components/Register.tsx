import type { ReactNode } from 'react';
import { Empty } from './State';

export type Col<T> = {
  head: string;
  cell: (row: T) => ReactNode;
  /** คอลัมน์รหัส/ตัวเลข ใช้ฟอนต์ความกว้างคงที่ให้เทียบกันได้ตรง ๆ */
  mono?: boolean;
  width?: number | string;
};

export function Register<T>({
  rows, cols, empty, emptyHint, rowKey,
}: {
  rows: T[];
  cols: Col<T>[];
  empty: string;
  emptyHint?: ReactNode;
  rowKey: (row: T, i: number) => string;
}) {
  if (rows.length === 0) return <Empty title={empty}>{emptyHint}</Empty>;
  return (
    <div className="tw">
      <table>
        <thead>
          <tr>{cols.map(c => <th key={c.head} style={{ width: c.width }}>{c.head}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={rowKey(r, i)}>
              {cols.map(c => (
                <td key={c.head} className={c.mono ? 'mono' : undefined}>{c.cell(r)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** แถบกรอง — ตัวเลือกน้อยและเห็นพร้อมกันทั้งหมด ดีกว่า dropdown ที่ต้องกดก่อนถึงจะรู้ว่ามีอะไร */
export function FilterBar({
  label, options, value, onChange, tally,
}: {
  label: string;
  options: { value: string | null; label: string }[];
  value: string | null;
  onChange: (v: string | null) => void;
  tally?: ReactNode;
}) {
  return (
    <div className="bar">
      <span className="bar-l">{label}</span>
      {options.map(o => (
        <button
          key={o.value ?? '*'}
          className="f"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
      {tally && <span className="tally">{tally}</span>}
    </div>
  );
}
