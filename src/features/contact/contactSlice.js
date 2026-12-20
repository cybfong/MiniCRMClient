import { createSelector, createSlice } from '@reduxjs/toolkit';

const initialState = {
  initialRowData: [],
  currentRowData: [],
};

export const EDITABLE_CONTACT_FIELDS = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'jobTitle',
];

const contactSlice = createSlice({
  name: 'contact',
  initialState,
  reducers: {
    setContactInitialData(state, action) {
      const customers = Array.isArray(action.payload) ? action.payload : [];

      const processedData = customers.flatMap((customer) => {
        if (!customer || customer.deleted) return [];

        const contacts = Array.isArray(customer.contacts)
          ? customer.contacts
          : [];

        return contacts
          .filter(
            (contact) => contact && !contact.deleted && contact.id != null,
          )
          .map((contact) => ({
            ...contact,
            customerId:
              contact.customerId ?? contact.customer?.id ?? customer.id,
            isNew: false,
            updated: false,
            deleted: false,
          }));
      });
      // console.log('Processed Contacts : ', processedData);

      state.initialRowData = processedData;
      state.currentRowData = structuredClone
        ? structuredClone(processedData)
        : JSON.parse(JSON.stringify(processedData));
    },
  },
});

export const { setContactInitialData } = contactSlice.actions;

export default contactSlice.reducer;

const selectCurrentRowData = (state) => state?.contact?.currentRowData;

export const selectContactsByCustomerId = (customerId) =>
  createSelector([selectCurrentRowData], (currentRowData) => {
    if (!currentRowData || customerId == null) return [];
    return currentRowData.filter(
      (contact) =>
        contact &&
        String(contact.customerId) === String(customerId) &&
        !contact.deleted,
    );
  });

export const getContactNewRows = createSelector(
  [selectCurrentRowData],
  (currentRowData) => {
    if (!currentRowData) return []; // Return a stable empty array reference or 0 if you strictly need a count
    return currentRowData.filter((row) => row.isNew === true);
  },
);
