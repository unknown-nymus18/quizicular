import { StyleSheet, Text, View } from 'react-native';

function ErrorMessage({ children }: { children: string }) {
  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.message}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#feb2b2',
    borderRadius: 8,
    backgroundColor: '#fed7d7',
  },
  message: { color: '#c53030', fontSize: 14, fontWeight: '500', textAlign: 'center' },
});

export default ErrorMessage;
