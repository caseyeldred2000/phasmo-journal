import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export type NewsPost = { id: number; title: string; body: string; link: string | null; created_at: string };

const KEY = 'phasmo-journal/news/v1';

/**
 * Published posts from the `news` table, newest first. Shows the last copy
 * straight away (works offline), then refreshes from the server.
 */
export function useNews(limit = 3) {
  const [posts, setPosts] = useState<NewsPost[]>([]);

  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw && live) setPosts(JSON.parse(raw));
      })
      .catch(() => {});
    if (supabase) {
      supabase
        .from('news')
        .select('id, title, body, link, created_at')
        .eq('published', true)
        .order('created_at', { ascending: false })
        .limit(10)
        .then(({ data, error }) => {
          if (error || !data || !live) return;
          setPosts(data as NewsPost[]);
          AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
        });
    }
    return () => {
      live = false;
    };
  }, []);

  return posts.slice(0, limit);
}
