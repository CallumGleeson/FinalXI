import React, { useState } from 'react';
import { View, Text, TextInput, Switch, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { connectUser, getMatches, saveMatch, getProfile, saveProfile } from './firebaseConfig.js';

function Button({ title, onPress, cancel, disabled }) {
  return (
    <TouchableOpacity
      disabled={disabled}
      style={[cancel ? styles.cancelButton : styles.button,
        disabled && { opacity: 0.5 }]}
      onPress={onPress}>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

function Input({ placeholder, value, onChangeText, numeric }) {
  return (
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      keyboardType={numeric ? 'numeric' : 'default'}
    />
  );
}

export default function App() {
  const [area, setArea] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [adult, setAdult] = useState(false);
  const [screen, setScreen] = useState('Welcome');
  const [message, setMessage] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [matches, setMatches] = useState([]);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [time, setTime] = useState('');
  const [max, setMax] = useState('');
  const [price, setPrice] = useState('');

  const selectedMatch = matches.find(m => m.id === selectedId);

  const bookings = matches.filter(m =>
    m.players.includes('You') || m.waiting.includes('You')
  );

  function navigate(tab) {
    setMessage('');
    setScreen(tab);
  }

  async function loadMatches(user) {
    const samples = await getMatches('/matches');

    const saved = await getMatches(
      `/users/${user.localId}/matches`,
      user.idToken
    );

    setMatches([
      ...samples.filter(m => !saved.some(s => s.id === m.id)),
      ...saved,
    ]);
  }

  async function handleContinue() {
    if (!area.trim() || !adult) {
      setMessage('Enter your area and confirm your age.');
      return;
    }

    setBusy(true);

    try {
      const user = await connectUser();
      const profile = await getProfile(user);

      if (profile) {
        setPlayerName(profile.name);
        setArea(profile.area || area);
      } else {
        await saveProfile(user, '', area.trim());
      }

      await loadMatches(user);
      setScreen('Discover');
      setMessage('Connected to Firebase');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function updateMatch(match) {
    setBusy(true);

    try {
      const user = await connectUser();
      await saveMatch(user, match);

      setMatches(previous => [
        ...previous.filter(m => m.id !== match.id),
        match,
      ]);

      setMessage('Saved to Firebase');
      return true;
    } catch (error) {
      setMessage('Save failed: ' + error.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function createMatch() {
    if (!name.trim() || !location.trim() ||
        !time.trim() || !max.trim() || !price.trim()) {
      setMessage('Please complete all fields.');
      return;
    }

    if (!Number.isInteger(Number(max)) ||
        Number(max) < 2 || Number(max) > 30) {
      setMessage('Enter between 2 and 30 players.');
      return;
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      setMessage('Enter a valid price.');
      return;
    }

    const match = {
      id: Date.now().toString(),
      name: name.trim(),
      location: location.trim(),
      time: time.trim(),
      max: Number(max),
      price: Number(price),
      players: [],
      waiting: [],
    };

    if (await updateMatch(match)) {
      setName('');
      setLocation('');
      setTime('');
      setMax('');
      setPrice('');
      setScreen('Discover');
    }
  }

  async function joinMatch() {
    const match = selectedMatch;

    if (!match) return;

    if (match.players.includes('You') ||
        match.waiting.includes('You')) {
      setMessage('You have already registered.');
      return;
    }

    const updated = match.players.length >= match.max
      ? { ...match, waiting: [...match.waiting, 'You'] }
      : { ...match, players: [...match.players, 'You'] };

    await updateMatch(updated);
  }

  async function cancelMatch(match, player) {
    const confirmed = match.players.includes(player);
    const players = match.players.filter(p => p !== player);
    const waiting = match.waiting.filter(p => p !== player);

    if (confirmed && players.length < match.max &&
        waiting.length > 0) {
      players.push(waiting.shift());
    }

    await updateMatch({ ...match, players, waiting });
  }

  async function reload() {
    setBusy(true);

    try {
      const user = await connectUser();
      await loadMatches(user);
      setMessage('Firebase matches reloaded');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function updateProfile() {
    if (!playerName.trim() || !area.trim()) {
      setMessage('Please enter your name and area.');
      return;
    }

    setBusy(true);

    try {
      const user = await connectUser();

      await saveProfile(
        user,
        playerName.trim(),
        area.trim()
      );

      setMessage('Profile saved successfully');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  function viewMatch(match) {
    setSelectedId(match.id);
    navigate('Details');
  }

  function displayName(player) {
    return player === 'You' && playerName
      ? playerName + ' (You)'
      : player;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Final<Text style={styles.highlight}>XI</Text>
      </Text>

      {screen === 'Welcome' ? (
        <View style={styles.content}>
          <Text style={styles.text}>Your game. Your team.</Text>
          <Text style={styles.text}>Find and organise local football matches.</Text>

          <Input placeholder="Enter your area"
            value={area} onChangeText={setArea} />

          <Text style={styles.text}>I am 18 or older</Text>
          <Switch value={adult} onValueChange={setAdult} />

          <Button title={busy ? 'Connecting...' : 'Continue'}
            onPress={handleContinue} disabled={busy} />

          <Text style={styles.highlight}>{message}</Text>
        </View>
      ) : (
        <>
          <Text style={styles.heading}>{screen}</Text>

          <ScrollView style={styles.list}
            keyboardShouldPersistTaps="handled">

            <Text style={styles.highlight}>{message}</Text>

            {screen === 'Discover' && (
              <View>
                <Button title="Reload Firebase Matches"
                  onPress={reload} disabled={busy} />

                {matches.map(match => (
                  <View key={match.id} style={styles.card}>
                    <Text style={styles.matchTitle}>{match.name}</Text>
                    <Text>{match.location}</Text>
                    <Text>{match.time}</Text>
                    <Text>Price: €{match.price}</Text>
                    <Text>Players: {match.players.length}/{match.max}</Text>
                    <Text>Waiting list: {match.waiting.length}</Text>

                    <Text style={styles.status}>
                      {match.players.length >= match.max
                        ? 'Full - Waiting list available'
                        : `${match.max - match.players.length} places available`}
                    </Text>

                    <Button title="View Match"
                      onPress={() => viewMatch(match)} disabled={busy} />
                  </View>
                ))}
              </View>
            )}

            {screen === 'Details' && selectedMatch && (
              <View style={styles.card}>
                <Text style={styles.matchTitle}>{selectedMatch.name}</Text>
                <Text>{selectedMatch.location}</Text>
                <Text>{selectedMatch.time}</Text>
                <Text>Price: €{selectedMatch.price}</Text>
                <Text>Players: {selectedMatch.players.length}/{selectedMatch.max}</Text>

                <Text style={styles.matchTitle}>Confirmed Players</Text>

                {selectedMatch.players.map(player => (
                  <Text key={player} style={styles.player}>
                    {displayName(player)}
                  </Text>
                ))}

                <Text style={styles.matchTitle}>Waiting List</Text>

                {selectedMatch.waiting.length === 0 && (
                  <Text>No players waiting.</Text>
                )}

                {selectedMatch.waiting.map((player, index) => (
                  <Text key={player} style={styles.player}>
                    {index + 1}. {displayName(player)}
                  </Text>
                ))}

                <Button
                  title={
                    selectedMatch.players.includes('You') ? 'Already Joined'
                    : selectedMatch.waiting.includes('You') ? 'On Waiting List'
                    : selectedMatch.players.length >= selectedMatch.max
                    ? 'Join Waiting List' : 'Join Match'
                  }
                  onPress={joinMatch}
                  disabled={busy}
                />

                {selectedMatch.waiting.length > 0 &&
                  selectedMatch.players.some(p => p !== 'You') && (
                  <Button title="Simulate Player Cancellation"
                    cancel disabled={busy}
                    onPress={() => cancelMatch(
                      selectedMatch,
                      selectedMatch.players.find(p => p !== 'You')
                    )} />
                )}

                <Button title="Back to Matches"
                  onPress={() => navigate('Discover')} disabled={busy} />
              </View>
            )}

            {screen === 'Organise' && (
              <View>
                <Input placeholder="Match name"
                  value={name} onChangeText={setName} />

                <Input placeholder="Location"
                  value={location} onChangeText={setLocation} />

                <Input placeholder="Date and time"
                  value={time} onChangeText={setTime} />

                <Input placeholder="Maximum players" numeric
                  value={max} onChangeText={setMax} />

                <Input placeholder="Price per player (€)" numeric
                  value={price} onChangeText={setPrice} />

                <Button title={busy ? 'Saving...' : 'Create Match'}
                  onPress={createMatch} disabled={busy} />
              </View>
            )}

            {screen === 'My Games' && (
              <View>
                {bookings.length === 0 && (
                  <Text style={styles.text}>You have no bookings.</Text>
                )}

                {bookings.map(match => (
                  <View key={match.id} style={styles.card}>
                    <Text style={styles.matchTitle}>{match.name}</Text>
                    <Text>{match.location}</Text>
                    <Text>{match.time}</Text>
                    <Text>Price: €{match.price}</Text>

                    <Text style={styles.status}>
                      {match.players.includes('You')
                        ? 'Booking Confirmed'
                        : `Waiting List - Position ${match.waiting.indexOf('You') + 1}`}
                    </Text>

                    <Button title="Cancel Booking" cancel
                      disabled={busy}
                      onPress={() => cancelMatch(match, 'You')} />
                  </View>
                ))}
              </View>
            )}

            {screen === 'Profile' && (
              <View>
                <View style={styles.card}>
                  <Text style={styles.avatar}>
                    {playerName.charAt(0).toUpperCase() || 'U'}
                  </Text>

                  <Text style={styles.matchTitle}>
                    {playerName || 'FinalXI Player'}
                  </Text>

                  <Text>Confirmed bookings: {
                    matches.filter(m => m.players.includes('You')).length
                  }</Text>

                  <Text>Waiting lists: {
                    matches.filter(m => m.waiting.includes('You')).length
                  }</Text>

                  <Text style={styles.status}>Firebase account connected</Text>
                </View>

                <Text style={styles.text}>Your name</Text>

                <Input placeholder="Enter your name"
                  value={playerName} onChangeText={setPlayerName} />

                <Text style={styles.text}>Your area</Text>

                <Input placeholder="Enter your area"
                  value={area} onChangeText={setArea} />

                <Button title={busy ? 'Saving...' : 'Save Profile'}
                  onPress={updateProfile} disabled={busy} />
              </View>
            )}

          </ScrollView>

          <View style={styles.nav}>
            {['Discover', 'My Games', 'Organise', 'Profile'].map(tab => (
              <TouchableOpacity key={tab} style={styles.tab}
                disabled={busy} onPress={() => navigate(tab)}>
                <Text style={screen === tab ? styles.highlight : styles.text}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      <Text style={styles.version}>Version 0.12</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#102A24', padding: 20, paddingTop: 50 },
  title: { fontSize: 45, fontWeight: 'bold', color: '#EFF4F0', textAlign: 'center' },
  highlight: { color: '#D5F36B', textAlign: 'center' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heading: { fontSize: 28, fontWeight: 'bold', color: '#D5F36B', marginVertical: 15 },
  text: { color: '#EFF4F0', textAlign: 'center' },
  input: { backgroundColor: '#EFF4F0', width: '100%', padding: 15, borderRadius: 8, marginVertical: 8 },
  button: { backgroundColor: '#137547', padding: 15, borderRadius: 8, marginVertical: 10, width: '100%' },
  cancelButton: { backgroundColor: '#B3261E', padding: 15, borderRadius: 8, marginTop: 15 },
  list: { flex: 1 },
  card: { backgroundColor: '#EFF4F0', padding: 15, borderRadius: 10, marginBottom: 15 },
  matchTitle: { fontSize: 20, fontWeight: 'bold', color: '#102A24', marginVertical: 10 },
  status: { color: '#137547', fontWeight: 'bold', marginTop: 10 },
  player: { padding: 10, borderBottomWidth: 1, borderColor: '#CCCCCC' },
  avatar: { backgroundColor: '#137547', color: '#D5F36B', fontSize: 35, fontWeight: 'bold', width: 70, height: 70, textAlign: 'center', textAlignVertical: 'center', lineHeight: 70, borderRadius: 35, alignSelf: 'center' },
  nav: { flexDirection: 'row', backgroundColor: '#137547', borderRadius: 10 },
  tab: { flex: 1, paddingVertical: 16 },
  version: { color: '#D5F36B', textAlign: 'center', marginTop: 15 },
});
