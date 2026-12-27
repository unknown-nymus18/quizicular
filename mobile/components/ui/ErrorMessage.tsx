import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';

function ErrorMessage({ children }: { children: string }) {
  const styles = useStyles();
  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.message}>{children}</Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: {
      marginVertical: 16,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: colors.errorLine,
      borderRadius: 12,
      backgroundColor: colors.errorBg,
    },
    message: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 22, color: colors.wrong },
  })
);

export default ErrorMessage;
