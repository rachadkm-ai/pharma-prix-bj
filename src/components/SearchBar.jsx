import { Search as SearchIcon } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = "Rechercher un médicament..." }) {
  return (
    <div className="search-container" role="search">
      <SearchIcon className="search-icon" size={20} aria-hidden="true" />
      <input
        type="text"
        className="search-input"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
