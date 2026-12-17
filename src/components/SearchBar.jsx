import { Search as SearchIcon } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = "Rechercher un médicament..." }) {
  return (
    <div className="search-container">
      <SearchIcon className="search-icon" size={20} />
      <input 
        type="text" 
        className="search-input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
