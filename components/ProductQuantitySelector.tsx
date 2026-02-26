"use client";

import { Button } from "@/components/ui/button";
import { Minus, Plus } from "lucide-react";
import { useState } from "react";

interface ProductQuantitySelectorProps {
  stock: number;
  initialQuantity?: number;
  onQuantityChange?: (quantity: number) => void;
}

export function ProductQuantitySelector({ 
  stock, 
  initialQuantity = 1, 
  onQuantityChange 
}: ProductQuantitySelectorProps) {
  const [quantity, setQuantity] = useState(initialQuantity);

  const increment = () => {
    if (quantity < stock) {
      const newQuantity = quantity + 1;
      setQuantity(newQuantity);
      onQuantityChange?.(newQuantity);
    }
  };

  const decrement = () => {
    if (quantity > 1) {
      const newQuantity = quantity - 1;
      setQuantity(newQuantity);
      onQuantityChange?.(newQuantity);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value)) {
      const newQuantity = Math.min(Math.max(value, 1), stock);
      setQuantity(newQuantity);
      onQuantityChange?.(newQuantity);
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <Button
        variant="outline"
        size="icon"
        className="h-10 w-10"
        onClick={decrement}
        disabled={quantity <= 1}
      >
        <Minus className="h-4 w-4" />
      </Button>
      <input
        type="number"
        min="1"
        max={stock}
        value={quantity}
        onChange={handleInputChange}
        className="w-16 text-center border rounded-md py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
      />
      <Button
        variant="outline"
        size="icon"
        className="h-10 w-10"
        onClick={increment}
        disabled={quantity >= stock}
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}