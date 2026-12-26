import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { searchPeople, type Person } from './people';
import { PersonRow, ROW_HEIGHT } from './PersonRow';
import { useTheme } from './theme';
import { usePeople } from './usePeople';

export function PeopleScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { people, status, loadMore, refresh } = usePeople();
  const [query, setQuery] = useState('');

  const found = useMemo(() => searchPeople(people, query), [people, query]);
  const isSearching = query.trim() !== '';
  const renderItem = useCallback<ListRenderItem<Person>>(({ item }) => <PersonRow person={item} theme={theme} />, [theme]);

  const footer = () => {
    if (status === 'loading') return <ActivityIndicator style={styles.message} size="large" color={theme.accent} accessibilityLabel="Loading" />;
    if (status === 'failed')
      return (
        <View style={styles.message}>
          <Text style={{ color: theme.secondary }}>The people could not be loaded.</Text>
          <Pressable accessibilityRole="button" onPress={loadMore} hitSlop={8}>
            <Text style={[styles.retry, { color: theme.accent }]}>Try again</Text>
          </Pressable>
        </View>
      );
    if (isSearching && found.length === 0)
      return <Text style={[styles.message, { color: theme.secondary }]}>Nobody matches “{query.trim()}”.</Text>;
    return undefined;
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: theme.line }]}>
        <View style={styles.titles}>
          <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
            Contacts
          </Text>
          <Text style={{ color: theme.secondary }}>{isSearching ? `${found.length} of ${people.length}` : people.length}</Text>
        </View>
        <TextInput
          style={[styles.search, { backgroundColor: theme.field, color: theme.text }]}
          value={query}
          onChangeText={setQuery}
          placeholder="Search by name or place"
          placeholderTextColor={theme.secondary}
          accessibilityLabel="Search"
          autoCorrect={false}
          clearButtonMode="while-editing"
          returnKeyType="search"
        />
      </View>
      <FlatList
        testID="people"
        data={found}
        renderItem={renderItem}
        keyExtractor={(person) => person.login.uuid}
        getItemLayout={(_, index) => ({ length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index })}
        // A search looks at the people on the phone. A short result must not load page after page.
        onEndReached={isSearching || status === 'failed' ? undefined : loadMore}
        onEndReachedThreshold={0.5}
        refreshing={status === 'refreshing'}
        onRefresh={refresh}
        ListFooterComponent={footer()}
        contentContainerStyle={{ paddingBottom: insets.bottom }}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { padding: 16, gap: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  titles: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  title: { fontSize: 30, fontWeight: '800' },
  search: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 16 },
  message: { padding: 28, gap: 10, alignItems: 'center', textAlign: 'center' },
  retry: { fontSize: 16, fontWeight: '600' },
});
