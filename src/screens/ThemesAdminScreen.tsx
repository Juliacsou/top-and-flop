import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, Check, X, Edit3 } from 'lucide-react';
import { THEME_CATEGORIES } from '../data/seedThemes';
import type { ThemeItem } from '../types/game';

interface ThemesAdminScreenProps {
  themes: ThemeItem[];
  onCreateTheme: (title: string, category: string) => Promise<void>;
  onUpdateTheme: (
    id: string,
    patch: Partial<Pick<ThemeItem, 'title' | 'category' | 'isActive'>>
  ) => Promise<void>;
  onDeleteTheme: (id: string) => Promise<void>;
  onBack: () => void;
}

export const ThemesAdminScreen: React.FC<ThemesAdminScreenProps> = ({
  themes,
  onCreateTheme,
  onUpdateTheme,
  onDeleteTheme,
  onBack,
}) => {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<string>('ALL');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<string>(THEME_CATEGORIES[0]);
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return themes.filter((t) => {
      if (filterCat !== 'ALL' && t.category !== filterCat) return false;
      if (q && !t.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [themes, search, filterCat]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      await onCreateTheme(newTitle, newCategory);
      setNewTitle('');
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (t: ThemeItem) => {
    setEditingId(t.id);
    setEditingTitle(t.title);
  };

  const saveEdit = async (id: string) => {
    if (!editingTitle.trim()) return;
    await onUpdateTheme(id, { title: editingTitle });
    setEditingId(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <span className="highlight-marker" style={{ fontWeight: 800, fontSize: '0.82rem' }}>
            BANCO DE TEMAS
          </span>
          <h1 className="title-impact" style={{ margin: '8px 0 4px', fontSize: '1.9rem', color: '#0131CD' }}>
            Gerenciar Temas ({themes.filter((t) => t.isActive).length} ativos)
          </h1>
        </div>
        <button type="button" className="doodle-btn doodle-btn-white doodle-btn-sm" onClick={onBack}>
          Voltar
        </button>
      </div>

      {/* Criar novo tema */}
      <form
        onSubmit={handleAdd}
        className="sticker-card"
        style={{
          padding: 16,
          background: '#FCFDF7',
          display: 'flex',
          gap: 10,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <input
          type="text"
          className="doodle-input"
          style={{ flex: '2 1 240px' }}
          placeholder="Novo tema (ex: Piores desculpas pra faltar no trabalho)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <select
          className="doodle-select"
          style={{ flex: '1 1 180px' }}
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        >
          {THEME_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="doodle-btn doodle-btn-lime"
          disabled={creating || !newTitle.trim()}
        >
          <Plus size={18} />
          Adicionar Tema
        </button>
      </form>

      {/* Busca e filtros */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search
            size={17}
            color="#4B587C"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="doodle-input"
            style={{ width: '100%', paddingLeft: 38 }}
            placeholder="Buscar tema..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`doodle-btn doodle-btn-sm ${
              filterCat === 'ALL' ? 'doodle-btn-blue' : 'doodle-btn-white'
            }`}
            onClick={() => setFilterCat('ALL')}
          >
            Todos ({themes.length})
          </button>
          {THEME_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`doodle-btn doodle-btn-sm ${
                filterCat === c ? 'doodle-btn-blue' : 'doodle-btn-white'
              }`}
              onClick={() => setFilterCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de temas */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 460, overflowY: 'auto', paddingRight: 4 }}>
        {filtered.map((t) => (
          <div
            key={t.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '10px 14px',
              borderRadius: 12,
              border: '2.5px solid #0C1538',
              background: t.isActive ? '#FFFFFF' : '#F2F4F8',
              opacity: t.isActive ? 1 : 0.65,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ flex: '1 1 260px', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span
                style={{
                  background: '#E7EEFC',
                  color: '#0131CD',
                  border: '1.5px solid #0131CD',
                  borderRadius: 999,
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  padding: '2px 9px',
                }}
              >
                {t.category}
              </span>

              {editingId === t.id ? (
                <div style={{ display: 'flex', gap: 6, flex: 1 }}>
                  <input
                    type="text"
                    className="doodle-input"
                    style={{ flex: 1, padding: '6px 10px' }}
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                  />
                  <button
                    type="button"
                    className="doodle-btn doodle-btn-lime doodle-btn-sm"
                    onClick={() => saveEdit(t.id)}
                  >
                    <Check size={14} />
                  </button>
                  <button
                    type="button"
                    className="doodle-btn doodle-btn-white doodle-btn-sm"
                    onClick={() => setEditingId(null)}
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <span style={{ fontWeight: 700, fontSize: '0.98rem' }}>{t.title}</span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className={`doodle-btn doodle-btn-sm ${
                  t.isActive ? 'doodle-btn-lime' : 'doodle-btn-white'
                }`}
                onClick={() => onUpdateTheme(t.id, { isActive: !t.isActive })}
              >
                {t.isActive ? 'Ativo' : 'Pausado'}
              </button>

              {editingId !== t.id && (
                <button
                  type="button"
                  className="doodle-btn doodle-btn-white doodle-btn-sm"
                  onClick={() => startEdit(t)}
                  aria-label="Editar tema"
                >
                  <Edit3 size={14} />
                </button>
              )}

              <button
                type="button"
                className="doodle-btn doodle-btn-red doodle-btn-sm"
                onClick={() => onDeleteTheme(t.id)}
                aria-label="Remover tema"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
