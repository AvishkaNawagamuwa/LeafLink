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

export type SessionCheckResult =
  | {status: 'valid'; user: User}
  | {status: 'expired'}
  | {status: 'offline'};

export async function login(
  username: string,
  password: string,
): Promise<{token: string; user: User}> {
  let response: Response;
  try {
    response = await fetch(`${DUMMY_JSON_BASE}/auth/login`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        username: username.trim(),
        password,
        expiresInMins: 60,
      }),
    });
  } catch {
    throw new Error(
      'Unable to reach the authentication server. Please check your internet connection.',
    );
  }

  if (response.status === 400 || response.status === 401) {
    throw new Error('Invalid username or password. Please try again.');
  }

  if (!response.ok) {
    throw new Error(
      'Authentication service is temporarily unavailable. Please try again.',
    );
  }

  const data = await response.json();
  const token: string | undefined = data.accessToken || data.token;
  if (!token || typeof token !== 'string') {
    throw new Error('Authentication response did not include an access token.');
  }

  return {
    token,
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
): Promise<SessionCheckResult> {
  try {
    const response = await fetch(`${DUMMY_JSON_BASE}/auth/me`, {
      method: 'GET',
      headers: {Authorization: `Bearer ${token}`},
    });
    if (response.status === 401 || response.status === 403) {
      return {status: 'expired'};
    }
    if (!response.ok) {
      return {status: 'offline'};
    }
    const data = await response.json();
    return {
      status: 'valid',
      user: {
        id: data.id,
        username: data.username,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        image: data.image,
      },
    };
  } catch {
    return {status: 'offline'};
  }
}

export async function register(values: {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}): Promise<{id: number; username: string}> {
  let response: Response;
  try {
    response = await fetch(`${DUMMY_JSON_BASE}/users/add`, {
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
  } catch {
    throw new Error(
      'Unable to reach the registration server. Please check your internet connection.',
    );
  }

  if (!response.ok) {
    throw new Error('Registration could not be completed right now.');
  }

  return response.json();
}
