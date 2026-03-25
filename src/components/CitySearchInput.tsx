
import React, { useState, useEffect, useRef } from 'react';
import { TOP_BRAZILIAN_CITIES } from '../constants/cities';

interface CitySearchInputProps {
  value: string;
  onChange: (value: string, lat?: number, lng?: number) => void;
  label: string;
}

interface CityData {
  name: string;
  state: string;
  fullName: string; // "City | Brazil"
}

let cachedCities: CityData[] | null = null;

const normalizeString = (str: string) => {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
};

const CitySearchInput: React.FC<CitySearchInputProps> = ({ value, onChange, label }) => {
  const [cities, setCities] = useState<CityData[]>(cachedCities || []);
  const [filteredCities, setFilteredCities] = useState<CityData[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCities = async () => {
      if (cachedCities && cachedCities.length > 0) return;
      setLoading(true);
      try {
        const response = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios?orderBy=nome');
        const data = await response.json();
        
        const cityObjects: CityData[] = data.map((city: any) => {
          const state = city.microrregiao?.mesorregiao?.UF?.sigla || 
                        city['regiao-imediata']?.['regiao-intermediaria']?.UF?.sigla || 
                        '';
          return {
            name: city.nome,
            state: state,
            fullName: `${city.nome} | Brazil`
          };
        });
        
        // Merge with top cities to ensure they are present and have correct data
        const topNames = Object.keys(TOP_BRAZILIAN_CITIES);
        const topCities: CityData[] = topNames.map(fullName => {
          const name = fullName.split('|')[0].trim();
          const found = cityObjects.find(c => c.name.toLowerCase() === name.toLowerCase());
          return {
            name: name,
            state: found?.state || '',
            fullName: fullName
          };
        });

        // Combine and remove duplicates based on fullName
        const combined = [...topCities];
        const seen = new Set(topCities.map(c => c.fullName));
        
        cityObjects.forEach(c => {
          if (!seen.has(c.fullName)) {
            combined.push(c);
            seen.add(c.fullName);
          }
        });
        
        cachedCities = combined;
        setCities(combined);
      } catch (error) {
        console.error('Error fetching cities:', error);
        // Fallback to top cities only
        const fallback = Object.keys(TOP_BRAZILIAN_CITIES).map(fullName => ({
          name: fullName.split('|')[0].trim(),
          state: '',
          fullName: fullName
        }));
        setCities(fallback);
      } finally {
        setLoading(false);
      }
    };

    fetchCities();
  }, []);

  useEffect(() => {
    if (showSuggestions) {
      const search = value.trim();
      const searchParts = normalizeString(search.split('|')[0].trim());
      
      if (searchParts.length > 0) {
        const filtered = cities.filter(city => 
          normalizeString(city.name).includes(searchParts) ||
          normalizeString(city.fullName).includes(searchParts)
        ).slice(0, 100); 
        setFilteredCities(filtered);
      } else {
        // Show top cities when empty
        const topNames = Object.keys(TOP_BRAZILIAN_CITIES).slice(0, 50);
        const topCities = cities.filter(c => topNames.includes(c.fullName));
        setFilteredCities(topCities.length > 0 ? topCities : cities.slice(0, 50));
      }
    }
  }, [value, cities, showSuggestions]);

  const handleSelect = (city: CityData) => {
    const localCoords = TOP_BRAZILIAN_CITIES[city.fullName];
    if (localCoords) {
      onChange(city.fullName, localCoords[0], localCoords[1]);
    } else {
      onChange(city.fullName, undefined, undefined);
    }
    setShowSuggestions(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col space-y-1.5 relative" ref={containerRef}>
      <span className="text-[11px] font-[900] text-gray-500 uppercase ml-2 tracking-wider">{label}</span>
      <div className="relative">
        <input 
          type="text" 
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setShowSuggestions(true)}
          placeholder="Digite sua cidade..."
          className="w-full bg-white border border-gray-200 px-5 py-3.5 rounded-2xl text-base font-bold text-[#212121] focus:outline-none focus:ring-4 focus:ring-yellow-400/20 transition-all shadow-sm"
        />
        {(loading || (cities.length === 0 && !cachedCities)) && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>

      {showSuggestions && (
        <div className="absolute z-[999] top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-2xl max-h-[320px] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-3 border-b border-gray-100 bg-gray-50/80 flex justify-between items-center sticky top-0 z-10 backdrop-blur-sm">
            <span className="text-[10px] font-black text-gray-400 uppercase px-1">Cidades ({cities.length || '...'})</span>
            <span className="text-[9px] font-black text-yellow-600 bg-white px-2 py-0.5 rounded-full border border-yellow-100">Selecione uma opção</span>
          </div>
          {filteredCities.length > 0 ? (
            filteredCities.map((city, index) => (
              <div
                key={`${city.fullName}-${index}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(city);
                }}
                className="w-full text-left px-5 py-4 hover:bg-yellow-50 active:bg-yellow-100 transition-colors border-b border-gray-50 last:border-0 flex items-center justify-between cursor-pointer group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-yellow-200 transition-colors">
                    <svg className="w-4 h-4 text-gray-400 group-hover:text-yellow-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-gray-800">{city.name}</span>
                    {city.state && (
                      <span className="text-[10px] font-bold text-gray-400">{city.state} | Brazil</span>
                    )}
                  </div>
                </div>
                {TOP_BRAZILIAN_CITIES[city.fullName] && (
                  <span className="text-[9px] font-black text-yellow-600 bg-yellow-100 px-2 py-1 rounded-md uppercase tracking-tighter">Principal</span>
                )}
              </div>
            ))
          ) : (
            <div className="p-8 text-center">
              <p className="text-sm text-gray-400 font-bold">Nenhuma cidade encontrada</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CitySearchInput;
