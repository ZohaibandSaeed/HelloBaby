import { useState } from 'react';
import {
  BookOpen,
  Upload,
  RefreshCw,
  FileText,
  Trash2,
  CheckCircle2,
  Database,
} from 'lucide-react';
import Topbar from '../components/Topbar';

const initialPapers = [
  {
    id: 1,
    title: 'WHO Maternal Care Guidelines v4.2',
    category: 'Obstetrics',
    size: '4.8 MB',
    chunks: 412,
    updated: '2h ago',
    status: 'Indexed',
  },
  {
    id: 2,
    title: 'Williams Obstetrics (26th Edition Summary)',
    category: 'Clinical Reference',
    size: '18.4 MB',
    chunks: 1280,
    updated: '2d ago',
    status: 'Indexed',
  },
  {
    id: 3,
    title: 'Preeclampsia & Gestational Diabetes Protocol',
    category: 'High-Risk OB',
    size: '2.6 MB',
    chunks: 194,
    updated: '5d ago',
    status: 'Indexed',
  },
  {
    id: 4,
    title: 'Pakistan Maternal Nutrition & Anemia Handbook',
    category: 'Nutrition',
    size: '3.1 MB',
    chunks: 248,
    updated: '1w ago',
    status: 'Pending Re-index',
  },
];

export default function RagKnowledgeBase() {
  const [papers, setPapers] = useState(initialPapers);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Obstetrics');
  const [fileName, setFileName] = useState('');
  const [isReindexing, setIsReindexing] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleUpload = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newPaper = {
      id: Date.now(),
      title: title.trim(),
      category,
      size: fileName ? '3.4 MB' : '2.1 MB',
      chunks: Math.floor(Math.random() * 250) + 100,
      updated: 'Just now',
      status: 'Pending Re-index',
    };
    setPapers((prev) => [newPaper, ...prev]);
    setTitle('');
    setFileName('');
    showToast(`"${newPaper.title}" uploaded. Click Re-index Vector DB to sync.`);
  };

  const handleReindexAll = () => {
    setIsReindexing(true);
    setTimeout(() => {
      setPapers((prev) =>
        prev.map((p) => ({ ...p, status: 'Indexed', updated: 'Just now' }))
      );
      setIsReindexing(false);
      showToast('Vector database re-indexed successfully across all documents.');
    }, 1200);
  };

  const deletePaper = (id) => {
    const target = papers.find((p) => p.id === id);
    setPapers((prev) => prev.filter((p) => p.id !== id));
    showToast(`Removed "${target.title}" from knowledge base.`);
  };

  const totalChunks = papers.reduce((sum, p) => sum + p.chunks, 0);
  const pendingCount = papers.filter((p) => p.status !== 'Indexed').length;

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Topbar
        title="RAG Knowledge Base"
        subtitle="Upload verified medical PDFs and re-index the AI chatbot vector database "
      />

      <main className="p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-hb-indigo text-white text-sm px-4 py-3 rounded-xl shadow-lg">
            {toast}
          </div>
        )}

        {/* Top Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">Papers Indexed</p>
              <p className="text-2xl font-bold text-hb-text mt-1">{papers.length}</p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-hb-indigoSoft text-hb-indigo flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">Vector Embeddings (Chunks)</p>
              <p className="text-2xl font-bold text-hb-text mt-1">
                {totalChunks.toLocaleString()}
              </p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-hb-indigoSoft text-hb-indigo flex items-center justify-center">
              <Database className="w-5 h-5" />
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">Pending Re-index</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">{pendingCount}</p>
            </div>
            <button
              onClick={handleReindexAll}
              disabled={isReindexing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-hb-indigo text-white text-xs font-semibold hover:bg-hb-indigoDark disabled:opacity-60 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isReindexing ? 'animate-spin' : ''}`} />
              {isReindexing ? 'Syncing...' : 'Re-index All'}
            </button>
          </div>
        </section>

        {/* Upload Form + Papers Table */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload Medical PDF Form */}
          <form
            onSubmit={handleUpload}
            className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs space-y-4 h-fit"
          >
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-hb-roseSoft text-hb-maroon flex items-center justify-center">
                <Upload className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-bold text-hb-text text-sm">Upload Medical PDF</h4>
                <p className="text-xs text-hb-muted">Add verified books or guidelines</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-hb-muted mb-1">
                Document Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., WHO Postpartum Care 2026"
                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl bg-hb-bg focus:outline-none focus:border-hb-indigo"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-hb-muted mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl bg-hb-bg focus:outline-none focus:border-hb-indigo"
              >
                <option>Obstetrics</option>
                <option>High-Risk OB</option>
                <option>Clinical Reference</option>
                <option>Nutrition</option>
                <option>Pediatrics</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-hb-muted mb-1">
                Select PDF File
              </label>
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                className="w-full text-xs text-hb-muted file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-hb-indigoSoft file:text-hb-indigo hover:file:bg-indigo-100"
              />
              {fileName && (
                <p className="text-[11px] text-emerald-700 mt-1">Selected: {fileName}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-hb-indigo text-white text-sm font-semibold hover:bg-hb-indigoDark transition cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Add to Knowledge Base
            </button>
          </form>

          {/* Indexed Documents Table */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
            <div className="mb-4">
              <h4 className="font-bold text-hb-text">Medical Knowledge Base Repository</h4>
              <p className="text-xs text-hb-muted">
                Documents currently used by the LangChain RAG chatbot
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-xs font-medium text-hb-muted">
                    <th className="py-3 pr-4">Document</th>
                    <th className="py-3 px-4">Chunks</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {papers.map((p) => (
                    <tr key={p.id} className="hover:bg-hb-bg/60 transition">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-hb-text flex items-center gap-2">
                          <FileText className="w-4 h-4 text-hb-indigo shrink-0" />
                          {p.title}
                        </p>
                        <p className="text-xs text-hb-muted pl-6">
                          {p.category} · {p.size} · Updated {p.updated}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-hb-text">
                        {p.chunks.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            p.status === 'Indexed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {p.status === 'Indexed' && <CheckCircle2 className="w-3 h-3" />}
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <button
                          onClick={() => deletePaper(p.id)}
                          title="Delete Document"
                          className="p-1.5 rounded-lg text-hb-muted hover:text-hb-sos hover:bg-hb-roseSoft transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}