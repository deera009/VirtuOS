"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useVirtuOS } from "@/hooks/useVirtuOS";

export default function Editor() {
  const { state, dispatch } = useVirtuOS();
  const [content, setContent] = useState("");

  useEffect(() => {
    if (state.editingFile) {
      setContent(state.editingFile.content);
    }
  }, [state.editingFile]);

  if (!state.editingFile) {
    return null;
  }

  const handleSave = () => {
    dispatch({ type: "SAVE_FILE", path: state.editingFile!.path, content });
  };

  const handleClose = () => {
    dispatch({ type: "STOP_EDITING" });
  };

  const fileName = state.editingFile.path.split("/").pop();

  return (
    <Dialog open={!!state.editingFile} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Editing: {fileName}</DialogTitle>
          <DialogDescription>
            Make changes to your file here. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="h-64 font-code"
            placeholder="File content..."
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
