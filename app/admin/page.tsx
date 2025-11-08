'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Edit, Trash2, ArrowLeft, Database, Package } from 'lucide-react';
import Link from 'next/link';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
}

const AdminPanel = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    image_url: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Load products from API
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        if (data.products) {
          setProducts(data.products);
        }
      } catch (error) {
        console.error('Error loading products:', error);
        setProducts([]);
      }
    };

    loadProducts();
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Create a preview URL for the selected file
      const previewUrl = URL.createObjectURL(file);
      setFormData(prev => ({ ...prev, image_url: previewUrl }));
    }
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!selectedFile || !formData.category) return null;

    setUploading(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('file', selectedFile);
      formDataUpload.append('category', formData.category);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formDataUpload,
      });

      if (response.ok) {
        const data = await response.json();
        return data.imageUrl;
      } else {
        const error = await response.json();
        alert(`Upload failed: ₹{error.error}`);
        return null;
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload image. Please try again.');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      image_url: product.image_url || '/images/placeholder.jpg',
    });
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct || !formData.name || !formData.price || !formData.category) {
      alert('Please fill in all required fields');
      return;
    }

    let imageUrl = formData.image_url;

    // Upload image if a file is selected
    if (selectedFile) {
      const uploadedUrl = await uploadImage();
      if (uploadedUrl) {
        imageUrl = uploadedUrl;
      } else {
        return; // Upload failed, don't proceed
      }
    }

    try {
      const response = await fetch(`/api/products/₹{editingProduct.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price),
          category: formData.category,
          image_url: imageUrl,
        }),
      });

      if (response.ok) {
        const updatedProduct = await response.json();
        setProducts(products.map(product =>
          product.id === editingProduct.id ? updatedProduct : product
        ));

        // Reset form
        setFormData({
          name: '',
          description: '',
          price: '',
          category: '',
          image_url: '',
        });
        setSelectedFile(null);
        setEditingProduct(null);
      } else {
        const error = await response.json();
        alert(`Error: ₹{error.error}`);
      }
    } catch (error) {
      console.error('Error updating product:', error);
      alert('Failed to update product. Please try again.');
    }
  };

  const cancelEdit = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      image_url: '',
    });
  };

  const handleAddProduct = async () => {
    if (!formData.name || !formData.price || !formData.category) {
      alert('Please fill in all required fields');
      return;
    }

    let imageUrl = formData.image_url;

    // Upload image if a file is selected
    if (selectedFile) {
      const uploadedUrl = await uploadImage();
      if (uploadedUrl) {
        imageUrl = uploadedUrl;
      } else {
        return; // Upload failed, don't proceed
      }
    }

    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price),
          category: formData.category,
          image_url: imageUrl,
        }),
      });

      if (response.ok) {
        const newProduct = await response.json();
        setProducts([...products, newProduct]);

        // Reset form
        setFormData({
          name: '',
          description: '',
          price: '',
          category: '',
          image_url: '',
        });
        setSelectedFile(null);
        setIsAddingProduct(false);
      } else {
        const error = await response.json();
        alert(`Error: ₹{error.error}`);
      }
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Failed to add product. Please try again.');
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        const response = await fetch(`/api/products/₹{id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setProducts(products.filter(product => product.id !== id));
        } else {
          const error = await response.json();
          alert(`Error: ₹{error.error}`);
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product. Please try again.');
      }
    }
  };

  const categories = [
    { value: 'beverages', label: 'Beverages' },
    { value: 'fast_food', label: 'Fast Food' },
    { value: 'main_course', label: 'Main Course' },
    { value: 'desserts', label: 'Desserts' },
  ];

  const imageOptions = [
    { value: '/images/placeholder.jpg', label: 'Default Placeholder', preview: '🖼️' },
    { value: '/images/chai.jpg', label: 'Masala Chai', preview: '☕' },
    { value: '/images/lassi.jpg', label: 'Lassi', preview: '🥛' },
    { value: '/images/juice.jpg', label: 'Fresh Juice', preview: '🧃' },
    { value: '/images/paneer-tikka.jpg', label: 'Paneer Tikka', preview: '🍢' },
    { value: '/images/biryani.jpg', label: 'Chicken Biryani', preview: '🍚' },
    { value: '/images/burger.jpg', label: 'Veg Burger', preview: '🍔' },
    { value: '/images/butter-chicken.jpg', label: 'Butter Chicken', preview: '🍛' },
    { value: '/images/paneer-masala.jpg', label: 'Paneer Masala', preview: '🍛' },
    { value: '/images/dal-makhani.jpg', label: 'Dal Makhani', preview: '🍛' },
    { value: '/images/ras-malai.jpg', label: 'Ras Malai', preview: '🍮' },
    { value: '/images/gulab-jamun.jpg', label: 'Gulab Jamun', preview: '🍬' },
    { value: '/images/ice-cream.jpg', label: 'Ice Cream', preview: '🍦' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="hover:bg-orange-50">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Website
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  Admin Panel
                </h1>
                <p className="text-sm text-gray-600">Manage your restaurant menu</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <Button
                onClick={() => setIsAddingProduct(!isAddingProduct)}
                className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
              <Link href="/admin/orders">
                <Button variant="outline" className="border-green-500 text-green-500 hover:bg-green-50">
                  <Package className="h-4 w-4 mr-2" />
                  Manage Orders
                </Button>
              </Link>
              <Link href="/admin/database">
                <Button variant="outline" className="border-blue-500 text-blue-500 hover:bg-blue-50">
                  <Database className="h-4 w-4 mr-2" />
                  View Database
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Add/Edit Product Form */}
        {(isAddingProduct || editingProduct) && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-8"
          >
            <Card className="shadow-xl border-0 bg-white/95 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50">
                <CardTitle className="text-xl text-gray-900">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </CardTitle>
                <CardDescription className="text-gray-600">
                  {editingProduct ? 'Update the product details' : 'Fill in the details to add a new product to your menu'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Enter product name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => handleInputChange('price', e.target.value)}
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                  <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Enter product description"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Image</label>
                  <div className="space-y-3">
                    {/* File Upload */}
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Upload New Image</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                      />
                      {uploading && (
                        <p className="text-sm text-blue-600 mt-1">Uploading image...</p>
                      )}
                    </div>

                    {/* OR Separator */}
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white px-2 text-muted-foreground">Or select existing</span>
                      </div>
                    </div>

                    {/* Existing Image Selector */}
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Choose Existing Image</label>
                      <Select
                        value={selectedFile ? '' : formData.image_url}
                        onValueChange={(value) => {
                          setSelectedFile(null); // Clear file selection when choosing existing
                          handleInputChange('image_url', value);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a product image" />
                        </SelectTrigger>
                        <SelectContent>
                          {imageOptions.map((image) => (
                            <SelectItem key={image.value} value={image.value}>
                              <div className="flex items-center space-x-2">
                                <span className="text-lg">{image.preview}</span>
                                <span>{image.label}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Image Preview */}
                    {formData.image_url && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-500 mb-1">Preview:</p>
                        <img
                          src={formData.image_url}
                          alt="Selected product"
                          className="w-20 h-20 object-cover rounded-lg border"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/images/placeholder.jpg';
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button
                    onClick={editingProduct ? handleUpdateProduct : handleAddProduct}
                    className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg"
                  >
                    {editingProduct ? 'Update Product' : 'Add Product'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={editingProduct ? cancelEdit : () => setIsAddingProduct(false)}
                    className="border-orange-300 hover:bg-orange-50"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Products List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              whileHover={{ y: -5 }}
            >
              <Card className="h-full shadow-lg hover:shadow-xl transition-shadow duration-300 border-0 bg-white/95 backdrop-blur-sm">
                <div className="relative overflow-hidden rounded-t-lg">
                  <img
                    src={product.image_url || '/images/placeholder.jpg'}
                    alt={product.name}
                    className="w-full h-48 object-cover transition-transform duration-300 hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/placeholder.jpg';
                    }}
                  />
                  <div className="absolute top-2 right-2 bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
                    ₹{product.price.toFixed(2)}
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-bold text-gray-900">{product.name}</CardTitle>
                  <CardDescription className="capitalize text-orange-600 font-medium bg-orange-50 px-2 py-1 rounded-full text-xs inline-block">
                    {product.category.replace('_', ' ')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 border-orange-300 hover:bg-orange-50"
                      onClick={() => handleEditProduct(product)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteProduct(product.id)}
                      className="hover:bg-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {products.length === 0 && (
          <motion.div
            className="text-center py-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No products yet</h3>
            <p className="text-gray-500 mb-6">Start building your menu by adding your first product!</p>
            <Button
              onClick={() => setIsAddingProduct(true)}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Product
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;