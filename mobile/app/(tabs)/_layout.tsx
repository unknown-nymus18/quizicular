import { BlurTargetView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { createRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import GlassTabBar, { tabBarHeight } from '@/components/ui/GlassTabBar';

type TabName = 'index' | 'leaderboard' | 'profile';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  // What the glass blurs on Android: the content of the tab that is open.
  const [targets] = useState(() => ({
    index: createRef<ComponentRef<typeof View>>(),
    leaderboard: createRef<ComponentRef<typeof View>>(),
    profile: createRef<ComponentRef<typeof View>>(),
  }));

  return (
    <Tabs
      screenLayout={({ route, children }) => (
        <BlurTargetView ref={targets[route.name as TabName]} style={styles.screen}>
          {children}
        </BlurTargetView>
      )}
      tabBar={(props) => (
        <GlassTabBar
          {...props}
          blurTarget={targets[props.state.routes[props.state.index].name as TabName]}
        />
      )}
      screenOptions={{
        // Tells useBottomTabBarHeight() how much the bar covers.
        tabBarStyle: { height: tabBarHeight(insets.bottom) },
        // Tabs are the main navigation; only stack screens have a header.
        headerShown: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'house.fill', android: 'home', web: 'home' }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{
          title: 'Leaderboard',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'trophy.fill', android: 'trophy', web: 'trophy' }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'person.fill', android: 'person', web: 'person' }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
