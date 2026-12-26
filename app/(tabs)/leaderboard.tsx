import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Avatar from '@/components/leaderboard/Avatar';
import Winner from '@/components/leaderboard/Winner';
import TabScreen from '@/components/ui/TabScreen';
import { colors } from '@/constants/theme';
import AuthApi, { type LeaderBoardEntry } from '@/scripts/AuthApi';

export default function LeaderBoardScreen() {
  // Null until it has loaded once.
  const [players, setPlayers] = useState<LeaderBoardEntry[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const { leaderboard } = await AuthApi.getLeaderBoard();
      setPlayers([...leaderboard].sort((a, b) => b.total_score - a.total_score));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const [first, second, third, ...others] = players ?? [];

  return (
    <TabScreen onRefresh={load}>
      <Text style={styles.title}>Leader Board</Text>
      {!first && (
        <Text style={styles.message}>
          {failed
            ? 'Could not load the leader board. Pull down to try again.'
            : players
              ? 'No players yet.'
              : 'Loading the leader board...'}
        </Text>
      )}
      <View style={styles.podium}>
        {second && <Winner position={2} player={second} />}
        {first && <Winner position={1} player={first} />}
        {third && <Winner position={3} player={third} />}
      </View>
      {others.length > 0 && (
        <View style={styles.list}>
          <View style={[styles.row, styles.listHeader]}>
            <Text style={[styles.headerText, styles.rank]}>Place</Text>
            <Text style={[styles.headerText, styles.info]}>User</Text>
            <Text style={styles.headerText}>Points</Text>
          </View>
          {others.map((player, index) => {
            const ratio = first.total_score ? player.total_score / first.total_score : 0;
            return (
              <View key={player.username} style={[styles.row, index > 0 && styles.rowLine]}>
                <Text style={[styles.rankText, styles.rank]}>{index + 4}</Text>
                <Avatar player={player} size={34} />
                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={1}>
                    {player.first_name} {player.last_name}
                  </Text>
                  <Text style={styles.handle} numberOfLines={1}>
                    @{player.username}
                  </Text>
                </View>
                <View style={styles.score}>
                  <Text style={styles.points}>{player.total_score} pts</Text>
                  <View style={styles.meter}>
                    <View
                      style={[
                        styles.meterFill,
                        { width: `${Math.min(Math.max(ratio, 0.12), 1) * 100}%` },
                      ]}
                    />
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: 28,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    color: colors.plum,
  },
  message: { textAlign: 'center', fontSize: 15, color: colors.plumMuted },
  podium: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 10 },
  list: {
    marginTop: 36,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.plumLine,
    borderRadius: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  rowLine: { borderTopWidth: 1, borderTopColor: 'rgba(62, 50, 88, 0.08)' },
  listHeader: { borderBottomWidth: 1, borderBottomColor: colors.plumLine },
  headerText: {
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.plumMuted,
  },
  rank: { width: 48 },
  rankText: { fontSize: 14, fontWeight: '600', color: colors.plum },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: colors.plum },
  handle: { marginTop: 2, fontSize: 11, color: colors.plumMuted },
  score: { width: 80, alignItems: 'flex-end', gap: 4 },
  points: { fontSize: 13, fontWeight: '600', color: colors.plum },
  meter: {
    width: '100%',
    height: 4,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: colors.plumLine,
  },
  meterFill: { height: '100%', borderRadius: 999, backgroundColor: 'rgba(62, 50, 88, 0.45)' },
});
