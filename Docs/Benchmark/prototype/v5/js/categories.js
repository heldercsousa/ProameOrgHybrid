// Document categories: sample list and naming rules. Stands in for the API's category service
// (in the real database the name is unique through a case- and accent-insensitive PostgreSQL index).

/** Documents saved before categories existed belong here. */
export const DEFAULT_CATEGORY_ID = 'editais';

export const seedCategories = () => [
  { id: DEFAULT_CATEGORY_ID, name: 'Editais' },
  { id: 'termos', name: 'Termos de parceria' },
  { id: 'institucional', name: 'Institucional' },
  { id: 'contas', name: 'Prestação de contas' },
];

export const cleanCategoryName = (name) => String(name ?? '').replace(/\s+/g, ' ').trim();

/** Equal ignoring case and accents. */
const collator = new Intl.Collator('pt-BR', { sensitivity: 'base' });

/** pt-BR error for a new or renamed category, or null. `ownId` lets a category keep its own name. */
export function categoryNameError(name, categories, ownId) {
  const clean = cleanCategoryName(name);
  if (!clean) return 'Escreva o nome da categoria.';
  const taken = categories.some((c) => c.id !== ownId && collator.compare(cleanCategoryName(c.name), clean) === 0);
  return taken ? 'Já existe uma categoria com esse nome' : null;
}
