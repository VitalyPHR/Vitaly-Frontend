import { useState, useRef, type FormEvent, type ChangeEvent } from 'react';
import { Upload, FileUp, X } from 'lucide-react';

import { Modal } from '@/components/ui/Modal';
import {
  inputClass,
  labelClass,
  errorClass,
  buttonRowClass,
  secondaryButtonClass,
  primaryButtonClass,
} from '@/components/ui/formStyles';
import { useUploadDocument } from '@/hooks/useDocuments';
import type { DocumentType, MedicalDocument } from '@/types';

interface DocumentUploadModalProps {
  profileId: string;
  onClose: () => void;
  onUploaded?: (doc: MedicalDocument) => void; 
  defaultDocumentType?: DocumentType;   
}

const MAX_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB
const ACCEPTED = 'application/pdf,image/*';

const TYPE_OPTIONS: { value: DocumentType; label: string }[] = [
  { value: 'RECEITA_MEDICA', label: 'Receita médica' },
  { value: 'EXAME_LABORATORIAL', label: 'Exame laboratorial' },
  { value: 'CARTEIRA_VACINACAO', label: 'Carteira de vacinação' },
  { value: 'OUTRO', label: 'Outro' },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentUploadModal({
  profileId,
  onClose,
  onUploaded,
  defaultDocumentType = 'RECEITA_MEDICA',
}: DocumentUploadModalProps) {
  const uploadMutation = useUploadDocument(profileId);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [documentType, setDocumentType] = useState<DocumentType>(defaultDocumentType);
  const [documentDate, setDocumentDate] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [institution, setInstitution] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setError(null);

    if (!f) {
      setFile(null);
      return;
    }

    if (f.size > MAX_SIZE_BYTES) {
      setError(`Arquivo muito grande (${formatFileSize(f.size)}). Máximo: 20 MB.`);
      return;
    }

    const isPdf = f.type === 'application/pdf';
    const isImage = f.type.startsWith('image/');
    if (!isPdf && !isImage) {
      setError('Formato inválido. Envie PDF ou imagem.');
      return;
    }

    setFile(f);
    if (!title.trim()) {
      // Auto-preenche com o nome sem extensão
      setTitle(f.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!file) {
      setError('Selecione um arquivo.');
      return;
    }
    if (!title.trim()) {
      setError('Informe um título.');
      return;
    }

    try {
      const created = await uploadMutation.mutateAsync({
        profile: profileId,
        document_type: documentType,
        title: title.trim(),
        file,
        document_date: documentDate || null,
        issuing_doctor_name: doctorName.trim() || null,
        issuing_institution: institution.trim() || null,
      });
      onUploaded?.(created);
      onClose();
    } catch (err: unknown) {
      const data = (err as { response?: { data?: Record<string, unknown> } })
        ?.response?.data;
      let msg = 'Erro ao enviar. Verifique o arquivo.';
      if (data && typeof data === 'object') {
        const firstKey = Object.keys(data)[0];
        const v = data[firstKey];
        msg = Array.isArray(v) ? String(v[0]) : String(v);
      }
      setError(msg);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Enviar documento"
      description="PDF ou imagem · máx. 20 MB"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* File picker */}
        <div>
          <label className={labelClass}>Arquivo *</label>
          {file ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-vitaly-border)] bg-[var(--color-vitaly-light)] px-4 py-3">
              <div className="flex min-w-0 items-center gap-2">
                <FileUp className="h-4 w-4 shrink-0 text-[var(--color-vitaly-primary)]" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--color-vitaly-dark)]">
                    {file.name}
                  </p>
                  <p className="text-xs text-[var(--color-vitaly-dark)]/70">
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                aria-label="Remover arquivo"
                className="shrink-0 rounded-lg p-1 text-[var(--color-vitaly-primary)] hover:bg-white/60"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-4 py-8 text-center transition hover:border-[var(--color-vitaly-border)] hover:bg-[var(--color-vitaly-light)]/40"
            >
              <Upload className="h-6 w-6 text-[var(--color-vitaly-primary)]" />
              <span className="text-sm font-semibold text-[var(--color-text-main)]">
                Escolher arquivo
              </span>
              <span className="text-xs text-[var(--color-text-muted)]">
                PDF ou imagem
              </span>
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <div>
          <label htmlFor="doc_title" className={labelClass}>
            Título *
          </label>
          <input
            id="doc_title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Hemograma completo"
            className={inputClass}
            required
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="doc_type" className={labelClass}>
              Tipo *
            </label>
            <select
              id="doc_type"
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value as DocumentType)}
              className={inputClass}
            >
              {TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="doc_date" className={labelClass}>
              Data do documento
            </label>
            <input
              id="doc_date"
              type="date"
              value={documentDate}
              onChange={(e) => setDocumentDate(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="doc_doctor" className={labelClass}>
              Médico
            </label>
            <input
              id="doc_doctor"
              type="text"
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              placeholder="Dr(a). Nome"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="doc_institution" className={labelClass}>
              Instituição
            </label>
            <input
              id="doc_institution"
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Clínica, laboratório…"
              className={inputClass}
            />
          </div>
        </div>

        {error && <div className={errorClass}>{error}</div>}

        <div className={buttonRowClass}>
          <button
            type="button"
            onClick={onClose}
            className={secondaryButtonClass}
            disabled={uploadMutation.isPending}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className={primaryButtonClass}
            disabled={uploadMutation.isPending}
          >
            {uploadMutation.isPending ? 'Enviando…' : 'Enviar documento'}
          </button>
        </div>
      </form>
    </Modal>
  );
}