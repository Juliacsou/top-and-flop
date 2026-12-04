import React, { useState } from 'react';
import { X, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import {
  clearSupabaseOverride,
  getSupabaseConfig,
  saveSupabaseOverride,
} from '../../lib/supabase';
import type { StorageBackendMode } from '../../services/repository';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  backendMode: StorageBackendMode;
  onReconnected: () => Promise<void>;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({
  isOpen,
  onClose,
  backendMode,
  onReconnected,
}) => {
  const existing = getSupabaseConfig();
  const [url, setUrl] = useState(existing?.url ?? '');
  const [anonKey, setAnonKey] = useState(existing?.anonKey ?? '');
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !anonKey.trim()) {
      setFeedback({ ok: false, msg: 'Preencha a URL do projeto e a Anon Key.' });
      return;
    }
    setTesting(true);
    setFeedback(null);
    saveSupabaseOverride(url, anonKey);
    await onReconnected();
    setTesting(false);
    setFeedback({
      ok: true,
      msg: 'Credenciais salvas! Verifique o selo no topo para confirmar se a tabela themes já foi criada no Supabase.',
    });
  };

  const handleDisconnect = async () => {
    clearSupabaseOverride();
    setUrl('');
    setAnonKey('');
    setFeedback({ ok: true, msg: 'Conexão local limpa. Usando armazenamento local do navegador.' });
    await onReconnected();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(12, 21, 56, 0.72)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 100,
      }}
      onClick={onClose}
    >
      <div
        className="sticker-card-ink anim-pop"
        style={{
          width: '100%',
          maxWidth: 540,
          padding: 24,
          background: '#FFFFFF',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <h2 className="title-impact" style={{ margin: 0, fontSize: '1.35rem', color: '#0131CD' }}>
            Conexão Supabase
          </h2>
          <button
            type="button"
            className="doodle-btn doodle-btn-white doodle-btn-sm"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            border: '2.5px solid #0C1538',
            background: backendMode === 'supabase' ? '#E9FFAD' : '#FFF8D6',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontWeight: 700,
            fontSize: '0.92rem',
          }}
        >
          {backendMode === 'supabase' ? (
            <>
              <CheckCircle2 size={18} color="#0131CD" />
              <span>Conectado ao Supabase! Partidas, jogadores e temas salvos na nuvem.</span>
            </>
          ) : (
            <>
              <AlertCircle size={18} color="#0C1538" />
              <span>
                Rodando em modo local. Cole sua URL e Anon Key abaixo (e rode{' '}
                <code>supabase/migrations/001_init.sql</code> no SQL Editor do Supabase).
              </span>
            </>
          )}
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontWeight: 700 }}>
            <span>Supabase Project URL</span>
            <input
              type="url"
              className="doodle-input"
              placeholder="https://xyzcompany.supabase.co"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontWeight: 700 }}>
            <span>Supabase Anon / Publishable Key</span>
            <input
              type="text"
              className="doodle-input"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
            />
          </label>

          {feedback && (
            <p
              style={{
                margin: 0,
                padding: '8px 12px',
                borderRadius: 10,
                background: feedback.ok ? '#E7EEFC' : '#FFE5EA',
                border: '2px solid #0C1538',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              {feedback.msg}
            </p>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6, flexWrap: 'wrap' }}>
            {existing && (
              <button
                type="button"
                className="doodle-btn doodle-btn-white doodle-btn-sm"
                onClick={handleDisconnect}
              >
                <Trash2 size={15} />
                Limpar
              </button>
            )}
            <button
              type="submit"
              className="doodle-btn doodle-btn-lime"
              disabled={testing}
            >
              {testing ? 'Conectando...' : 'Salvar e Conectar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
