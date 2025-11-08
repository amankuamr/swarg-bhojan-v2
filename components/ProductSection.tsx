'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import Link from 'next/link';
import ProductCard from './ProductCard';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
}

interface ProductSectionProps {
  title: string;
  products: Product[];
  category: string;
  showAll?: boolean;
}

const ProductSection = ({ title, products, category, showAll = false }: ProductSectionProps) => {
  const categoryColors = {
    beverages: 'from-blue-500 to-cyan-500',
    fast_food: 'from-red-500 to-pink-500',
    main_course: 'from-green-500 to-emerald-500',
    desserts: 'from-purple-500 to-violet-500',
  };

  const bgColor = categoryColors[category as keyof typeof categoryColors] || 'from-gray-500 to-gray-600';

  // Show only first 8 products (2 rows of 4) on home page, all on category pages
  const displayProducts = showAll ? products : products.slice(0, 8);
  const hasMoreProducts = !showAll && products.length > 8;

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className={`text-4xl font-bold bg-gradient-to-r ${bgColor} bg-clip-text text-transparent mb-4`}>
            {title}
          </h2>
          <div className={`w-24 h-1 bg-gradient-to-r ${bgColor} mx-auto rounded-full`}></div>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
        >
          {displayProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </motion.div>

        {/* Show All Button - Only on home page when there are more products */}
        {hasMoreProducts && !showAll && (
          <motion.div
            className="text-center mt-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <Link href={`/category/${category}`}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  className={`bg-gradient-to-r ${bgColor} hover:opacity-90 text-white shadow-lg px-8 py-3 text-lg font-semibold`}
                >
                  Show All {title}
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>
            </Link>
          </motion.div>
        )}

        {products.length === 0 && (
          <motion.div
            className="text-center py-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-gray-500 text-lg">No products available in this category yet.</p>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default ProductSection;