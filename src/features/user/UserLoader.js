import { redirect } from 'react-router-dom';
import store, { persistor } from '../../store.js';

export async function UserLoader() {
  const state = store.getState();
  const accessToken = state.auth?.accessToken;

  console.log('UserLoader diagnostic:', {
    bootstrapped: persistor.getState().bootstrapped,
    tokenExists: Boolean(accessToken),
    authState: state.auth,
  });

  if (!accessToken) {
    throw redirect('/');
  }

  return null;
}
