import { createSelector, createSlice } from '@reduxjs/toolkit';

const initialState = {
  initialRowData: [],
  currentRowData: [],
};

export const EDITABLE_NOTE_FIELDS = ['noteText'];

const noteSlice = createSlice({
  name: 'note',
  initialState,
  reducers: {
    setNoteInitialData(state, action) {
      const customers = Array.isArray(action.payload) ? action.payload : [];

      const processedData = customers.flatMap((customer) => {
        if (!customer || customer.deleted) return [];

        const notes = Array.isArray(customer.notes) ? customer.notes : [];

        return notes
          .filter((note) => note && !note.deleted && note.id != null)
          .map((note) => ({
            ...note,
            customerId: note.customerId ?? note.customer?.id ?? customer.id,
            isNew: false,
            updated: false,
            deleted: false,
          }));
      });
      // console.log('Processed Notes : ', processedData);

      state.initialRowData = processedData;
      state.currentRowData = structuredClone
        ? structuredClone(processedData)
        : JSON.parse(JSON.stringify(processedData));
    },
  },
});

export const { setNoteInitialData } = noteSlice.actions;

export default noteSlice.reducer;

const selectCurrentRowData = (state) => state?.note?.currentRowData;

export const selectNotesByCustomerId = (customerId) =>
  createSelector([selectCurrentRowData], (currentRowData) => {
    if (!currentRowData || customerId == null) return [];
    return currentRowData.filter(
      (note) =>
        note && String(note.customerId) === String(customerId) && !note.deleted,
    );
  });

export const getContactNewRows = createSelector(
  [selectCurrentRowData],
  (currentRowData) => {
    if (!currentRowData) return []; // Return a stable empty array reference or 0 if you strictly need a count
    return currentRowData.filter((row) => row.isNew === true);
  },
);
