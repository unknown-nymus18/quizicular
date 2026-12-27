import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Avatar from '@/components/leaderboard/Avatar';
import Winner from '@/components/leaderboard/Winner';
import TabScreen from '@/components/ui/TabScreen';
import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';
import AuthApi, { type LeaderBoardEntry } from '@/scripts/AuthApi';

export default function LeaderBoardScreen() {
  const styles = useStyles();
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
      <Text accessibilityRole="header" style={styles.title}>Leaderboard</Text>
      {!first && (
        <Text style={styles.message}>
          {failed
            ? 'Could not load the leaderboard. Pull down to try again.'
            : players
              ? 'No players yet.'
              : 'Loading the leaderboard...'}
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

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    title: {
      marginBottom: 28,
      fontFamily: fonts.heading,
      fontSize: 40,
      lineHeight: 42,
      letterSpacing: -1,
      color: colors.text,
    },
    message: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: colors.plum(0.7) },
    podium: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 10 },
    list: {
      marginTop: 36,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: colors.plum(0.12),
      borderRadius: 12,
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
    rowLine: { borderTopWidth: 1, borderTopColor: colors.plum(0.08) },
    listHeader: { borderBottomWidth: 1, borderBottomColor: colors.plum(0.12) },
    headerText: {
      fontFamily: fonts.medium,
      fontSize: 11,
      letterSpacing: 1,
      textTransform: 'uppercase',
      color: colors.plum(0.7),
    },
    rank: { width: 48 },
    rankText: { fontSize: 14, fontFamily: fonts.semiBold, color: colors.body },
    info: { flex: 1 },
    name: { fontSize: 15, fontFamily: fonts.semiBold, color: colors.body },
    handle: { marginTop: 2, fontFamily: fonts.body, fontSize: 13, color: colors.plum(0.7) },
    score: { width: 80, alignItems: 'flex-end', gap: 4 },
    points: { fontSize: 13, fontFamily: fonts.semiBold, color: colors.body },
    meter: {
      width: '100%',
      height: 4,
      borderRadius: 999,
      overflow: 'hidden',
      backgroundColor: colors.plum(0.12),
    },
    meterFill: { height: '100%', borderRadius: 999, backgroundColor: colors.plum(0.45) },
  })
);
