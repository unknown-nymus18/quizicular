import { useBottomTabBarHeight } from 'expo-router/js-tabs';
import { useState, type ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createThemedStyles, useTheme } from '@/context/ThemeContext';

import Logo from './Logo';
import ThemeToggle from './ThemeToggle';

/** The space around a tab's content. */
export const TAB_PADDING = 20;

interface Props {
  children: ReactNode;
  /** Runs when the user pulls down. Leave out for screens with nothing to reload. */
  onRefresh?: () => Promise<unknown>;
}

/** A scrolling tab, with the logo and the theme switch on top like the web app's header. */
function TabScreen({ children, onRefresh }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  // The tab bar floats over the content, so leave room to scroll clear of it.
  const barHeight = useBottomTabBarHeight();
  const [refreshing, setRefreshing] = useState(false);

  async function refresh() {
    setRefreshing(true);
    await onRefresh?.();
    setRefreshing(false);
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <View style={styles.header}>
        <Logo size={34} />
        <ThemeToggle />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        scrollIndicatorInsets={{ bottom: barHeight }}
        contentContainerStyle={[styles.content, { paddingBottom: TAB_PADDING + barHeight }]}
        refreshControl={
          onRefresh && (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={colors.accent}
              colors={[colors.accent]}
              progressBackgroundColor={colors.surface}
            />
          )
        }>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.pageSolid, backgroundImage: colors.page },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: 56,
      paddingLeft: TAB_PADDING,
      paddingRight: TAB_PADDING - 10,
    },
    content: {
      flexGrow: 1,
      width: '100%',
      maxWidth: 640,
      alignSelf: 'center',
      padding: TAB_PADDING,
    },
  })
);

export default TabScreen;
