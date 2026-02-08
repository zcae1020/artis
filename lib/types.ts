/**
 * PostgreSQL Schema Types for Art Marketplace
 * These types match the database tables and can be used with Supabase.
 */

export type UserRole = 'collector' | 'artist' | 'admin' | 'developer';

export interface Profile {
  id: string; // matches auth.users.id
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  updated_at: string;
}

export interface Artist {
  id: string;
  name: string;
  bio: string | null;
  profile_image_url: string | null;
  instagram_url: string | null;
  created_at: string;
}

export interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  image_url: string;
  artist_id: string;
  created_at: string;
  // Join data
  artist?: Artist;
}

export interface Order {
  id: string;
  user_id: string;
  total_amount: number;
  status: 'pending' | 'completed' | 'cancelled';
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price_at_purchase: number;
}
