import {User} from '../types';

const DUMMY_JSON_BASE = 'https://dummyjson.com';

export function coverUrl(
  id?: number,
  size: 'M' | 'L' = 'L',
): string | undefined {
  return id
    ? `https://covers.openlibrary.org/b/id/${id}-${size}.jpg`
    : undefined;
}

export async function login(
  username: string,
  password: string,
): Promise<{token: string; user: User}> {
  const response = await fetch(`${DUMMY_JSON_BASE}/auth/login`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      username: username.trim(),
      password,
      expiresInMins: 60,
    }),
  });

  if (!response.ok) {
    throw new Error('Invalid username or password. Please try again.');
  }

  const data = await response.json();
  return {
    token: data.accessToken || data.token,
    user: {
      id: data.id,
      username: data.username,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      image: data.image,
    },
  };
}

export async function fetchAuthenticatedUser(
  token: string,
): Promise<User | null> {
  try {
    const response = await fetch(`${DUMMY_JSON_BASE}/auth/me`, {
      method: 'GET',
      headers: {Authorization: `Bearer ${token}`},
    });
    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    return {
      id: data.id,
      username: data.username,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      image: data.image,
    };
  } catch {
    return null;
  }
}

export async function register(values: {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}): Promise<{id: number; username: string}> {
  const response = await fetch(`${DUMMY_JSON_BASE}/users/add`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      username: values.username.trim(),
      email: values.email.trim(),
      password: values.password,
    }),
  });

  if (!response.ok) {
    throw new Error('Registration could not be completed right now.');
  }

  return response.json();
}
