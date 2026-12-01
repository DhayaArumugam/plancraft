"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/frontend/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/frontend/components/ui/dialog";
import { Input } from "@/frontend/components/ui/input";
import { projectService } from "@/frontend/services/project.service";
import type { ProjectDTO, TemplateDTO } from "@/shared/types/project";
import type { MeasurementUnit } from "@/shared/types/user";

interface CreateProjectDialogProps {
  onCreated: (project: ProjectDTO) => void;
  triggerLabel?: string;
}

export function CreateProjectDialog({
  onCreated,
  triggerLabel = "New Floor Plan",
}: CreateProjectDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [unit, setUnit] = useState<MeasurementUnit>("m");
  const [templateId, setTemplateId] = useState("");
  const [templates, setTemplates] = useState<TemplateDTO[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || templates.length > 0) return;
    projectService.listTemplates().then(setTemplates).catch(() => {});
  }, [open, templates.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter a project name.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const created = await projectService.create({
        name: name.trim(),
        description: description.trim(),
        unit,
        templateId: templateId || undefined,
      });
      setOpen(false);
      setName("");
      setDescription("");
      setTemplateId("");
      onCreated(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button type="button">
            <Plus className="size-4" />
            {triggerLabel}
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Floor-Plan Project</DialogTitle>
          <DialogDescription>
            Start from a blank architectural grid or load a starter template.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="new-proj-name" className="text-sm font-medium">
              Project Name <span aria-hidden="true">*</span>
            </label>
            <Input
              id="new-proj-name"
              name="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Skyline 2BHK Remodel"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="new-proj-desc" className="text-sm font-medium">
              Description
            </label>
            <Input
              id="new-proj-desc"
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional project notes..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="new-proj-unit" className="text-sm font-medium">
                Default Unit
              </label>
              <select
                id="new-proj-unit"
                name="unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as MeasurementUnit)}
                className="h-9 w-full rounded-md border bg-background px-2.5 text-sm"
              >
                <option value="m">Meters (m)</option>
                <option value="cm">Centimeters (cm)</option>
                <option value="ft">Feet (ft)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-proj-tpl" className="text-sm font-medium">
                Starting Layout
              </label>
              <select
                id="new-proj-tpl"
                name="templateId"
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="h-9 w-full rounded-md border bg-background px-2.5 text-sm"
              >
                <option value="">Blank Canvas</option>
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.areaSqM} m²)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create & Open Editor"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
