'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductSection from '@/components/ProductSection';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
}

const categoryTitles = {
  beverages: 'Refreshing Beverages',
  fast_food: 'Quick & Tasty Fast Food',
  main_course: 'Exquisite Main Courses',
  desserts: 'Sweet Delights',
};

export default function Home() {
  const [products, setProducts] = useState<Record<string, Product[]>>({});
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();

        if (data.products) {
          // Group products by category
          const categories = ['beverages', 'fast_food', 'main_course', 'desserts'];
          const productsByCategory: Record<string, Product[]> = {};

          categories.forEach(category => {
            productsByCategory[category] = data.products.filter((product: Product) => product.category === category);
          });

          setCategories(categories);
          setProducts(productsByCategory);
        }
      } catch (error) {
        console.error('Error loading products:', error);
        // Fallback to empty state
        setCategories(['beverages', 'fast_food', 'main_course', 'desserts']);
        setProducts({
          beverages: [],
          fast_food: [],
          main_course: [],
          desserts: []
        });
      }
    };

    loadProducts();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      <Navbar />

      {/* Hero Section */}
      <section id="home" className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.h1
              className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-orange-600 via-red-500 to-pink-500 bg-clip-text text-transparent mb-6"
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Swarg Bhojan
            </motion.h1>
            <motion.p
              className="text-xl md:text-2xl text-gray-700 mb-8 max-w-3xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Experience the divine taste of authentic Indian cuisine.
              Fresh ingredients, traditional recipes, and modern presentation.
            </motion.p>
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <motion.button
                className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transition-shadow"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Order Now
              </motion.button>
              <motion.button
                className="border-2 border-orange-500 text-orange-500 px-8 py-4 rounded-full font-semibold text-lg hover:bg-orange-500 hover:text-white transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                View Menu
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Menu Sections */}
      <section id="menu" className="py-16">
        {categories.map((category, index) => (
          <ProductSection
            key={category}
            title={categoryTitles[category as keyof typeof categoryTitles] || category}
            products={products[category] || []}
            category={category}
          />
        ))}
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">About Swarg Bhojan</h2>
            <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-red-500 mx-auto rounded-full"></div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Authentic Recipes',
                description: 'We use traditional recipes passed down through generations, ensuring every dish tells a story.',
                icon: '🍛'
              },
              {
                title: 'Fresh Ingredients',
                description: 'Only the freshest, highest quality ingredients make it into our kitchen.',
                icon: '🥬'
              },
              {
                title: 'Modern Experience',
                description: 'Traditional flavors meet contemporary presentation and service.',
                icon: '✨'
              }
            ].map((item, index) => (
              <motion.div
                key={item.title}
                className="text-center p-6 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl shadow-lg"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                <div className="text-6xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
