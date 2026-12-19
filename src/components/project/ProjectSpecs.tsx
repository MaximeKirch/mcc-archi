import type { ProjectLabels } from "#/config/labels.ts";

interface ProjectSpecsProps {
  localisation: string;
  infos?: { cle: string; valeur: string }[] | false;
  labels: ProjectLabels;
  className?: string;
}

export function ProjectSpecs({ localisation, infos, labels, className = "" }: ProjectSpecsProps) {
  const rows = [
    { label: labels.localisation, value: localisation, dd: "font-light italic text-neutral-600 text-right" },
    // Rows missing a key or a value are skipped.
    ...(Array.isArray(infos) ? infos : [])
      .filter((r) => r.cle?.trim() && r.valeur?.trim())
      .map((r) => ({ label: r.cle.trim(), value: r.valeur.trim(), dd: "font-light italic text-neutral-600 text-right" })),
  ].filter((row) => row !== null);

  return (
    <div className={`bg-white border border-line-kaki rounded-sm p-8 space-y-6 lg:sticky lg:top-28 shadow-sm ${className}`}>
      <h3 className="text-xs font-mono uppercase tracking-widest text-neutral-400 border-b border-line-kaki pb-3">
        {labels.fiche_technique}
      </h3>
      <dl className="space-y-4 text-sm font-light">
        {rows.map((row, i) => (
          <div
            key={`${i}-${row.label}`}
            className={`flex justify-between items-baseline pb-2 ${i < rows.length - 1 ? "border-b border-line-kaki" : ""}`}
          >
            <dt className="text-neutral-400">{row.label}</dt>
            <dd className={row.dd}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
