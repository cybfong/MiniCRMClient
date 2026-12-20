import { redirect } from 'react-router-dom';
import store, { persistor } from '../../store.js';
import { fetchCustomers } from '../../utils/apiMiniCRM';
import { setContactInitialData } from '../contact/contactSlice.js';
import { setNoteInitialData } from '../note/noteSlice.js';

const getActiveRecords = (records = []) =>
  records.filter((record) => !record.deleted && record.id != null);

export async function CustomerLoader({ request }) {
  const state = store.getState();
  const accessToken = state.auth?.accessToken;

  console.log('CustomerLoader diagnostic:', {
    bootstrapped: persistor.getState().bootstrapped,
    tokenExists: Boolean(accessToken),
    authState: state.auth,
  });

  if (!accessToken) {
    throw redirect('/');
  }

  const url = new URL(request.url);

  // Mode 2: load related records for a clicked customer.
  if (url.searchParams.get('mode') === 'related') {
    const customerId = url.searchParams.get('customerId');

    // Get All data from Redux for Contacts
    const storeContacts = store.getState().contact?.currentRowData ?? [];

    const contacts =
      customerId != null && customerId !== ''
        ? getActiveRecords(storeContacts).filter(
            (contact) => String(contact.customerId) === String(customerId),
          )
        : [];

    // Get All data from Redux for Notes
    const storeNotes = store.getState().note?.currentRowData ?? [];

    const notes =
      customerId != null && customerId !== ''
        ? getActiveRecords(storeNotes).filter(
            (note) => String(note.customerId) === String(customerId),
          )
        : [];

    // Mode 2 return
    return {
      mode: 'related',
      contacts,
      notes,
    };
  }

  // Mode 1: initial Customer page load.
  const customers = await fetchCustomers();
  // Setup Contact store
  store.dispatch(setContactInitialData(customers));
  // Setup Note store
  store.dispatch(setNoteInitialData(customers));

  const initialCustomer =
    customers.find((customer) => !customer.deleted) ?? customers[0] ?? null;

  // Mode 1 return
  return {
    mode: 'initial',
    customers,
    activeCustomerId: initialCustomer?.id ?? null,

    // Your current customer API already embeds these records.
    contacts: getActiveRecords(initialCustomer?.contacts ?? []),
    notes: getActiveRecords(initialCustomer?.notes ?? []),
  };
}
