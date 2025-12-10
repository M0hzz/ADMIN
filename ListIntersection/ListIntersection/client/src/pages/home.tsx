import { useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Merge, 
  Info, 
  List, 
  Lightbulb, 
  Play, 
  Copy, 
  CheckCircle, 
  MinusCircle, 
  Search,
  Loader2
} from "lucide-react";
import type { ListIntersectionRequest, ListIntersectionResult } from "@shared/schema";

export default function Home() {
  const [list1Input, setList1Input] = useState("");
  const [list2Input, setList2Input] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [trimWhitespace, setTrimWhitespace] = useState(true);
  const [partialMatch, setPartialMatch] = useState(false);
  const [result, setResult] = useState<ListIntersectionResult | null>(null);
  const { toast } = useToast();

  // Parse input text into array of strings
  const parseListInput = useCallback((input: string): string[] => {
    if (!input.trim()) return [];
    
    // Check if input contains commas - if so, split by comma, otherwise split by newlines
    const items = input.includes(',') 
      ? input.split(',')
      : input.split('\n');
    
    return items
      .map(item => item.trim())
      .filter(item => item.length > 0);
  }, []);

  const list1 = parseListInput(list1Input);
  const list2 = parseListInput(list2Input);

  const intersectionMutation = useMutation({
    mutationFn: async (data: ListIntersectionRequest) => {
      const response = await apiRequest("POST", "/api/intersection", data);
      return response.json() as Promise<ListIntersectionResult>;
    },
    onSuccess: (data) => {
      setResult(data);
      toast({
        title: "Lists processed successfully",
        description: `Found ${data.stats.intersectionCount} common values`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error processing lists",
        description: error.message || "An unexpected error occurred",
        variant: "destructive",
      });
    },
  });

  const handleProcessLists = () => {
    if (list1.length === 0 || list2.length === 0) {
      toast({
        title: "Invalid input",
        description: "Both lists must contain at least one item",
        variant: "destructive",
      });
      return;
    }

    intersectionMutation.mutate({
      list1,
      list2,
      caseSensitive,
      trimWhitespace,
      partialMatch,
    });
  };

  const handleCopyResults = async () => {
    if (!result) return;

    const resultsText = [
      "Common Values:",
      ...result.common.map(item => `  ${item}`),
      "",
      "Only in List 1:",
      ...result.list1Only.map(item => `  ${item}`),
      "",
      "Only in List 2:",
      ...result.list2Only.map(item => `  ${item}`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(resultsText);
      toast({
        title: "Copied to clipboard",
        description: "Results have been copied to your clipboard",
      });
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      toast({
        title: "Copy failed",
        description: error instanceof Error ? error.message : "Unable to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <Merge className="text-primary text-2xl h-8 w-8" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-foreground">List Intersection Tool</h1>
          </div>
          <p className="text-muted-foreground mt-2 text-sm">Find common values between two lists quickly and accurately</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Instructions Section */}
        <Card className="mb-8 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Info className="text-primary mt-1 h-5 w-5" />
              <div>
                <h2 className="font-semibold text-card-foreground mb-2">How to use</h2>
                <ul className="text-muted-foreground text-sm space-y-1">
                  <li>• Enter your lists in the input areas below (one item per line or comma-separated)</li>
                  <li>• Supports both numbers and text values</li>
                  <li>• Results update automatically as you type</li>
                  <li>• Common values will be displayed in the results section</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Input Section */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* List 1 Input */}
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <List className="text-primary h-5 w-5" />
                <label htmlFor="list1" className="font-semibold text-card-foreground">List 1</label>
                <span className="text-xs text-muted-foreground" data-testid="list1-count">
                  {list1.length} items
                </span>
              </div>
              <Textarea
                id="list1"
                data-testid="textarea-list1"
                value={list1Input}
                onChange={(e) => setList1Input(e.target.value)}
                placeholder="Enter values separated by commas or new lines&#10;Example:&#10;apple&#10;banana&#10;orange&#10;&#10;Or: apple, banana, orange"
                className="w-full h-64 resize-y"
              />
              <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
                <Lightbulb className="h-3 w-3" />
                Tip: Use commas or new lines to separate items
              </div>
            </CardContent>
          </Card>

          {/* List 2 Input */}
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <List className="text-primary h-5 w-5" />
                <label htmlFor="list2" className="font-semibold text-card-foreground">List 2</label>
                <span className="text-xs text-muted-foreground" data-testid="list2-count">
                  {list2.length} items
                </span>
              </div>
              <Textarea
                id="list2"
                data-testid="textarea-list2"
                value={list2Input}
                onChange={(e) => setList2Input(e.target.value)}
                placeholder="Enter values separated by commas or new lines&#10;Example:&#10;apple&#10;banana&#10;orange&#10;&#10;Or: apple, banana, orange"
                className="w-full h-64 resize-y"
              />
              <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
                <Lightbulb className="h-3 w-3" />
                Tip: Use commas or new lines to separate items
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Processing Controls */}
        <Card className="mb-8 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="case-sensitive"
                    data-testid="checkbox-case-sensitive"
                    checked={caseSensitive}
                    onCheckedChange={(checked) => setCaseSensitive(checked === true)}
                  />
                  <label htmlFor="case-sensitive" className="text-sm text-card-foreground">
                    Case sensitive
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="trim-whitespace"
                    data-testid="checkbox-trim-whitespace"
                    checked={trimWhitespace}
                    onCheckedChange={(checked) => setTrimWhitespace(checked === true)}
                  />
                  <label htmlFor="trim-whitespace" className="text-sm text-card-foreground">
                    Trim whitespace
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="partial-match"
                    data-testid="checkbox-partial-match"
                    checked={partialMatch}
                    onCheckedChange={(checked) => setPartialMatch(checked === true)}
                  />
                  <label htmlFor="partial-match" className="text-sm text-card-foreground">
                    Partial match
                  </label>
                </div>
              </div>
              <Button
                data-testid="button-process"
                onClick={handleProcessLists}
                disabled={intersectionMutation.isPending || list1.length === 0 || list2.length === 0}
                className="flex items-center gap-2"
                aria-label="Find intersection between lists"
              >
                {intersectionMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )}
                Find Intersection
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Section */}
        <Card className="shadow-sm overflow-hidden">
          <div className="border-b border-border p-4 bg-muted/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Merge className="text-primary h-5 w-5" />
                <h3 className="font-semibold text-card-foreground">Intersection Results</h3>
              </div>
              {result && (
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span data-testid="text-intersection-count">
                    {result.stats.intersectionCount} common values
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid="button-copy"
                    onClick={handleCopyResults}
                    className="flex items-center gap-1 text-primary hover:text-primary/80"
                  >
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                </div>
              )}
            </div>
          </div>

          <CardContent className="p-6">
            {intersectionMutation.isPending && (
              <div className="text-center py-12" data-testid="loading-state">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
                <h4 className="font-medium text-card-foreground mb-2">Processing lists...</h4>
                <p className="text-muted-foreground text-sm">Finding common values between your lists</p>
              </div>
            )}

            {!intersectionMutation.isPending && !result && (
              <div className="text-center py-12" data-testid="empty-state">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h4 className="font-medium text-card-foreground mb-2">Ready to process</h4>
                <p className="text-muted-foreground text-sm">Enter your lists and click "Find Intersection" to get started</p>
              </div>
            )}

            {result && !intersectionMutation.isPending && (
              <div className="grid md:grid-cols-3 gap-6" data-testid="results-container">
                {/* Common Values */}
                <div>
                  <h4 className="font-medium text-card-foreground mb-3 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    Common Values
                  </h4>
                  <div className="space-y-2">
                    {result.common.length === 0 ? (
                      <div className="text-sm text-muted-foreground italic">No common values found</div>
                    ) : (
                      result.common.map((value, index) => (
                        <div
                          key={index}
                          data-testid={`item-common-${index}`}
                          className="bg-green-50 border border-green-200 rounded-md p-3 text-green-800 font-mono text-sm"
                        >
                          {value}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* List 1 Only */}
                <div>
                  <h4 className="font-medium text-card-foreground mb-3 flex items-center gap-2">
                    <MinusCircle className="h-5 w-5 text-blue-600" />
                    Only in List 1
                  </h4>
                  <div className="space-y-2">
                    {result.list1Only.length === 0 ? (
                      <div className="text-sm text-muted-foreground italic">No unique values</div>
                    ) : (
                      result.list1Only.map((value, index) => (
                        <div
                          key={index}
                          data-testid={`item-list1only-${index}`}
                          className="bg-blue-50 border border-blue-200 rounded-md p-3 text-blue-800 font-mono text-sm"
                        >
                          {value}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* List 2 Only */}
                <div>
                  <h4 className="font-medium text-card-foreground mb-3 flex items-center gap-2">
                    <MinusCircle className="h-5 w-5 text-purple-600" />
                    Only in List 2
                  </h4>
                  <div className="space-y-2">
                    {result.list2Only.length === 0 ? (
                      <div className="text-sm text-muted-foreground italic">No unique values</div>
                    ) : (
                      result.list2Only.map((value, index) => (
                        <div
                          key={index}
                          data-testid={`item-list2only-${index}`}
                          className="bg-purple-50 border border-purple-200 rounded-md p-3 text-purple-800 font-mono text-sm"
                        >
                          {value}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Statistics Section */}
        {result && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            <Card className="text-center shadow-sm">
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-primary" data-testid="stat-list1-count">
                  {result.stats.list1Count}
                </div>
                <div className="text-sm text-muted-foreground">Items in List 1</div>
              </CardContent>
            </Card>
            <Card className="text-center shadow-sm">
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-primary" data-testid="stat-list2-count">
                  {result.stats.list2Count}
                </div>
                <div className="text-sm text-muted-foreground">Items in List 2</div>
              </CardContent>
            </Card>
            <Card className="text-center shadow-sm">
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-green-600" data-testid="stat-intersection-count">
                  {result.stats.intersectionCount}
                </div>
                <div className="text-sm text-muted-foreground">Common Values</div>
              </CardContent>
            </Card>
            <Card className="text-center shadow-sm">
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-orange-600" data-testid="stat-overlap-percentage">
                  {result.stats.intersectionPercentage}%
                </div>
                <div className="text-sm text-muted-foreground">Overlap Rate</div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-muted-foreground text-sm">
          <p>© 2024 List Intersection Tool. Built for efficiency and accuracy.</p>
        </div>
      </footer>
    </div>
  );
}
