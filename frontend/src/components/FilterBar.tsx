export type Filter = 'all' | 'active' | 'completed';

interface Props {
  current: Filter;
  onChange: (f: Filter) => void;
}

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all',       label: 'すべて' },
  { value: 'active',    label: '未完了' },
  { value: 'completed', label: '完了済み' },
];

export default function FilterBar({ current, onChange }: Props) {
  return (
    <div className="filters">
      {FILTERS.map(f => (
        <button
          key={f.value}
          className={`filter-btn${current === f.value ? ' active' : ''}`}
          onClick={() => onChange(f.value)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
