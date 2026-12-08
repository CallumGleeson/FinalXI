
import React, { useState } from 'react';
import { View, Text, TextInput, Switch, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';

export default function App() {
  const [area, setArea] = useState('');
  const [adult, setAdult] = useState(false);
  const [screen, setScreen] = useState('Welcome');
  const [message, setMessage] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [time, setTime] = useState('');
  const [max, setMax] = useState('');
  const [price, setPrice] = useState('');

  const [matches, setMatches] = useState([
    { id: 1, name: '6-a-side Football', location: 'Blanchardstown', time: 'Monday 19:00', max: 12, price: 5,
      players: ['Jamie', 'Jack', 'Adam', 'Ryan', 'Luke', 'James', 'Ben', 'Sean'], waiting: [] },
    { id: 2, name: '5-a-side Football', location: 'Dublin', time: 'Wednesday 18:00', max: 10, price: 6,
      players: ['Alex', 'Tom', 'Daniel', 'Liam', 'Josh', 'Harry'], waiting: [] },
    { id: 3, name: '7-a-side Football', location: 'Castleknock', time: 'Friday 20:00', max: 14, price: 7,
      players: ['Sam', 'Joe', 'Max', 'Paul', 'Mark', 'Kyle', 'Evan', 'John', 'Aaron', 'David', 'Rob', 'Dean', 'Chris', 'Matt'], waiting: [] },
  ]);

  const selectedMatch = matches.find(match => match.id === selectedId);

  const bookings = matches.filter(match =>
    match.players.includes('You') || match.waiting.includes('You')
  );

  function navigate(tab) {
    setMessage('');
    setScreen(tab);
  }

  function handleContinue() {
    if (!area.trim()) {
      setMessage('Please enter your area.');
    } else if (!adult) {
      setMessage('Please confirm your age.');
    } else {
      navigate('Discover');
    }
  }

  function createMatch() {
    if (!name.trim() || !location.trim() || !time.trim() || !max.trim() || !price.trim()) {
      setMessage('Please complete all fields.');
      return;
    }

    if (!Number.isInteger(Number(max)) || Number(max) < 2 || Number(max) > 30) {
      setMessage('Enter between 2 and 30 players.');
      return;
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      setMessage('Enter a valid price.');
      return;
    }

    const newMatch = {
      id: Date.now(),
      name: name.trim(),
      location: location.trim(),
      time: time.trim(),
      max: Number(max),
      price: Number(price),
      players: [],
      waiting: [],
    };

    setMatches(previous => [...previous, newMatch]);
    setName('');
    setLocation('');
    setTime('');
    setMax('');
    setPrice('');
    navigate('Discover');
  }

  function joinMatch() {
    if (selectedMatch.players.includes('You') || selectedMatch.waiting.includes('You')) {
      setMessage('You have already registered.');
      return;
    }

    setMatches(previous => previous.map(match => {
      if (match.id !== selectedId) return match;

      if (match.players.includes('You') || match.waiting.includes('You')) {
        return match;
      }

      if (match.players.length >= match.max) {
        return { ...match, waiting: [...match.waiting, 'You'] };
      }

      return { ...match, players: [...match.players, 'You'] };
    }));

    setMessage('Registration updated.');
  }

  function cancelMatch(id, player) {
    setMatches(previous => previous.map(match => {
      if (match.id !== id) return match;

      const players = match.players.filter(p => p !== player);
      const waiting = match.waiting.filter(p => p !== player);

      if (players.length < match.max && waiting.length > 0) {
        players.push(waiting.shift());
      }

      return { ...match, players, waiting };
    }));

    setMessage('Player removed. Match updated.');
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

          <TextInput style={styles.input} placeholder="Enter your area"
            value={area} onChangeText={setArea} />

          <Text style={styles.text}>I am 18 or older</Text>
          <Switch value={adult} onValueChange={setAdult} />

          <TouchableOpacity style={styles.button} onPress={handleContinue}>
            <Text style={styles.text}>Continue</Text>
          </TouchableOpacity>

          <Text style={styles.highlight}>{message}</Text>
        </View>
      ) : (
        <>
          <Text style={styles.heading}>{screen}</Text>

          <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">

            {screen === 'Discover' && matches.map(match => (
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

                <TouchableOpacity style={styles.button} onPress={() => {
                  setSelectedId(match.id);
                  navigate('Details');
                }}>
                  <Text style={styles.text}>View Match</Text>
                </TouchableOpacity>
              </View>
            ))}

            {screen === 'Details' && selectedMatch && (
              <View style={styles.card}>
                <Text style={styles.matchTitle}>{selectedMatch.name}</Text>
                <Text>Location: {selectedMatch.location}</Text>
                <Text>Time: {selectedMatch.time}</Text>
                <Text>Price: €{selectedMatch.price}</Text>
                <Text>Players: {selectedMatch.players.length}/{selectedMatch.max}</Text>

                <Text style={styles.matchTitle}>Confirmed Players</Text>

                {selectedMatch.players.map(player => (
                  <Text key={player} style={styles.player}>{player}</Text>
                ))}

                <Text style={styles.matchTitle}>Waiting List</Text>

                {selectedMatch.waiting.length === 0 && (
                  <Text>No players waiting.</Text>
                )}

                {selectedMatch.waiting.map((player, index) => (
                  <Text key={player} style={styles.player}>
                    {index + 1}. {player}
                  </Text>
                ))}

                <TouchableOpacity style={styles.button} onPress={joinMatch}>
                  <Text style={styles.text}>
                    {selectedMatch.players.includes('You') ? 'Already Joined'
                      : selectedMatch.waiting.includes('You') ? 'On Waiting List'
                      : selectedMatch.players.length >= selectedMatch.max
                      ? 'Join Waiting List' : 'Join Match'}
                  </Text>
                </TouchableOpacity>

                {selectedMatch.players.includes('You') && (
                  <Text style={styles.status}>Booking Confirmed</Text>
                )}

                {selectedMatch.waiting.includes('You') && (
                  <Text style={styles.status}>You are on the waiting list.</Text>
                )}

                {selectedMatch.waiting.length > 0 &&
                  selectedMatch.players.some(player => player !== 'You') && (
                  <TouchableOpacity style={styles.cancelButton}
                    onPress={() => cancelMatch(
                      selectedId,
                      selectedMatch.players.find(player => player !== 'You')
                    )}>
                    <Text style={styles.text}>Simulate Player Cancellation</Text>
                  </TouchableOpacity>
                )}

                <Text style={styles.status}>{message}</Text>

                <TouchableOpacity style={styles.button} onPress={() => navigate('Discover')}>
                  <Text style={styles.text}>Back to Matches</Text>
                </TouchableOpacity>
              </View>
            )}

            {screen === 'Organise' && (
              <View>
                <TextInput style={styles.input} placeholder="Match name"
                  value={name} onChangeText={setName} />

                <TextInput style={styles.input} placeholder="Location"
                  value={location} onChangeText={setLocation} />

                <TextInput style={styles.input} placeholder="Date and time"
                  value={time} onChangeText={setTime} />

                <TextInput style={styles.input} placeholder="Maximum players"
                  keyboardType="numeric" value={max} onChangeText={setMax} />

                <TextInput style={styles.input} placeholder="Price per player (€)"
                  keyboardType="numeric" value={price} onChangeText={setPrice} />

                <TouchableOpacity style={styles.button} onPress={createMatch}>
                  <Text style={styles.text}>Create Match</Text>
                </TouchableOpacity>

                <Text style={styles.highlight}>{message}</Text>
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

                    <TouchableOpacity style={styles.cancelButton}
                      onPress={() => cancelMatch(match.id, 'You')}>
                      <Text style={styles.text}>Cancel Booking</Text>
                    </TouchableOpacity>
                  </View>
                ))}

                <Text style={styles.highlight}>{message}</Text>
              </View>
            )}

            {screen === 'Profile' && (
              <Text style={styles.text}>Your area: {area}</Text>
            )}

          </ScrollView>

          <View style={styles.nav}>
            {['Discover', 'My Games', 'Organise', 'Profile'].map(tab => (
              <TouchableOpacity key={tab} style={styles.tab}
                onPress={() => navigate(tab)}>
                <Text style={screen === tab ? styles.highlight : styles.text}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      <Text style={styles.version}>Version 0.9</Text>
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
  nav: { flexDirection: 'row', backgroundColor: '#137547', borderRadius: 10 },
  tab: { flex: 1, paddingVertical: 16 },
  version: { color: '#D5F36B', textAlign: 'center', marginTop: 15 },
});
