
import React, { useState } from 'react';
import { View, Text, TextInput, Switch, TouchableOpacity, StyleSheet } from 'react-native';

export default function App() {
  const [area, setArea] = useState('');
  const [adult, setAdult] = useState(false);
  const [message, setMessage] = useState('');
  const [screen, setScreen] = useState('Welcome');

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
          <View style={styles.content}>
            <Text style={styles.heading}>{screen}</Text>

            {screen === 'Discover' && (
              <Text style={styles.text}>Find matches near {area}.</Text>
            )}

            {screen === 'My Games' && (
              <Text style={styles.text}>Your bookings will appear here.</Text>
            )}

            {screen === 'Organise' && (
              <Text style={styles.text}>Create and organise matches.</Text>
            )}

            {screen === 'Profile' && (
              <Text style={styles.text}>Your area: {area}</Text>
            )}
          </View>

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

      <Text style={styles.version}>Version 0.3</Text>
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
    marginBottom: 15,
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
