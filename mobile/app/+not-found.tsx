import { Stack, useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import CustomButton from '@/components/ui/CustomButton';
import LottieAnimation from '@/components/ui/LottieAnimation';
import { useAuth } from '@/context/AuthContext';
import { createThemedStyles } from '@/context/ThemeContext';

export default function NotFoundScreen() {
  const styles = useStyles();
  const router = useRouter();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const size = Math.min(width, 480);
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Page not found' }} />
      <LottieAnimation
        animationData={require('@/assets/animations/404-error.json')}
        width={size}
        height={size * 0.8}
      />
      <CustomButton title="Go home" onPress={() => router.replace(user ? '/' : '/login')} />
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 20,
      backgroundColor: colors.pageSolid,
      backgroundImage: colors.page,
    },
  })
);
