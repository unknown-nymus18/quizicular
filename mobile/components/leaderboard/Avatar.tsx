import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';

interface Props {
  player: { first_name: string; last_name: string };
  size: number;
}

function Avatar({ player, size }: Props) {
  const initials = `${player.first_name?.[0] ?? ''}${player.last_name?.[0] ?? ''}`.toUpperCase();
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={styles.initials}>{initials || '?'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(62, 50, 88, 0.18)',
    backgroundColor: 'rgba(62, 50, 88, 0.06)',
  },
  initials: { fontSize: 14, fontWeight: '700', color: colors.plum },
});

export default Avatar;
