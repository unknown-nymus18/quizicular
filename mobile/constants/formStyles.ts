import { StyleSheet } from 'react-native';

import { createThemedStyles } from '@/context/ThemeContext';

import { fonts } from './theme';

/** Text styles shared by the login and register screens. */
export const useFormStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    title: {
      fontFamily: fonts.heading,
      fontSize: 40,
      lineHeight: 42,
      letterSpacing: -1,
      color: colors.heading,
    },
    subtitle: {
      marginTop: 12,
      marginBottom: 28,
      fontFamily: fonts.body,
      fontSize: 18,
      lineHeight: 26,
      color: colors.textSoft,
    },
    button: { marginTop: 8 },
    link: {
      marginTop: 12,
      padding: 10,
      fontFamily: fonts.semiBold,
      fontSize: 16,
      textAlign: 'center',
      color: colors.accent,
    },
  })
);
