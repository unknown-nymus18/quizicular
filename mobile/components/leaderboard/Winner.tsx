import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';
import type { LeaderBoardEntry } from '@/scripts/AuthApi';

import Avatar from './Avatar';

const ORDINALS = { 1: '1st', 2: '2nd', 3: '3rd' };
const PODIUM_HEIGHTS = { 1: 150, 2: 115, 3: 90 };

interface Props {
  position: 1 | 2 | 3;
  player: LeaderBoardEntry;
}

function Winner({ position, player }: Props) {
  const ordinal = ORDINALS[position];
  return (
    <View style={styles.winner}>
      <View>
        <Avatar player={player} size={52} />
        <Text style={styles.rank}>{ordinal}</Text>
      </View>
      <Text style={styles.name} numberOfLines={2}>
        {player.first_name} {player.last_name}
      </Text>
      <Text style={styles.score}>{player.total_score} pts</Text>
      <View style={styles.top} />
      <View style={[styles.podium, { height: PODIUM_HEIGHTS[position] }]}>
        <Text style={styles.podiumLabel}>{ordinal}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  winner: { flex: 1, maxWidth: 150, alignItems: 'center' },
  rank: {
    position: 'absolute',
    right: -10,
    bottom: -6,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: 'rgba(62, 50, 88, 0.2)',
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: '#efe9f4',
    fontSize: 10,
    fontWeight: '600',
    color: colors.plum,
  },
  name: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    color: colors.plum,
  },
  score: { marginTop: 2, marginBottom: 10, fontSize: 12, fontWeight: '600', color: colors.plumMuted },
  // The top face of the web app's 3D cube, seen from slightly above.
  top: {
    alignSelf: 'stretch',
    height: 0,
    marginHorizontal: 0,
    borderBottomWidth: 16,
    borderLeftWidth: 14,
    borderRightWidth: 14,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: 'rgba(119, 139, 235, 0.3)',
  },
  podium: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#778beb',
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    boxShadow: '0 16px 26px rgba(96, 82, 140, 0.15)',
  },
  podiumLabel: { fontSize: 32, fontWeight: '800', color: 'rgba(94, 76, 138, 0.3)' },
});

export default Winner;
