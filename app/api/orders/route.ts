import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    let orders;
    if (userId) {
      const stmt = db.prepare(`
        SELECT o.*,
               GROUP_CONCAT(
                 JSON_OBJECT(
                   'id', oi.id,
                   'productId', oi.productId,
                   'productName', oi.productName,
                   'productPrice', oi.productPrice,
                   'quantity', oi.quantity,
                   'image_url', oi.image_url
                 )
               ) as items_json
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.orderId
        WHERE o.userId = ?
        GROUP BY o.id
        ORDER BY o.createdAt DESC
      `);
      orders = stmt.all(userId);
    } else {
      const stmt = db.prepare(`
        SELECT o.*,
               GROUP_CONCAT(
                 JSON_OBJECT(
                   'id', oi.id,
                   'productId', oi.productId,
                   'productName', oi.productName,
                   'productPrice', oi.productPrice,
                   'quantity', oi.quantity,
                   'image_url', oi.image_url
                 )
               ) as items_json
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.orderId
        GROUP BY o.id
        ORDER BY o.createdAt DESC
      `);
      orders = stmt.all();
    }

    // Parse the JSON data and format orders
    const formattedOrders = orders.map((order: any) => ({
      ...order,
      items: order.items_json ? JSON.parse(order.items_json) : [],
      customerInfo: JSON.parse(order.customerInfo),
      createdAt: order.createdAt,
      total: order.total,
      status: order.status,
      paymentMethod: order.paymentMethod,
      estimatedTime: order.estimatedTime
    }));

    return NextResponse.json({ orders: formattedOrders });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, items, total, customerInfo, paymentMethod, status, estimatedTime } = body;

    if (!userId || !items || !total || !customerInfo) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const orderId = 'ORD-' + Date.now();
    const createdAt = new Date().toISOString();

    // Start transaction
    const insertOrder = db.prepare(`
      INSERT INTO orders (id, userId, total, customerInfo, paymentMethod, status, createdAt, estimatedTime)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (orderId, productId, productName, productPrice, quantity, image_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    // Insert order
    insertOrder.run(
      orderId,
      userId,
      total,
      JSON.stringify(customerInfo),
      paymentMethod || 'cod',
      status || 'confirmed',
      createdAt,
      estimatedTime || '30-45 minutes'
    );

    // Insert order items
    for (const item of items) {
      insertOrderItem.run(
        orderId,
        item.id || item.productId || 0,
        item.name || item.productName || 'Unknown Item',
        item.price || item.productPrice || 0,
        item.quantity || 1,
        item.image_url || '/images/placeholder.jpg'
      );
    }

    return NextResponse.json({
      id: orderId,
      userId,
      items,
      total,
      customerInfo,
      paymentMethod: paymentMethod || 'cod',
      status: status || 'confirmed',
      createdAt,
      estimatedTime: estimatedTime || '30-45 minutes'
    });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}