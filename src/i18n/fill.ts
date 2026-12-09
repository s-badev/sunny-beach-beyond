// Fills {name} placeholders in a copy string, e.g. fill(text('saved.count'), { n: 3 }).
export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in values ? String(values[name]) : match))
}
