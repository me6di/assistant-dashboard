import {
  pestelSourceTone,
  pestelSourceTypeLabels,
  type PestelSourceType,
} from "@/lib/strategy-frameworks";

export function PestelSourceBadge({ sourceType }: { sourceType: PestelSourceType }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${pestelSourceTone(sourceType)}`}
    >
      {pestelSourceTypeLabels[sourceType]}
    </span>
  );
}

export function PestelSourceLinks({ urls }: { urls: string[] }) {
  if (urls.length === 0) return null;

  return (
    <ul className="mt-1 flex flex-col gap-1">
      {urls.map((url) => (
        <li key={url}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium leading-label text-primary underline-offset-2 hover:underline"
          >
            {url}
          </a>
        </li>
      ))}
    </ul>
  );
}
