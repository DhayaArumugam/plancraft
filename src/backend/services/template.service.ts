import { connectToDatabase } from "@/backend/config/database";
import { getDevStore } from "@/backend/config/dev-store";
import { SEED_TEMPLATES } from "@/backend/config/seed-templates";
import { TemplateModel, type TemplateDocument } from "@/backend/models/Template";
import type { TemplateDTO } from "@/shared/types/project";

type TemplateCategory = TemplateDTO["category"];
const VALID_CATEGORIES = new Set<string>(["apartment", "studio", "villa", "office"]);

export async function listTemplates(category?: string): Promise<TemplateDTO[]> {
  const db = await connectToDatabase();
  const validCategory =
    category && VALID_CATEGORIES.has(category)
      ? (category as TemplateCategory)
      : undefined;

  if (db) {
    const count = await TemplateModel.countDocuments();
    if (count === 0) {
      await TemplateModel.insertMany(
        SEED_TEMPLATES.map((t) => ({
          slug: t.slug,
          name: t.name,
          description: t.description,
          category: t.category,
          areaSqM: t.areaSqM,
          roomsSummary: t.roomsSummary,
          floorPlan: t.floorPlan,
        }))
      );
    }

    const docs: TemplateDocument[] = validCategory
      ? await TemplateModel.find({ category: validCategory }).sort({ areaSqM: 1 })
      : await TemplateModel.find({}).sort({ areaSqM: 1 });

    return docs.map((d) => ({
      id: String(d._id),
      slug: d.slug,
      name: d.name,
      description: d.description,
      category: d.category,
      areaSqM: d.areaSqM,
      roomsSummary: d.roomsSummary,
      floorPlan: d.floorPlan,
    }));
  }

  const store = getDevStore();
  if (validCategory) {
    return store.templates.filter((t) => t.category === validCategory);
  }
  return store.templates;
}

export async function getTemplateByIdOrSlug(
  idOrSlug: string
): Promise<TemplateDTO | null> {
  const templates = await listTemplates();
  return (
    templates.find((t) => t.id === idOrSlug || t.slug === idOrSlug) ?? null
  );
}
