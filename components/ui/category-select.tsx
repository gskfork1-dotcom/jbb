"use client";

import { PRODUCT_CATEGORIES, ProductCategory } from "@/lib/constants";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CategorySelectProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function CategorySelect({ 
  value, 
  onChange, 
  placeholder = "Pilih kategori", 
  disabled = false,
  className = ""
}: CategorySelectProps) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {PRODUCT_CATEGORIES.map((category: ProductCategory) => (
          <SelectItem key={category.id} value={category.id}>
            <div className="flex items-center gap-2">
              <span className="text-lg">{category.icon}</span>
              <span>{category.displayName}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// Komponen untuk menampilkan badge kategori
interface CategoryBadgeProps {
  categoryId: string;
  className?: string;
}

export function CategoryBadge({ categoryId, className = "" }: CategoryBadgeProps) {
  const category = PRODUCT_CATEGORIES.find(cat => cat.id === categoryId);
  
  if (!category) {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 ${className}`}>
        Kategori Tidak Dikenal
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${category.color} ${className}`}>
      <span>{category.icon}</span>
      <span>{category.displayName}</span>
    </span>
  );
}

// Komponen untuk menampilkan kategori dengan icon besar (untuk homepage)
interface CategoryCardProps {
  category: ProductCategory;
  isSelected?: boolean;
  onClick?: () => void;
  className?: string;
}

export function CategoryCard({ 
  category, 
  isSelected = false, 
  onClick,
  className = ""
}: CategoryCardProps) {
  return (
    <div 
      onClick={onClick}
      className={`group flex flex-col items-center gap-3 text-center transition-all cursor-pointer ${
        isSelected ? 'scale-105' : 'hover:scale-105'
      } ${className}`}
    >
      <div className={`h-16 w-16 rounded-2xl ${
        isSelected ? 'bg-green-700 text-white' : category.color
      } flex items-center justify-center text-3xl transition-all shadow-sm`}>
        {category.icon}
      </div>
      <span className={`text-sm font-bold ${
        isSelected ? 'text-green-700' : 'text-gray-700 group-hover:text-green-700'
      }`}>
        {category.displayName}
      </span>
    </div>
  );
}

export default CategorySelect;