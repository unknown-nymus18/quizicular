import { StyleSheet } from 'react-native';

import { colors } from './theme';

/** Text styles shared by the login and register screens. */
export const formStyles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '800', textAlign: 'center', color: '#0f172a' },
  subtitle: {
    marginTop: 10,
    marginBottom: 24,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    color: colors.subtle,
  },
  link: {
    marginTop: 12,
    padding: 10,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    color: '#5a67d8',
  },
});
