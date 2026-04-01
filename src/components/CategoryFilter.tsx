import { CATEGORIES } from '../constants';
import { cn } from '../lib/utils';

interface CategoryFilterProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

export default function CategoryFilter({ activeCategory, onCategoryChange }: CategoryFilterProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-hide no-scrollbar">
      {CATEGORIES.map((category) => (
        <button
          key={category}
          onClick={() => onCategoryChange(category)}
          className={cn(
            "px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 border",
            activeCategory === category
              ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20"
              : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white"
          )}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
