type SearchBarProps = {
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  onReset: () => void;
};

export const SearchBar = ({ value, placeholder, onChange, onReset }: SearchBarProps) => (
  <div className="search-bar">
    <input
      type="text"
      value={value}
      placeholder={placeholder || 'Search tasks...'}
      onChange={(event) => onChange(event.target.value)}
    />
    {value ? (
      <button type="button" className="secondary" onClick={onReset}>
        Clear
      </button>
    ) : null}
  </div>
);

