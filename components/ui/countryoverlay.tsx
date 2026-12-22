import React from "react";

interface Country {
  countryID: string;
  flag: string;
  name: string;
}

interface CountryOverlayProps {
  countries: Country[];
  speechTags: string[];
  toggleCountrySelection: (countryID: string) => void;
  closeCountryOverlay: () => void;
}

const CountryOverlay: React.FC<CountryOverlayProps> = ({
  countries,
  speechTags,
  toggleCountrySelection,
  closeCountryOverlay,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadein">
    <div className="bg-gradient-to-b from-gray-800 to-gray-900 text-white rounded-2xl p-8 max-h-[85vh] w-[90vw] max-w-md overflow-y-auto relative shadow-2xl border border-gray-700 animate-slidein-up">
      <button
        className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-xl font-bold text-gray-400 hover:text-red-400 cursor-pointer rounded-full transition-colors animate-btn-pop"
        onClick={closeCountryOverlay}
        aria-label="Close"
      >
        ×
      </button>
      <h2 className="text-2xl font-bold mb-6 pr-8 bg-clip-text text-transparent bg-gradient-to-r from-blue-300 to-blue-500 animate-text-pop">
        Select delegations to tag
      </h2>
      <div className="flex flex-col gap-2">
        {countries.map((country, idx) => (
          <label
            key={country.countryID}
            className="px-4 py-3 rounded-lg bg-gray-800/50 hover:bg-gray-700/80 border border-gray-700 hover:border-blue-400 flex items-center gap-3 cursor-pointer transition-all duration-200 hover:shadow-md animate-fadein-up"
            style={{ animationDelay: `${idx * 40}ms` }}
          >
            <input
              type="checkbox"
              checked={speechTags.includes(country.countryID)}
              onChange={() => toggleCountrySelection(country.countryID)}
              className="w-5 h-5 accent-blue-500 cursor-pointer rounded focus:ring-blue-500 focus:ring-2 animate-btn-pop"
            />
            <span className="text-2xl animate-bounce-slow">{country.flag}</span>
            <span className="font-medium animate-text-pop">{country.name}</span>
          </label>
        ))}
      </div>
    </div>
  </div>
);

export default CountryOverlay;
