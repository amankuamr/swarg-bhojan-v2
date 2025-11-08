import { NextRequest, NextResponse } from 'next/server';
import db, { getProducts, getProductsByCategory, getCategories } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    let products;

    if (category) {
      products = getProductsByCategory(category);
    } else {
      products = getProducts();
    }

    return NextResponse.json({ products });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, price, category, image_url } = body;

    if (!name || !price || !category) {
      return NextResponse.json({ error: 'Name, price, and category are required' }, { status: 400 });
    }

    const stmt = db.prepare(`
      INSERT INTO products (name, description, price, category, image_url)
      VALUES (?, ?, ?, ?, ?)
    `);

    const result = stmt.run(name, description || '', price, category, image_url);

    return NextResponse.json({
      id: result.lastInsertRowid,
      name,
      description,
      price,
      category,
      image_url
    });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}