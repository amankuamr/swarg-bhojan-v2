'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductSection from '@/components/ProductSection';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
}

const CategoryPage = () => {
  const params = useParams();
  const category = params.category as string;
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const categoryTitles = {
    beverages: 'Refreshing Beverages',
    fast_food: 'Quick & Tasty Fast Food',
    main_course: 'Exquisite Main Courses',
    desserts: 'Sweet Delights',
  };

  const categoryDescriptions = {
    beverages: 'Discover our wide range of refreshing beverages, from traditional Indian drinks to modern favorites.',
    fast_food: 'Satisfy your cravings with our delicious fast food options, perfect for a quick meal.',
    main_course: 'Indulge in our carefully crafted main courses, made with the finest ingredients and authentic flavors.',
    desserts: 'End your meal on a sweet note with our irresistible dessert collection.',
  };

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await fetch(`/api/products?category=${category}`);
        const data = await response.json();
        if (data.products) {
          setProducts(data.products);
        }
      } catch (error) {
        console.error('Error loading products:', error);
      } finally {
        setLoading(false);
      }
    };

    if (category) {
      loadProducts();
    }
  }, [category]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading {categoryTitles[category as keyof typeof categoryTitles] || category}...</p>
        </div>
      </div>
    );
  }

  const categoryColors = {
    beverages: 'from-blue-500 to-cyan-500',
    fast_food: 'from-red-500 to-pink-500',
    main_course: 'from-green-500 to-emerald-500',
    desserts: 'from-purple-500 to-violet-500',
  };

  const bgColor = categoryColors[category as keyof typeof categoryColors] || 'from-gray-500 to-gray-600';

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      <Navbar />

      {/* Header */}
      <section className="pt-16 pb-12 px-4 sm:px-6 lg:px-8 page-content">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Link href="/">
              <Button variant="ghost" className="mb-6 hover:bg-orange-50">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>

            <motion.h1
              className={`text-5xl md:text-6xl font-bold bg-gradient-to-r ${bgColor} bg-clip-text text-transparent mb-6`}
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {categoryTitles[category as keyof typeof categoryTitles] || category.replace('_', ' ')}
            </motion.h1>

            <motion.p
              className="text-xl text-gray-700 max-w-3xl mx-auto mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              {categoryDescriptions[category as keyof typeof categoryDescriptions] || `Explore our complete collection of ${category.replace('_', ' ')}.`}
            </motion.p>

            <motion.div
              className={`inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r ${bgColor} text-white font-semibold text-lg shadow-lg`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              {products.length} {products.length === 1 ? 'Item' : 'Items'} Available
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Products Section */}
      <ProductSection
        title={`All ${categoryTitles[category as keyof typeof categoryTitles] || category.replace('_', ' ')}`}
        products={products}
        category={category}
        showAll={true}
      />

      <Footer />
    </div>
  );
};

export default CategoryPage;