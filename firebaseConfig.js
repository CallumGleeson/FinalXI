import AsyncStorage from '@react-native-async-storage/async-storage';

const projectId = 'finalxi-cbe6a';
const apiKey = 'AIzaSyCSaucQmtVWe2o2E5rCpI1iB9ETU7S6dJo';

const databaseUrl =
  `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

export async function connectUser() {
  const savedToken = await AsyncStorage.getItem('finalxiRefreshToken');

  if (savedToken) {
    const response = await fetch(
      `https://securetoken.googleapis.com/v1/token?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=refresh_token&refresh_token=' +
          encodeURIComponent(savedToken),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error.message);
    }

    await AsyncStorage.setItem(
      'finalxiRefreshToken', data.refresh_token
    );

    return {
      localId: data.user_id,
      idToken: data.id_token,
    };
  }

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ returnSecureToken: true }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error.message);
  }

  await AsyncStorage.setItem(
    'finalxiRefreshToken', data.refreshToken
  );

  return data;
}

async function request(path, token, method = 'GET', body) {
  const response = await fetch(databaseUrl + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (response.status === 404 && method === 'GET') {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'Firebase request failed');
  }

  return data;
}

export async function getMatches(path, token) {
  const data = await request(path, token);

  return (data?.documents || []).map(doc => {
    const f = doc.fields || {};

    return {
      id: doc.name.split('/').pop(),
      name: f.name?.stringValue || '',
      location: f.location?.stringValue || '',
      time: f.time?.stringValue || '',
      max: Number(f.max?.integerValue ?? f.max?.doubleValue ?? 0),
      price: Number(f.price?.integerValue ?? f.price?.doubleValue ?? 0),
      players: (f.players?.arrayValue?.values || [])
        .map(p => p.stringValue),
      waiting: (f.waiting?.arrayValue?.values || [])
        .map(p => p.stringValue),
    };
  }).filter(match => match.name && match.max > 0);
}

export async function saveMatch(user, match) {
  return request(
    `/users/${user.localId}/matches/${match.id}`,
    user.idToken,
    'PATCH',
    {
      fields: {
        name: { stringValue: match.name },
        location: { stringValue: match.location },
        time: { stringValue: match.time },
        max: { integerValue: String(match.max) },
        price: { doubleValue: match.price },
        players: {
          arrayValue: {
            values: match.players.map(p => ({ stringValue: p })),
          },
        },
        waiting: {
          arrayValue: {
            values: match.waiting.map(p => ({ stringValue: p })),
          },
        },
      },
    }
  );
}

export async function getProfile(user) {
  const data = await request(
    `/users/${user.localId}`,
    user.idToken
  );

  if (!data) return null;

  return {
    name: data.fields?.name?.stringValue || '',
    area: data.fields?.area?.stringValue || '',
  };
}

export async function saveProfile(user, name, area) {
  return request(
    `/users/${user.localId}`,
    user.idToken,
    'PATCH',
    {
      fields: {
        name: { stringValue: name },
        area: { stringValue: area },
      },
    }
  );
}
