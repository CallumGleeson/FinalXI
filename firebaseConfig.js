
const projectId = 'finalxi-cbe6a';
const apiKey = 'AIzaSyCSaucQmtVWe2o2E5rCpI1iB9ETU7S6dJo';

export const databaseUrl =
  `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

export async function connectUser() {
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

  return data;
}

export async function getMatches(path, token) {
  const response = await fetch(databaseUrl + path, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error.message);
  }

  return (data.documents || []).map(doc => {
    const f = doc.fields;

    return {
      id: doc.name.split('/').pop(),
      name: f.name?.stringValue || '',
      location: f.location?.stringValue || '',
      time: f.time?.stringValue || '',
      max: Number(f.max?.integerValue ?? f.max?.doubleValue ?? 0),
      price: Number(f.price?.integerValue ?? f.price?.doubleValue ?? 0),
      players: (f.players?.arrayValue?.values || []).map(p => p.stringValue),
      waiting: (f.waiting?.arrayValue?.values || []).map(p => p.stringValue),
    };
  }).filter(match => match.name && match.max > 0);
}

export async function saveMatch(user, match) {
  const fields = {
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
  };

  const response = await fetch(
    `${databaseUrl}/users/${user.localId}/matches/${match.id}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user.idToken}`,
      },
      body: JSON.stringify({ fields }),
    }
  );

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error.message);
  }
}
