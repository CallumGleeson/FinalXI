
import React, { useState } from 'react';
import { View, Text, TextInput, Switch, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';

export default function App() {
  const [area, setArea] = useState('');
  const [adult, setAdult] = useState(false);
  const [message, setMessage] = useState('');
  const [screen, setScreen] = useState('Welcome');

  const [matches, setMatches] = useState([
    { id: 1, name: '6-a-side Football', location: 'Blanchardstown', time: 'Monday 19:00', players: 8, max: 12, price: 5 },
    { id: 2, name: '5-a-side Football', location: 'Dublin', time: 'Wednesday 18:00', players: 6, max: 10, price: 6 },
    { id: 3, name: '7-a-side Football', location: 'Castleknock', time: 'Friday 20:00', players: 14, max: 14, price: 7 },
  ]);

  function handleContinue() {
    if (area.trim() === '') {
      setMessage('Please enter your area.');
    } else if (!adult) {
      setMessage('Please confirm your age.');
    } else {
      setScreen('Discover');
    }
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

          <TextInput
            style={styles.input}
            placeholder="Enter your area"
            value={area}
            onChangeText={setArea}
          />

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

          <ScrollView style={styles.list}>
            {screen === 'Discover' && matches.map(match => (
              <View key={match.id} style={styles.card}>
                <Text style={styles.matchTitle}>{match.name}</Text>
                <Text>{match.location}</Text>
                <Text>{match.time}</Text>
                <Text>Price: €{match.price}</Text>
                <Text>Players: {match.players}/{match.max}</Text>

                <Text style={styles.status}>
                  {match.players === match.max
                    ? 'Match Full'
                    : `${match.max - match.players} places available`}
                </Text>
              </View>
            ))}

            {screen === 'My Games' && (
              <Text style={styles.text}>Your bookings will appear here.</Text>
            )}

            {screen === 'Organise' && (
              <Text style={styles.text}>Create and organise matches.</Text>
            )}

            {screen === 'Profile' && (
              <Text style={styles.text}>Your area: {area}</Text>
            )}
          </ScrollView>

          <View style={styles.nav}>
            {['Discover', 'My Games', 'Organise', 'Profile'].map(tab => (
              <TouchableOpacity
                key={tab}
                style={styles.tab}
                onPress={() => setScreen(tab)}
              >
                <Text style={screen === tab ? styles.highlight : styles.text}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      <Text style={styles.version}>Version 0.4</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#102A24',
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 45,
    fontWeight: 'bold',
    color: '#EFF4F0',
    textAlign: 'center',
  },
  highlight: {
    color: '#D5F36B',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#D5F36B',
    marginVertical: 15,
  },
  text: {
    color: '#EFF4F0',
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#EFF4F0',
    width: '100%',
    padding: 15,
    borderRadius: 8,
    marginVertical: 20,
  },
  button: {
    backgroundColor: '#137547',
    padding: 15,
    width: '100%',
    borderRadius: 8,
    marginVertical: 15,
  },
  list: {
    flex: 1,
  },
  card: {
    backgroundColor: '#EFF4F0',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  matchTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#102A24',
    marginBottom: 8,
  },
  status: {
    color: '#137547',
    fontWeight: 'bold',
    marginTop: 10,
  },
  nav: {
    flexDirection: 'row',
    backgroundColor: '#137547',
    borderRadius: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
  },
  version: {
    color: '#D5F36B',
    textAlign: 'center',
    marginTop: 15,
  },
});
