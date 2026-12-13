import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useFetcher, useLoaderData, useOutletContext } from 'react-router-dom';
import { useDelay } from '../../hooks/useDelay.js';
import {
  customerColumnDefs,
  customerGridOptions,
  rowSelection,
  selectionColumnDef,
} from '../../ui/datagrid/CustomerGridConfig';
import DataGridPanel from '../../ui/datagrid/DataGridPanel.jsx';
import {
  createCustomer,
  deleteCustomer,
  updateCustomer,
} from '../../utils/apiMiniCRM.jsx';
import Contact from '../contact/Contact';
import { getFullName } from '../login/authSlice.js';
import Note from '../note/Note';
import {
  addRow,
  EDITABLE_FIELDS,
  getNewRows,
  getUpdatedRows,
  selectHasConfirmItems,
  setInitialData,
  setRowsMarkedForDelete,
  updateCustomerStateData,
  updateRow,
} from './customerSlice.js';

function Customer() {
  // Pull the setter function from the outlet context
  const {
    setFooterText,
    setOptionalFooterText,
    setOptionalFooterStyle,
    setOptionalSpinner,
  } = useOutletContext();

  const gridRef = useRef(null); // 1. Create a reference

  const relatedFetcher = useFetcher();
  const dispatch = useDispatch();

  const { customers } = useLoaderData();

  // 2. Subscribe to the live, mutable working copy from Redux
  const currentRowData = useSelector((state) => state.customer.currentRowData);
  const initialRowData = useSelector((state) => state.customer.initialRowData);
  const updatedCount = useSelector(getUpdatedRows);
  const newCount = useSelector(getNewRows);
  const fullName = useSelector(getFullName);

  const [rowCount, setRowCount] = useState(0);
  const [selectedCustomerIdsToDelete, setSelectedCustomerIdsToDelete] =
    useState([]);
  const [activeCustomerId, setActiveCustomerId] = useState(null);

  const [gridApi, setGridApi] = useState(null);

  const hasConfirmItems = useSelector(selectHasConfirmItems);

  // Custom hook : set own (not the context one) fake delay for Add Customer, Confirm and Footer Optional Spinner
  const delayMs = 500;
  const { isLoading, startLoader, stopLoader } = useDelay(delayMs);

  const optionalFooterStyle = 'text-emerald-300';

  // ==================================================
  // UseEffect start
  useEffect(() => {
    setFooterText('Manage customer details');
    setOptionalFooterText('');
    setOptionalFooterStyle(undefined);
    setOptionalSpinner(false);
  }, [
    setFooterText,
    setOptionalFooterText,
    setOptionalFooterStyle,
    setOptionalSpinner,
  ]);

  useEffect(() => {
    // console.log('Load customer data to redux');
    const processedData = customers.map((customer) => ({
      id: customer.id,
      customerName: customer.customerName,
      industry: customer.industry,
      website: customer.website,
      phone: customer.phone,
      email: customer.email,
      address: customer.address,
      city: customer.city,
      country: customer.country,
      status: customer.status,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
      createdBy: customer.createdBy.fullName,
      updatedBy: customer.updatedBy.fullName,
      updated: false,
      contactIds: customer.contacts
        .filter((contact) => !contact.deleted)
        .map((contact) => contact.id),
      noteIds: customer.notes
        .filter((note) => !note.deleted)
        .map((note) => note.id),
      deleted: customer.deleted,
    }));

    dispatch(setInitialData(processedData));
  }, [customers, dispatch]);
  // UseEffect end
  // ==================================================

  const relatedRecords =
    relatedFetcher.data?.mode === 'related'
      ? relatedFetcher.data
      : {
          contacts: [],
          notes: [],
        };

  // Wrapped in useCallback to stop re-rendering cycles on grid callbacks
  const updateRowCount = useCallback(() => {
    if (gridRef.current?.api) {
      setRowCount(gridRef.current.api.getDisplayedRowCount());
    }
  }, []);

  // handle a row is beling clicked
  const customerRowClassRules = useMemo(
    () => ({
      'active-customer-row': (params) => params.data?.id === activeCustomerId,
    }),
    [activeCustomerId],
  );

  const onRowClicked = useCallback(
    (event) => {
      const customer = event.data;

      console.log('>>> inside [onRowClicked] : ', customer);

      // Do nothing if this customer is already active.
      if (customer.id === activeCustomerId) return;

      setActiveCustomerId(customer.id);

      const params = new URLSearchParams();
      params.set('mode', 'related');

      customer.contactIds?.forEach((id) =>
        params.append('contactId', String(id)),
      );
      customer.noteIds?.forEach((id) => params.append('noteId', String(id)));
      // console.log(`onRowClick parmas : ${params.toString()}`);

      relatedFetcher.load(`/customer?${params.toString()}`);
    },
    [relatedFetcher, activeCustomerId],
  );

  // handle checkbox selection
  const onSelectionChanged = useCallback(
    (event) => {
      // console.log('>>> inside [onSelectionChanged]...');

      const selectedIds = event.api
        .getSelectedRows()
        .map((customer) => customer.id);
      // console.log(`selectedIds : ${selectedIds}`);

      setSelectedCustomerIdsToDelete(selectedIds);
      dispatch(setRowsMarkedForDelete(selectedIds));
    },
    [dispatch],
  );

  // after cell is being edited
  const onCellEditRequest = useCallback(
    (event) => {
      // console.log('>>> inside [onCellEditRequest]...');

      const { data, colDef, newValue } = event;

      // Check for null, undefined, empty string, or whitespace-only
      const isEmpty =
        newValue == null ||
        (typeof newValue === 'string' && newValue.trim() === '');

      if (isEmpty) {
        if (gridApi) {
          gridApi.refreshCells({ rowNodes: [event.node], force: true });
        }
        return;
      }

      // Logic to remove check-box (mark for delete)
      const wasMarkedForDelete = Boolean(data.deleted);
      if (wasMarkedForDelete) {
        // Tells AG-Grid to uncheck/deselect that specific row (event.node) right away
        event.node?.setSelected(false, false, 'cellEdit');
        // Removes this row's ID from selectedCustomerIdsToDelete array
        setSelectedCustomerIdsToDelete((prev) =>
          prev.filter((id) => String(id) !== String(data.id)),
        );
      }

      dispatch(
        updateRow({
          id: data.id,
          field: colDef.field,
          newValue: newValue,
        }),
      );

      // Just ensure reapply the grid cellClassRules
      if (wasMarkedForDelete && gridApi) {
        gridApi.refreshCells({ rowNodes: [event.node], force: true });
      }
    },
    [dispatch, gridApi],
  );

  // This triggers automatically when AG Grid is fully loaded
  const onGridReady = (params) => {
    setGridApi(params.api); // <--- Save the API to your state here
  };

  // When Add customer button is clicked
  const handleAddNewRow = async () => {
    setOptionalSpinner(true);
    setOptionalFooterStyle(optionalFooterStyle);
    setOptionalFooterText('Adding new row...');

    try {
      // start fake delay
      await startLoader();

      // 1. Add to bottom of Redux
      dispatch(addRow(fullName));

      // 2. Control the grid UI view safely
      setTimeout(() => {
        if (!gridApi) return;

        const lastIndex = gridApi.getDisplayedRowCount() - 1;
        if (lastIndex < 0) return;

        // Focus on new added row for input
        const rowNode = gridApi.getDisplayedRowAtIndex(lastIndex);
        if (rowNode?.data?.id) {
          setActiveCustomerId(rowNode.data.id);
        }

        gridApi.ensureIndexVisible(lastIndex);
        gridApi.setFocusedCell(lastIndex, 'customerName');
        gridApi.startEditingCell({
          rowIndex: lastIndex,
          colKey: 'customerName',
        });
      }, 50);
    } finally {
      setOptionalFooterText('');
      setOptionalSpinner(false);
      stopLoader();
    }
  };

  // Check if there is any incomplete newly added row
  const hasIncompleteNewRow = useMemo(() => {
    return currentRowData.some(
      (row) =>
        row.isNew &&
        EDITABLE_FIELDS.some(
          (field) => !row[field] || String(row[field]).trim() === '',
        ),
    );
  }, [currentRowData]);

  // Handle Confirm action with validation
  const handleConfirm = async () => {
    const newRows = currentRowData.filter((row) => row.isNew);

    for (const row of newRows) {
      const hasEmptyField = EDITABLE_FIELDS.some(
        (field) => !row[field] || String(row[field]).trim() === '',
      );

      if (hasEmptyField) {
        // Set red warning styles
        setOptionalFooterStyle('font-bold text-rose-500');
        setOptionalFooterText(
          'Please fill in all data fields for new customer rows !',
        );

        // active row ID of the incomplete NEW customer
        setActiveCustomerId(row.id);

        if (gridApi) {
          const rowNode = gridApi.getRowNode(String(row.id));

          // rowNode.rowIndex : is the grid's actual visual row index
          // currentRowData.findIndex(...) : is just a safety net if rowNode.rowIndex is not available
          const targetRowIndex =
            rowNode?.rowIndex != null && rowNode.rowIndex >= 0
              ? rowNode.rowIndex
              : currentRowData.findIndex((r) => r.id === row.id);

          if (targetRowIndex !== -1) {
            gridApi.ensureIndexVisible(targetRowIndex);
            setTimeout(() => {
              gridApi.setFocusedCell(targetRowIndex, 'customerName');
              gridApi.startEditingCell({
                rowIndex: targetRowIndex,
                colKey: 'customerName',
              });
            }, 0);
          }
        }
        return; // Abort save
      }
    }

    // Proceed with save API dispatch...
    const updatedRows = currentRowData.filter(
      (row) => row.updated && !row.isNew,
    );
    const deletedRows = currentRowData.filter((row) => row.deleted);

    // Set green success styles
    setOptionalFooterStyle(`font-semibold ${optionalFooterStyle}`);
    setOptionalFooterText('Saving Changes...');
    setOptionalSpinner(true);
    // start fake delay
    await startLoader();

    const idsToRefresh = [];

    try {
      // 1. handle NEW rows (if any)
      for (const row of newRows) {
        const responseData = await createCustomer(row);
        console.log('Saved data (NEW) : ', responseData);
        // After receiving data following actions are needed :
        // 1) update the currentRowData new customer id returned
        // 2) add the same data to initialRowData
        // 3) set isNew to false
        dispatch(
          updateCustomerStateData({
            savedCustomer: responseData,
            rowId: row.id,
            isNew: true,
            isUpdated: false,
            isDeleted: false,
          }),
        );

        if (responseData?.id != null) {
          idsToRefresh.push(responseData.id);
        }
      }

      // 2. handle UPDATED rows
      // console.log('Number of rows with update : ', updateRows);
      for (const row of updatedRows) {
        const responseData = await updateCustomer(row);
        console.log('Saved data (UPDATED): ', responseData);
        // After receiving data following actions are needed :
        // 1) update the currentRowData new customer id
        // 2) update the same data to initialRowData
        dispatch(
          updateCustomerStateData({
            savedCustomer: responseData,
            rowId: row.id,
            isNew: false,
            isUpdated: true,
            isDeleted: false,
          }),
        );

        idsToRefresh.push(row.id);
      }

      // 3. handle DELETED rows
      for (const row of deletedRows) {
        const responseData = await deleteCustomer(row.id);
        console.log('Saved data (DELETED) : ', row.id, responseData);
        // After receiving data following actions are needed :
        // 1) update the currentRowData new customer id
        // 2) update the same data to initialRowData
        dispatch(
          updateCustomerStateData({
            savedCustomer: responseData,
            rowId: row.id,
            isNew: false,
            isUpdated: false,
            isDeleted: true,
          }),
        );

        if (activeCustomerId === row.id) {
          setActiveCustomerId(null);
        }
      }

      if (deletedRows.length > 0) {
        setSelectedCustomerIdsToDelete([]);
      }

      if (gridApi && idsToRefresh.length > 0) {
        // console.log('Trying to refresh ag-grid');
        const rowNodes = idsToRefresh
          .map((id) => gridApi.getRowNode(String(id)))
          .filter(Boolean);

        if (rowNodes.length > 0) {
          gridApi.refreshCells({
            rowNodes,
            force: true, // Forces AG-Grid to re-run cellClassRules / checkCellUpdatedRule
          });
        }
      }

      setOptionalFooterText('Changes saved successfully!');
    } catch (error) {
      console.error('Error while saving customer changes:', error);
      setOptionalFooterStyle('font-bold text-rose-500');
      setOptionalFooterText('Failed to save changes. Please try again.');
    } finally {
      // setOptionalFooterText('');
      setOptionalSpinner(false);
      stopLoader();
    }
  };

  // =============== TEST CODE START ===============
  // const handleTest = async () => {
  //   setOptionalSpinner(true);
  //   setOptionalFooterStyle(optionalFooterStyle);
  //   setOptionalFooterText(
  //     `A test loading message to disappear after ${delayMs / 1000} seconds`,
  //   );

  //   try {
  //     // start fake delay
  //     await startLoader();
  //   } finally {
  //     setOptionalFooterText('');
  //     setOptionalSpinner(false);
  //     stopLoader();
  //   }
  // };
  // =============== TEST CODE END ===============

  return (
    <div className="grid h-full min-h-0 min-w-0 grid-cols-2 grid-rows-[minmax(0,2.3fr)_minmax(0,2fr)] gap-1 overflow-hidden p-1">
      <DataGridPanel
        className="col-span-2"
        title="Customers"
        totalCount={rowCount}
        badgeCounts={{
          add: newCount.length,
          update: updatedCount.length,
          remove: selectedCustomerIdsToDelete.length,
        }}
        addLabel="Add Customer"
        onAdd={handleAddNewRow}
        isAddDisabled={hasIncompleteNewRow || isLoading}
        onConfirm={handleConfirm}
        isConfirmDisabled={!hasConfirmItems || isLoading}
        gridProps={{
          gridRef,
          rowData: currentRowData,
          columnDefs: customerColumnDefs,
          gridOptions: customerGridOptions,
          rowSelection,
          selectionColumnDef,
          rowClassRules: customerRowClassRules,
          onRowClicked,
          onSelectionChanged,
          onModelUpdated: updateRowCount,
          readOnlyEdit: true,
          onCellEditRequest,
          getRowId: (params) => String(params.data.id),
          context: { initialRowData },
          onGridReady,
        }}
      />

      <Contact contacts={relatedRecords.contacts} />
      <Note notes={relatedRecords.notes} />
    </div>
  );
}

export default Customer;
