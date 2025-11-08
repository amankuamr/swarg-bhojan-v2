'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Star, Plus, Check } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { useState } from 'react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
}

interface ProductCardProps {
  product: Product;
  index: number;
}

const ProductCard = ({ product, index }: ProductCardProps) => {
  const { addItem, state } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const isInCart = state.items.some(item => item.id === product.id);

  const handleAddToCart = async () => {
    setIsAdding(true);

    // Add item to cart
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
    });

    // Show success animation
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);

    setIsAdding(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      whileHover={{ y: -5 }}
      className="h-full"
    >
      <Card className="h-full overflow-hidden hover:shadow-xl transition-shadow duration-300 bg-white border-0 shadow-lg">
        <div className="relative overflow-hidden">
          <motion.img
            src={product.image_url || '/images/placeholder.jpg'}
            alt={product.name}
            className="w-full h-48 object-cover"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3 }}
          />
          <div className="absolute top-2 right-2 bg-orange-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
            ₹{product.price.toFixed(2)}
          </div>
          {isInCart && (
            <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
              In Cart
            </div>
          )}
        </div>

        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-900 line-clamp-1">
            {product.name}
          </CardTitle>
          <CardDescription className="text-gray-600 line-clamp-2">
            {product.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="flex items-center space-x-1 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${i < 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
              />
            ))}
            <span className="text-sm text-gray-500 ml-1">(4.0)</span>
          </div>
        </CardContent>

        <CardFooter className="pt-0">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full"
          >
            <Button
              onClick={handleAddToCart}
              disabled={isAdding}
              className={`w-full font-semibold py-2 px-4 rounded-lg transition-colors duration-200 ${
                added
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : isInCart
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : 'bg-orange-500 hover:bg-orange-600 text-white'
              }`}
            >
              {isAdding ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Adding...
                </>
              ) : added ? (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Added!
                </>
              ) : isInCart ? (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Add More
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Add to Cart
                </>
              )}
            </Button>
          </motion.div>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default ProductCard;