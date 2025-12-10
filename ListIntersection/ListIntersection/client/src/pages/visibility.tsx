import { useState, useCallback, useMemo, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useDebounce } from "@/hooks/use-debounce";
import { Eye, Search, Upload } from "lucide-react";

interface TableRow {
  id: string;
  cells: string[];
}

export default function Visibility() {
  const [tableInput, setTableInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedColumnIndex, setSelectedColumnIndex] = useState<number | null>(null);
  const [highlightedCells, setHighlightedCells] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  // Debounce search query for better performance
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const parseTableData = useCallback((input: string): TableRow[] => {
    if (!input.trim()) return [];
    const lines = input.trim().split("\n");
    return lines.map((line, index) => ({
      id: `row-${index}`,
      cells: line.split("\t").map((cell) => cell.trim()),
    }));
  }, []);

  const rows = parseTableData(tableInput);
  const maxCols = Math.max(...rows.map((r) => r.cells.length), 0);

  const columnHeaders = useMemo(() => {
    if (rows.length === 0) return [];
    return Array.from({ length: maxCols }, (_, i) => `Col ${i + 1}`);
  }, [maxCols, rows.length]);

  const filteredRows = useMemo(() => {
    if (!debouncedSearchQuery.trim()) return rows;
    const query = debouncedSearchQuery.toLowerCase();
    return rows.filter((row) =>
      row.cells.some((cell) => cell.toLowerCase().includes(query))
    );
  }, [rows, debouncedSearchQuery]);

  // Update highlighted cells based on debounced search query
  useEffect(() => {
    const cellIds = new Set<string>();

    if (debouncedSearchQuery.trim()) {
      const lowerQuery = debouncedSearchQuery.toLowerCase();
      rows.forEach((row) => {
        row.cells.forEach((cell, colIndex) => {
          if (cell.toLowerCase().includes(lowerQuery)) {
            cellIds.add(`${row.id}-${colIndex}`);
          }
        });
      });
    }

    setHighlightedCells(cellIds);
  }, [rows, debouncedSearchQuery]);

  const handleColumnSelect = (colIndex: number) => {
    if (selectedColumnIndex === colIndex) {
      setSelectedColumnIndex(null);
      setHighlightedCells(new Set());
    } else {
      setSelectedColumnIndex(colIndex);
      const cellIds = new Set<string>();
      rows.forEach((row) => {
        cellIds.add(`${row.id}-${colIndex}`);
      });
      setHighlightedCells(cellIds);
    }
  };

  const generateSampleData = () => {
    const sample = `ID\tName\tEmail\tStatus\tScore
1\tAlice\talice@example.com\tActive\t95
2\tBob\tbob@example.com\tInactive\t87
3\tCharlie\tcharlie@example.com\tActive\t92
4\tDiana\tdiana@example.com\tActive\t88
5\tEve\teve@example.com\tInactive\t79`;
    setTableInput(sample);
    toast({
      title: "Sample data loaded",
      description: "Try searching or clicking column headers",
    });
  };

  return (
    <div className="bg-background text-foreground min-h-screen">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <Eye className="text-primary text-2xl h-8 w-8" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-foreground">Data Visibility</h1>
          </div>
          <p className="text-muted-foreground mt-2 text-sm">
            Explore and search tabular data with visual connections
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Input Section */}
        <Card className="mb-8 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Label htmlFor="table-input" className="font-semibold text-card-foreground">
                Paste Your Table Data (Tab-separated or CSV)
              </Label>
              <Button
                data-testid="button-sample-data"
                variant="outline"
                size="sm"
                onClick={generateSampleData}
                className="flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                Load Sample
              </Button>
            </div>
            <Textarea
              id="table-input"
              data-testid="textarea-table-input"
              value={tableInput}
              onChange={(e) => setTableInput(e.target.value)}
              placeholder="Paste table data here (use tabs to separate columns, newlines to separate rows)"
              className="w-full h-32 resize-y font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground mt-2">
              {rows.length} rows × {maxCols} columns detected
            </p>
          </CardContent>
        </Card>

        {/* Search Section */}
        <Card className="mb-8 shadow-sm">
          <CardContent className="p-6">
            <Label htmlFor="search-input" className="text-sm flex items-center gap-2">
              <Search className="h-4 w-4" />
              Search Across All Cells
            </Label>
            <Input
              id="search-input"
              data-testid="input-search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type to search instantly..."
              className="mt-2"
            />
            {searchQuery && (
              <p className="text-xs text-muted-foreground mt-2">
                Found {highlightedCells.size} matching cells in {
                  new Set(
                    Array.from(highlightedCells).map((id) => id.split("-")[0])
                  ).size
                } rows
              </p>
            )}
          </CardContent>
        </Card>

        {/* Table Section */}
        {rows.length > 0 && (
          <Card className="mb-8 shadow-sm overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse" role="table" aria-label="Data table with search and column selection">
                  <thead role="rowgroup">
                    <tr className="bg-muted/50 border-b border-border" role="row">
                      <th className="px-4 py-3 text-left text-sm font-semibold text-card-foreground border-r border-border w-12" role="columnheader" scope="col">
                        #
                      </th>
                      {columnHeaders.map((header, colIndex) => (
                        <th
                          key={colIndex}
                          data-testid={`header-col-${colIndex}`}
                          onClick={() => handleColumnSelect(colIndex)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleColumnSelect(colIndex);
                            }
                          }}
                          tabIndex={0}
                          role="columnheader"
                          scope="col"
                          aria-sort={selectedColumnIndex === colIndex ? "ascending" : "none"}
                          className={`px-4 py-3 text-left text-sm font-semibold cursor-pointer transition-all border-r border-border hover:bg-primary/10 ${
                            selectedColumnIndex === colIndex
                              ? "bg-primary/20 text-primary"
                              : "text-card-foreground"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{header}</span>
                            {selectedColumnIndex === colIndex && (
                              <span className="ml-2 text-xs">↓</span>
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody role="rowgroup">
                    {filteredRows.map((row, rowIndex) => (
                      <tr
                        key={row.id}
                        data-testid={`row-${rowIndex}`}
                        className="border-b border-border hover:bg-muted/30 transition-colors"
                        role="row"
                      >
                        <td className="px-4 py-3 text-sm text-muted-foreground font-mono bg-muted/20 border-r border-border w-12" role="cell">
                          {rowIndex + 1}
                        </td>
                        {Array.from({ length: maxCols }).map((_, colIndex) => {
                          const cellId = `${row.id}-${colIndex}`;
                          const isHighlighted = highlightedCells.has(cellId);
                          const cellValue = row.cells[colIndex] || "";

                          return (
                            <td
                              key={colIndex}
                              data-testid={`cell-${rowIndex}-${colIndex}`}
                              role="cell"
                              className={`px-4 py-3 text-sm font-mono border-r border-border transition-all duration-300 ${
                                isHighlighted
                                  ? "bg-primary/40 text-primary font-semibold shadow-md"
                                  : "text-card-foreground"
                              }`}
                            >
                              {cellValue}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredRows.length === 0 && searchQuery && (
                <div className="p-8 text-center text-muted-foreground">
                  No rows match your search query "{searchQuery}"
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {rows.length === 0 && tableInput.trim() && (
          <Card className="shadow-sm">
            <CardContent className="p-12 text-center text-muted-foreground">
              <p>Invalid table format. Please ensure data is properly formatted with tabs separating columns.</p>
            </CardContent>
          </Card>
        )}

        {!tableInput.trim() && (
          <Card className="shadow-sm">
            <CardContent className="p-12 text-center text-muted-foreground">
              <Eye className="h-16 w-16 mx-auto mb-4 opacity-30" />
              <p className="mb-4">Paste your table data above to get started</p>
              <Button
                variant="outline"
                onClick={generateSampleData}
                className="flex items-center gap-2 mx-auto"
              >
                <Upload className="h-4 w-4" />
                Load Sample Data
              </Button>
            </CardContent>
          </Card>
        )}
      </main>

      <footer className="border-t border-border bg-card mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-muted-foreground text-sm">
          <p>© 2024 List Intersection Tool. Built for efficiency and accuracy.</p>
        </div>
      </footer>
    </div>
  );
}
