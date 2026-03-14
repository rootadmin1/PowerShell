import { clsx } from 'clsx';
import type { JobOutput } from '../../types';

const LEVEL_CLASSES: Record<JobOutput['level'], string> = {
  Info:    'text-gray-300',
  Verbose: 'text-gray-500',
  Warning: 'text-yellow-400',
  Error:   'text-red-400',
};

interface Props {
  output: JobOutput[];
}

export function JobOutputLog({ output }: Props) {
  return (
    <div className="rounded-lg bg-gray-950 p-4 font-mono text-xs leading-relaxed overflow-auto max-h-64">
      {output.length === 0 ? (
        <span className="text-gray-600 italic">No output yet...</span>
      ) : (
        output.map((line, i) => (
          <div key={i} className="flex gap-3">
            <span className="shrink-0 text-gray-600">
              {new Date(line.timestamp).toLocaleTimeString()}
            </span>
            <span className={clsx('shrink-0 w-14', LEVEL_CLASSES[line.level])}>
              [{line.level}]
            </span>
            <span className="text-gray-200">{line.message}</span>
          </div>
        ))
      )}
    </div>
  );
}
