import React, { useState, KeyboardEvent } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface TagInputProps {
  placeholder?: string;
  tags: string[];
  setTags: (tags: string[]) => void;
  className?: string;
}

export function TagInput({ placeholder = "Add tag...", tags, setTags, className = "" }: TagInputProps) {
  const [inputValue, setInputValue] = useState("");

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const newTag = inputValue.trim();
      if (newTag && !tags.includes(newTag)) {
        setTags([...tags, newTag]);
      }
      setInputValue("");
    } else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      e.preventDefault();
      setTags(tags.slice(0, -1));
    }
  };

  const removeTag = (indexToRemove: number) => {
    setTags(tags.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div className="flex flex-wrap gap-2 mb-1">
        {tags.map((tag, index) => (
          <Badge key={index} variant="secondary" className="px-3 py-1 text-sm rounded-full flex items-center gap-1 group transition-all hover:bg-destructive/10 hover:text-destructive">
            {tag}
            <button
              type="button"
              onClick={() => removeTag(index)}
              className="focus:outline-none opacity-50 group-hover:opacity-100"
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}
      </div>
      <Input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={tags.length === 0 ? placeholder : "Add another..."}
        className="h-12 rounded-xl border-border bg-background shadow-sm focus-visible:ring-primary/20"
      />
      <p className="text-xs text-muted-foreground mt-1">Press Enter or comma to add.</p>
    </div>
  );
}
