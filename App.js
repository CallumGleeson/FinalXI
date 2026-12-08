
import React, { useState } from 'react';
import { View, Text, TextInput, Switch, TouchableOpacity, StyleSheet } from 'react-native';

export default function App() {
  const [area, setArea] = useState('');
  const [adult, setAdult] = useState(false);
  const [message, setMessage] = useState('');

  function handleContinue() {
    if (area.trim() === '') {
      setMessage('Please enter your area.');
    } else if (!adult) {
      setMessage('Please confirm you are 18 or older.');
    } else {
      setMessage('Welcome to FinalXI, ' + area + ' player!');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Final<Text style={styles.highlight}>XI</Text>
      </Text>

      <Text style={styles.slogan}>Your game. Your team.</Text>

      <Text style={styles.description}>
        Find, organise and join local football matches.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your area"
        value={area}
        onChangeText={setArea}
      />

      <View style={styles.row}>
        <Text style={styles.label}>I am 18 or older</Text>
        <Switch value={adult} onValueChange={setAdult} />
      </View>

      <TouchableOpacity style={styles.button} onPress={handleContinue}>
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>

      <Text style={styles.message}>{message}</Text>
      <Text style={styles.version}>Version 0.2</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#102A24',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  title: {
    fontSize: 55,
    fontWeight: 'bold',
    color: '#EFF4F0',
  },
  highlight: {
    color: '#D5F36B',
  },
  slogan: {
    fontSize: 22,
    color: '#EFF4F0',
    marginTop: 10,
  },
  description: {
    color: '#EFF4F0',
    textAlign: 'center',
    marginVertical: 20,
  },
  input: {
    backgroundColor: '#EFF4F0',
    width: '100%',
    padding: 15,
    borderRadius: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 15,
  },
  label: {
    color: '#EFF4F0',
  },
  button: {
    backgroundColor: '#137547',
    padding: 15,
    borderRadius: 8,
    width: '100%',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  message: {
    color: '#D5F36B',
    textAlign: 'center',
    marginTop: 15,
  },
  version: {
    color: '#D5F36B',
    marginTop: 20,
  },
});
