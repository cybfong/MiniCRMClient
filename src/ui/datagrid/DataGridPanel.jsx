import { AgGridReact } from 'ag-grid-react';
import ChangeBadge from '../badge/ChangeBadge';
import Button from '../Button';

const menuItems = [
  {
    text: 'Add',
    type: 'add',
  },
  {
    text: 'Update',
    type: 'update',
  },
  {
    text: 'Delete',
    type: 'delete',
  },
];

function DataGridPanel({
  title,
  totalCount = 0,
  badgeCounts = {},
  addLabel = 'Add',
  onAdd,
  isAddDisabled = false,
  onConfirm,
  isConfirmDisabled = false,
  gridProps = {},
  className = '',
}) {
  const { add = 0, update = 0, remove = 0 } = badgeCounts;

  const {
    gridRef,
    rowData,
    columnDefs,
    gridOptions,
    rowSelection,
    selectionColumnDef,
    rowClassRules,
    onRowClicked,
    onSelectionChanged,
    onModelUpdated,
    readOnlyEdit,
    onCellEditRequest,
    getRowId,
    context,
    onGridReady,
  } = gridProps;

  const badgeCountMap = {
    add,
    update,
    delete: remove,
  };

  return (
    <div
      className={`flex min-h-0 min-w-0 flex-col overflow-hidden border border-slate-200 p-2 ${className}`.trim()}
    >
      <div className="m-1 flex shrink-0 items-center rounded bg-indigo-300 p-1.5">
        <div className="flex px-3 py-1 text-xl font-semibold text-stone-700">
          <span>
            {title} [Total : {totalCount}]
          </span>
        </div>
        <nav className="ml-2 flex items-center justify-center gap-2">
          {menuItems.map((item) => (
            <ChangeBadge
              key={item.type} // Added unique key here!
              label={item.text}
              count={badgeCountMap[item.type] ?? 0}
              type={item.type}
            />
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 px-3 py-1 text-xl">
          {/* <div>
              <span>Total Customers : [</span>
              <span>{rowCount}</span>
              <span>]</span>
            </div> */}
          <Button type="small" onClick={onAdd} disabled={isAddDisabled}>
            {addLabel}
          </Button>
          <Button type="small" onClick={onConfirm} disabled={isConfirmDisabled}>
            Confirm
          </Button>
          {/* <Button type="small" onClick={handleTest} disabled={isLoading}>
              TEST
            </Button> */}
        </div>
      </div>

      <div className="ag-theme-alpine m-1 min-h-0 min-w-0 flex-1">
        <AgGridReact
          // basic setup start
          rowData={rowData}
          columnDefs={columnDefs}
          gridOptions={gridOptions}
          rowSelection={rowSelection}
          // basic setup end

          // when row being click
          rowClassRules={rowClassRules}
          onRowClicked={onRowClicked}

          // when checkbox is clicked
          selectionColumnDef={selectionColumnDef}
          onSelectionChanged={onSelectionChanged}

          // for updateRowCount
          ref={gridRef}
          onModelUpdated={onModelUpdated} // Automatically captures initial loads, filters, and searches

          // Redux store update start
          readOnlyEdit={readOnlyEdit}
          onCellEditRequest={onCellEditRequest}
          getRowId={getRowId} // do not remove, this is needed
          context={context}
          // Redux store update end

          // handle add row
          onGridReady={onGridReady}
        />
      </div>
    </div>
  );
}

export default DataGridPanel;
