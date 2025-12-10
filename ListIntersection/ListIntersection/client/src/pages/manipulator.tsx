import { useState, useCallback, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Copy, Wand2, Sliders, Eye, Filter } from "lucide-react";

type ExtractPreset = {
  name: string;
  pattern: RegExp;
  description: string;
};

const EXTRACT_PRESETS: ExtractPreset[] = [
  { name: "2-digit numbers", pattern: /\b\d{2}\b/g, description: "Extract exactly 2 digits" },
  { name: "3-digit numbers", pattern: /\b\d{3}\b/g, description: "Extract exactly 3 digits" },
  { name: "4-digit numbers", pattern: /\b\d{4}\b/g, description: "Extract exactly 4 digits" },
  { name: "5-digit numbers", pattern: /\b\d{5}\b/g, description: "Extract exactly 5 digits" },
  { name: "Any numbers", pattern: /\d+/g, description: "Extract all numbers" },
  { name: "Letters only", pattern: /[a-zA-Z]+/g, description: "Extract letter sequences" },
  { name: "Alphanumeric", pattern: /[a-zA-Z0-9]+/g, description: "Extract alphanumeric sequences" },
  { name: "Emails", pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, description: "Extract email addresses" },
];

export default function Manipulator() {
  const [listInput, setListInput] = useState("");
  const [outputFormat, setOutputFormat] = useState<"comma" | "newline">("comma");
  const [prefixText, setPrefixText] = useState("");
  const [suffixText, setSuffixText] = useState("");
  const [separatorText, setSeparatorText] = useState(", ");
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [compareItem1, setCompareItem1] = useState("");
  const [compareItem2, setCompareItem2] = useState("");
  const [selectedPreset, setSelectedPreset] = useState<ExtractPreset | null>(null);
  const [customDigits, setCustomDigits] = useState("");
  const [customPattern, setCustomPattern] = useState("");
  const { toast } = useToast();

  const parseListInput = useCallback((input: string): string[] => {
    if (!input.trim()) return [];
    const items = input.includes(",") ? input.split(",") : input.split("\n");
    return items
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }, []);

  const items = parseListInput(listInput);

  // Format output list
  const formattedOutput = useMemo(() => {
    let itemsToUse = selectedIndices.length > 0
      ? selectedIndices
          .filter((i) => i < items.length)
          .map((i) => items[i])
      : items;

    if (prefixText || suffixText) {
      itemsToUse = itemsToUse.map(
        (item) => `${prefixText}${item}${suffixText}`
      );
    }

    return outputFormat === "comma"
      ? itemsToUse.join(separatorText)
      : itemsToUse.join("\n");
  }, [items, selectedIndices, prefixText, suffixText, separatorText, outputFormat]);

  // Extract data based on selected pattern
  const extractedData = useMemo(() => {
    if (items.length === 0) return [];

    let pattern: RegExp | null = null;

    if (customDigits) {
      const numDigits = parseInt(customDigits, 10);
      if (!isNaN(numDigits) && numDigits > 0) {
        pattern = new RegExp(`\\b\\d{${numDigits}}\\b`, "g");
      }
    } else if (customPattern) {
      try {
        pattern = new RegExp(customPattern, "g");
      } catch (error) {
        console.error('Invalid regex pattern:', error);
        return [];
      }
    } else if (selectedPreset) {
      pattern = selectedPreset.pattern;
    }

    if (!pattern) return [];

    const results: string[] = [];
    items.forEach((item) => {
      const matches = item.match(pattern);
      if (matches) {
        results.push(...matches);
      }
    });

    return Array.from(new Set(results));
  }, [items, selectedPreset, customDigits, customPattern]);

  const handleCopyExtracted = async () => {
    const text = extractedData.join(", ");
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied to clipboard",
        description: `${extractedData.length} extracted items copied`,
      });
    } catch (error) {
      console.error('Failed to copy extracted data:', error);
      toast({
        title: "Copy failed",
        description: error instanceof Error ? error.message : "Unable to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  // Color-coded comparison
  const compareResult = useMemo(() => {
    if (!compareItem1 || !compareItem2) return null;

    const maxLen = Math.max(compareItem1.length, compareItem2.length);
    const chars: Array<{
      char1: string;
      char2: string;
      match: boolean;
    }> = [];

    for (let i = 0; i < maxLen; i++) {
      const c1 = compareItem1[i] || "";
      const c2 = compareItem2[i] || "";
      chars.push({
        char1: c1,
        char2: c2,
        match: c1 === c2,
      });
    }

    const matchCount = chars.filter((c) => c.match).length;
    const similarity = Math.round((matchCount / maxLen) * 100);

    return { chars, similarity, matchCount };
  }, [compareItem1, compareItem2]);

  const handleCopyOutput = async () => {
    try {
      await navigator.clipboard.writeText(formattedOutput);
      toast({
        title: "Copied to clipboard",
        description: "Formatted list copied successfully",
      });
    } catch (error) {
      console.error('Failed to copy output:', error);
      toast({
        title: "Copy failed",
        description: error instanceof Error ? error.message : "Unable to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const toggleIndexSelection = (index: number) => {
    setSelectedIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const selectAll = () => {
    setSelectedIndices(items.map((_, i) => i));
  };

  const clearSelection = () => {
    setSelectedIndices([]);
  };

  return (
    <div className="bg-background text-foreground min-h-screen">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <Wand2 className="text-primary text-2xl h-8 w-8" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-foreground">List Manipulator</h1>
          </div>
          <p className="text-muted-foreground mt-2 text-sm">
            Format, transform, compare, and manipulate your lists
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Input Section */}
        <Card className="mb-8 shadow-sm">
          <CardContent className="p-6">
            <Label htmlFor="input-list" className="font-semibold text-card-foreground mb-2 block">
              Paste Your List
            </Label>
            <Textarea
              id="input-list"
              data-testid="textarea-input-list"
              value={listInput}
              onChange={(e) => setListInput(e.target.value)}
              placeholder="Enter items separated by commas or new lines"
              className="w-full h-40 resize-y"
            />
            <p className="text-xs text-muted-foreground mt-2">
              {items.length} items detected
            </p>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Format & Transform Section */}
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <h2 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
                <Sliders className="h-4 w-4" />
                Format & Transform
              </h2>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="prefix" className="text-sm">
                    Add Before Each Item
                  </Label>
                  <Input
                    id="prefix"
                    data-testid="input-prefix"
                    value={prefixText}
                    onChange={(e) => setPrefixText(e.target.value)}
                    placeholder="e.g., https://"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="suffix" className="text-sm">
                    Add After Each Item
                  </Label>
                  <Input
                    id="suffix"
                    data-testid="input-suffix"
                    value={suffixText}
                    onChange={(e) => setSuffixText(e.target.value)}
                    placeholder="e.g., .com"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="separator" className="text-sm">
                    Separator Between Items
                  </Label>
                  <Input
                    id="separator"
                    data-testid="input-separator"
                    value={separatorText}
                    onChange={(e) => setSeparatorText(e.target.value)}
                    placeholder="e.g., , or |"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label className="text-sm">Output Format</Label>
                  <div className="flex gap-2 mt-2">
                    <Button
                      data-testid="button-format-comma"
                      variant={outputFormat === "comma" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setOutputFormat("comma")}
                    >
                      Comma-Separated
                    </Button>
                    <Button
                      data-testid="button-format-newline"
                      variant={outputFormat === "newline" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setOutputFormat("newline")}
                    >
                      Newline
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Selection Section */}
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <h2 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Select Items
              </h2>

              <div className="space-y-3 max-h-48 overflow-y-auto">
                {items.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 p-2 rounded border border-border cursor-pointer hover:bg-muted/50"
                    onClick={() => toggleIndexSelection(index)}
                  >
                    <input
                      type="checkbox"
                      data-testid={`checkbox-item-${index}`}
                      checked={selectedIndices.includes(index)}
                      onChange={() => toggleIndexSelection(index)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-mono truncate">{item}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 mt-4">
                <Button
                  data-testid="button-select-all"
                  variant="outline"
                  size="sm"
                  onClick={selectAll}
                  disabled={items.length === 0}
                >
                  Select All
                </Button>
                <Button
                  data-testid="button-clear-selection"
                  variant="outline"
                  size="sm"
                  onClick={clearSelection}
                >
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Extract Data Type Section */}
        <Card className="mb-8 shadow-sm">
          <CardContent className="p-6">
            <h2 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Extract Data Type
            </h2>
            <p className="text-xs text-muted-foreground mb-4">
              Isolate specific data patterns from your list (e.g., extract only 3-digit numbers from mixed content)
            </p>

            <div className="space-y-4">
              <div>
                <Label className="text-sm">Quick Presets</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {EXTRACT_PRESETS.map((preset) => (
                    <Button
                      key={preset.name}
                      data-testid={`preset-${preset.name.replace(/\s+/g, "-").toLowerCase()}`}
                      variant={selectedPreset?.name === preset.name ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setSelectedPreset(selectedPreset?.name === preset.name ? null : preset);
                        setCustomDigits("");
                        setCustomPattern("");
                      }}
                    >
                      {preset.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="custom-digits" className="text-sm">
                    Custom N-Digit Numbers
                  </Label>
                  <Input
                    id="custom-digits"
                    data-testid="input-custom-digits"
                    type="number"
                    min="1"
                    max="20"
                    value={customDigits}
                    onChange={(e) => {
                      setCustomDigits(e.target.value);
                      setSelectedPreset(null);
                      setCustomPattern("");
                    }}
                    placeholder="Enter number of digits (e.g., 6)"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="custom-pattern" className="text-sm">
                    Custom Regex Pattern
                  </Label>
                  <Input
                    id="custom-pattern"
                    data-testid="input-custom-pattern"
                    value={customPattern}
                    onChange={(e) => {
                      setCustomPattern(e.target.value);
                      setSelectedPreset(null);
                      setCustomDigits("");
                    }}
                    placeholder="e.g., [A-Z]{2}\\d{3}"
                    className="mt-1 font-mono"
                  />
                </div>
              </div>

              {extractedData.length > 0 && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm">
                      Extracted Results ({extractedData.length} items)
                    </Label>
                    <Button
                      data-testid="button-copy-extracted"
                      variant="outline"
                      size="sm"
                      onClick={handleCopyExtracted}
                      className="flex items-center gap-2"
                    >
                      <Copy className="h-4 w-4" />
                      Copy
                    </Button>
                  </div>
                  <div className="bg-muted/50 p-4 rounded-lg max-h-40 overflow-y-auto">
                    <div className="flex flex-wrap gap-2">
                      {extractedData.map((item, index) => (
                        <span
                          key={index}
                          data-testid={`extracted-item-${index}`}
                          className="px-2 py-1 bg-primary/20 text-primary rounded text-sm font-mono"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {(selectedPreset || customDigits || customPattern) && extractedData.length === 0 && items.length > 0 && (
                <div className="mt-4 p-4 bg-muted/30 rounded-lg text-center text-muted-foreground text-sm">
                  No matches found for the selected pattern
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Output Section */}
        <Card className="mb-8 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-card-foreground">Formatted Output</h2>
              <Button
                data-testid="button-copy-output"
                variant="outline"
                size="sm"
                onClick={handleCopyOutput}
                className="flex items-center gap-2"
              >
                <Copy className="h-4 w-4" />
                Copy
              </Button>
            </div>
            <Textarea
              data-testid="textarea-output"
              readOnly
              value={formattedOutput}
              className="w-full h-32 resize-y bg-muted/50"
            />
          </CardContent>
        </Card>

        {/* Comparison Section */}
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <h2 className="font-semibold text-card-foreground mb-4">Compare Items</h2>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <Label htmlFor="compare-item-1" className="text-sm">
                  First Item
                </Label>
                <Input
                  id="compare-item-1"
                  data-testid="input-compare-1"
                  value={compareItem1}
                  onChange={(e) => setCompareItem1(e.target.value)}
                  placeholder="Enter first item"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="compare-item-2" className="text-sm">
                  Second Item
                </Label>
                <Input
                  id="compare-item-2"
                  data-testid="input-compare-2"
                  value={compareItem2}
                  onChange={(e) => setCompareItem2(e.target.value)}
                  placeholder="Enter second item"
                  className="mt-1"
                />
              </div>
            </div>

            {compareResult && (
              <div className="space-y-4">
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">Similarity: <span className="text-primary font-semibold">{compareResult.similarity}%</span> ({compareResult.matchCount}/{compareResult.chars.length} characters match)</p>
                  <div className="font-mono text-sm space-y-3">
                    <div className="flex flex-wrap gap-1">
                      {compareResult.chars.map((char, i) => (
                        <span
                          key={`item1-${i}`}
                          className={`px-1 py-0.5 rounded ${
                            char.match
                              ? "bg-green-500/30 text-green-700 dark:text-green-300"
                              : "bg-red-500/30 text-red-700 dark:text-red-300"
                          }`}
                        >
                          {char.char1 || "∅"}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {compareResult.chars.map((char, i) => (
                        <span
                          key={`item2-${i}`}
                          className={`px-1 py-0.5 rounded ${
                            char.match
                              ? "bg-green-500/30 text-green-700 dark:text-green-300"
                              : "bg-red-500/30 text-red-700 dark:text-red-300"
                          }`}
                        >
                          {char.char2 || "∅"}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <footer className="border-t border-border bg-card mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-muted-foreground text-sm">
          <p>© 2024 List Intersection Tool. Built for efficiency and accuracy.</p>
        </div>
      </footer>
    </div>
  );
}
