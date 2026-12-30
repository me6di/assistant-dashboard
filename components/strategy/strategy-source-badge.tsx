import {
  strategySourceTone,
  strategySourceTypeLabels,
  type StrategySourceType,
} from "@/lib/strategy-module-framework";

export function StrategySourceBadge({ sourceType }: { sourceType: StrategySourceType }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${strategySourceTone(sourceType)}`}
    >
      {strategySourceTypeLabels[sourceType]}
    </span>
  );
}

export function StrategySourceLinks({ urls }: { urls: string[] }) {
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
