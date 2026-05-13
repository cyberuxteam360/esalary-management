import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function DataTable({ columns, data, emptyMessage = "Tiada rekod untuk dipaparkan.", footerRows = [] }) {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column.key}>{column.header}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length > 0 ? (
                data.map((row, index) => (
                  <TableRow key={row.id || row.fileNo || row.receiveNo || row.returnNo || index}>
                    {columns.map((column) => (
                      <TableCell key={column.key}>{column.render ? column.render(row, index) : row[column.key]}</TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="py-10 text-center text-slate-500">
                    {emptyMessage}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            {footerRows.length ? (
              <TableFooter>
                {footerRows.map((row, rowIndex) => (
                  <TableRow key={row.key || rowIndex} className="hover:bg-slate-50">
                    {row.cells.map((cell, cellIndex) => (
                      <TableCell key={cell.key || cellIndex} colSpan={cell.colSpan} className={cell.className}>
                        {cell.content}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableFooter>
            ) : null}
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
