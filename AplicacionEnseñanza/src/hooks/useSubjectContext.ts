// @use(kind)
// @kind(hook)
import { useState, useEffect } from 'react';
import sqlContext from '../data/knowledge/subjects/sql.md?raw';
import rustContext from '../data/knowledge/subjects/rust.md?raw';

export type SubjectId = 'sql' | 'rust';

export const useSubjectContext = (subjectId: SubjectId | undefined) => {
  const [context, setContext] = useState<string>('');

  useEffect(() => {
    if (!subjectId) {
      setContext('');
      return;
    }

    switch (subjectId) {
      case 'sql':
        setContext(sqlContext);
        break;
      case 'rust':
        setContext(rustContext);
        break;
      default:
        setContext('No context available for this subject.');
    }
  }, [subjectId]);

  return { context };
};
