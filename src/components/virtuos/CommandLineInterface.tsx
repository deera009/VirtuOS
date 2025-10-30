"use client";

import { useVirtuOS } from "@/hooks/useVirtuOS";
import { cn } from "@/lib/utils";
import React, { useState, useRef, useEffect } from "react";

export default function CommandLineInterface() {
  const [input, setInput] = useState("");
  const { state, dispatch, getSuggestions } = useVirtuOS();
  const endOfHistoryRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endOfHistoryRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.history]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      dispatch({ type: "EXECUTE_COMMAND", command: input });
    } else {
      // Add a new empty line if user just presses enter
      dispatch({ type: "EXECUTE_COMMAND", command: "" });
    }
    setInput("");
  };

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      if(input.trim()){
        const suggestions = await getSuggestions(input);
        if (suggestions.length > 0) {
          // If there's one suggestion, complete it.
          if (suggestions.length === 1) {
            setInput(suggestions[0]);
          } else {
            // If multiple, show them.
            const suggestionOutput = `Suggestions: ${suggestions.join('  ')}`;
            dispatch({ type: "EXECUTE_COMMAND", command: input, output: suggestionOutput });
          }
        }
      }
    }
  };

  return (
    <div className="font-code text-sm bg-card text-foreground h-full flex flex-col" onClick={() => inputRef.current?.focus()}>
      <div className="flex-1 overflow-y-auto p-2">
        {state.history.map((entry, index) => (
          <div key={index}>
            <div className="flex items-center">
              <span className="text-accent">root@virtuos</span>
              <span className="text-muted-foreground">:</span>
              <span className="text-primary">{entry.path}</span>
              <span className="text-muted-foreground">$</span>
              <span className="pl-2">{entry.command}</span>
            </div>
            {entry.output && <div className="pl-2 whitespace-pre-wrap">{entry.output}</div>}
          </div>
        ))}
        <div ref={endOfHistoryRef} />
      </div>
      <form onSubmit={handleCommandSubmit} className="flex items-center p-2 border-t border-border">
        <label htmlFor="command-input" className="flex items-center">
          <span className="text-accent">root@virtuos</span>
          <span className="text-muted-foreground">:</span>
          <span className="text-primary">{state.currentPath}</span>
          <span className="text-muted-foreground">$</span>
        </label>
        <input
          id="command-input"
          ref={inputRef}
          type="text"
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent border-none focus:ring-0 outline-none pl-2"
          autoComplete="off"
          spellCheck="false"
        />
      </form>
    </div>
  );
}
