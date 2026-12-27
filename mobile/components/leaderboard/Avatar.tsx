import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';

interface Props {
  player: { first_name: string; last_name: string };
  size: number;
}

function Avatar({ player, size }: Props) {
  const styles = useStyles();
  const initials = `${player.first_name?.[0] ?? ''}${player.last_name?.[0] ?? ''}`.toUpperCase();
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={styles.initials}>{initials || '?'}</Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    avatar: {
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.plum(0.18),
      backgroundColor: colors.plum(0.06),
    },
    initials: { fontSize: 14, fontFamily: fonts.bold, color: colors.body },
  })
);

export default Avatar;
