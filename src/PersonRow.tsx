import { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { fullName, place, type Person } from './people';
import type { Theme } from './theme';

/** All rows have the same height, so the list knows where each row is without measuring it. */
export const ROW_HEIGHT = 76;

type Props = { person: Person; theme: Theme };

/** memo: a row renders again only when its person or the theme changes, not when a page is added. */
export const PersonRow = memo(function PersonRow({ person, theme }: Props) {
  return (
    <View style={[styles.row, { borderBottomColor: theme.line }]} accessible>
      <Image style={[styles.photo, { backgroundColor: theme.field }]} source={{ uri: person.picture.large }} />
      <View style={styles.texts}>
        <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
          {fullName(person)}
        </Text>
        <Text style={{ color: theme.secondary }} numberOfLines={1}>
          {place(person)}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { height: ROW_HEIGHT, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  photo: { width: 52, height: 52, borderRadius: 26 },
  texts: { flex: 1, gap: 3 },
  name: { fontSize: 17, fontWeight: '600' },
});
