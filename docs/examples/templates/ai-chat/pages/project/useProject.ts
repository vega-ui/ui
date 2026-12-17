import { useEffect, useRef, useState } from 'react';
import { knowledgeLimit, type Api, type KnowledgeFile, type ProjectDetails } from '../../data';

type Load = { status: 'loading' } | { status: 'error' } | { status: 'ready', details: ProjectDetails };

let uploadSequence = 0;

const toKnowledgeFile = (file: File): KnowledgeFile => {
  uploadSequence += 1;
  const tooLarge = file.size > knowledgeLimit;

  return {
    id: `upload-${uploadSequence}`,
    name: file.name,
    size: file.size,
    type: file.type,
    status: tooLarge ? 'failed' : 'uploading',
    progress: 0,
    error: tooLarge ? 'Larger than 20 MB. Split it or compress it first.' : undefined,
    file,
  };
};

const advance = (file: KnowledgeFile): KnowledgeFile => {
  if (file.status !== 'uploading' || file.progress >= 100) return file;

  return { ...file, progress: Math.min(100, file.progress + 9 + (file.name.length % 7)) };
};

export const useProject = (api: Api, projectId: string) => {
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const requested = useRef(new Set<string>());
  const retried = useRef(new Set<string>());
  const files = load.status === 'ready' ? load.details.files : [];
  const uploading = files.some((file) => file.status === 'uploading' && file.progress < 100);

  useEffect(() => {
    let active = true;
    api.loadProject(projectId).then(
      (details) => {
        if (active) setLoad({ status: 'ready', details });
      },
      () => {
        if (active) setLoad({ status: 'error' });
      },
    );

    return () => {
      active = false;
    };
  }, [api, projectId]);

  const updateFiles = (update: (current: KnowledgeFile[]) => KnowledgeFile[]) => {
    setLoad((current) => {
      if (current.status !== 'ready') return current;

      return { status: 'ready', details: { ...current.details, files: update(current.details.files) } };
    });
  };

  const setFile = (id: string, patch: Partial<KnowledgeFile>) => {
    updateFiles((current) => current.map((file) => (file.id === id ? { ...file, ...patch } : file)));
  };

  useEffect(() => {
    if (!uploading) return;

    const timer = window.setInterval(() => {
      setLoad((current) => {
        if (current.status !== 'ready') return current;

        return { status: 'ready', details: { ...current.details, files: current.details.files.map(advance) } };
      });
    }, 220);

    return () => window.clearInterval(timer);
  }, [uploading]);

  useEffect(() => {
    for (const file of files) {
      if (file.status !== 'uploading' || file.progress < 100 || requested.current.has(file.id)) continue;

      requested.current.add(file.id);
      api.upload(retried.current.has(file.id)).then(
        () => setFile(file.id, { status: 'ready' }),
        () => setFile(file.id, { status: 'failed', error: 'Upload failed. Check your connection and try again.' }),
      );
    }
  });

  const retryLoad = () => {
    setLoad({ status: 'loading' });
    api.loadProject(projectId, true).then((details) => setLoad({ status: 'ready', details }), () => setLoad({ status: 'error' }));
  };

  const saveInstructions = (instructions: string, onSaved: () => void) => {
    setSaving(true);
    api.saveInstructions(instructions, saveFailed).then(
      (saved) => {
        setSaving(false);
        setSaveFailed(false);
        setLoad((current) => (current.status === 'ready' ? { status: 'ready', details: { ...current.details, instructions: saved } } : current));
        onSaved();
      },
      () => {
        setSaving(false);
        setSaveFailed(true);
      },
    );
  };

  const addFiles = (added: readonly File[]) => {
    if (added.length === 0) return;

    updateFiles((current) => [...added.map(toKnowledgeFile), ...current]);
  };

  const retryFile = (id: string) => {
    retried.current.add(id);
    requested.current.delete(id);
    setFile(id, { status: 'uploading', progress: 0, error: undefined });
  };

  const removeFile = (id: string) => {
    updateFiles((current) => current.filter((file) => file.id !== id));
  };

  const restoreFile = (file: KnowledgeFile, index: number) => {
    updateFiles((current) => [...current.slice(0, index), file, ...current.slice(index)]);
  };

  return { load, saving, saveFailed, retryLoad, saveInstructions, addFiles, retryFile, removeFile, restoreFile };
};
