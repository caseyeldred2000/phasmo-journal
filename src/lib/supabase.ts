import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './config';

// Set these in a .env file (see .env.example). Both are safe to ship in the app:
// the database rules in supabase/migrations decide what each user can do.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL || SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || SUPABASE_PUBLISHABLE_KEY;

export const backendConfigured = url.startsWith('https://') && key.length > 20;

export const supabase: SupabaseClient | null = backendConfigured
  ? createClient(url, key, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// Keep the login fresh only while the app is open.
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

export type Profile = { id: string; username: string; friend_code: string };

export type FriendRow = {
  friend_id: string;
  username: string;
  friend_code: string;
  status: 'pending' | 'accepted';
  incoming: boolean;
  room_code: string | null;
};

export type Room = {
  id: string;
  code: string;
  host_id: string;
  difficulty_id: string;
  marks: Record<string, 'found' | 'ruled'>;
  pace: 'early' | 'normal' | 'late' | null;
  hunts: number;
  smudge_started_at: string | null;
  smudge_stopped_at?: string | null;
  closed_at: string | null;
};

export type RoomEvent = {
  id: number;
  user_id: string;
  kind: string;
  detail: string;
  created_at: string;
};
