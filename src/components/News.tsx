import { Linking, Pressable, Text, View } from 'react-native';
import { useNews } from '../lib/news';
import { colors, fonts } from '../lib/theme';
import { Card, H2, Small } from './Journal';

const date = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

/** “From the journal”: short posts about patches and app updates. Hidden when there are none. */
export function News({ limit = 3 }: { limit?: number }) {
  const posts = useNews(limit);
  if (!posts.length) return null;
  return (
    <View style={{ gap: 10 }}>
      <H2>From the journal</H2>
      {posts.map((p) => (
        <Card key={p.id}>
          <Small>{date(p.created_at)}</Small>
          <Text style={{ fontFamily: fonts.handBold, fontSize: 19, color: colors.ink }}>{p.title}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.ink }}>{p.body}</Text>
          {p.link ? (
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(p.link!).catch(() => {})} style={{ minHeight: 44, justifyContent: 'center' }}>
              <Text style={{ fontFamily: fonts.hand, fontSize: 16, color: colors.redInk, textDecorationLine: 'underline' }}>Read more</Text>
            </Pressable>
          ) : null}
        </Card>
      ))}
    </View>
  );
}
