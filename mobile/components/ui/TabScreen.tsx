import { useState, type ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { gradients } from '@/constants/theme';

interface Props {
  children: ReactNode;
  /** Runs when the user pulls down. Leave out for screens with nothing to reload. */
  onRefresh?: () => Promise<unknown>;
}

/** A scrolling tab. Tabs have no header, so this keeps clear of the status bar. */
function TabScreen({ children, onRefresh }: Props) {
  const [refreshing, setRefreshing] = useState(false);

  async function refresh() {
    setRefreshing(true);
    await onRefresh?.();
    setRefreshing(false);
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          onRefresh && <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        }>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#faf5fe', backgroundImage: gradients.page },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 20 },
});

export default TabScreen;
