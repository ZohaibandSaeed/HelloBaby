import { useState } from 'react';
import {
  ShieldCheck,
  FileText,
  CheckCircle2,
  XCircle,
  ClipboardList,
  Plus,
  Trash2,
  Eye,
  X,
} from 'lucide-react';
import Topbar from '../components/Topbar';

const initialDoctors = [
  {
    id: 1,
    name: 'Dr. Sanaullah Khan',
    city: 'Lahore',
    specialty: 'OB/GYN',
    pmc: 'PMC-48291',
    experience: '9 Years',
    examScore: '92%',
    submitted: '2h ago',
    status: 'Pending',
    docs: ['MBBS Degree.pdf', 'FCPS Gynecology.pdf', 'PMC License.pdf'],
  },
  {
    id: 2,
    name: 'Dr. Mehwish Raza',
    city: 'Karachi',
    specialty: 'Pediatrician',
    pmc: 'PMC-51904',
    experience: '6 Years',
    examScore: '88%',
    submitted: '5h ago',
    status: 'Pending',
    docs: ['MBBS Degree.pdf', 'DCH Diploma.pdf', 'PMC License.pdf'],
  },
  {
    id: 3,
    name: 'Dr. Bilal Qureshi',
    city: 'Islamabad',
    specialty: 'Maternal-Fetal',
    pmc: 'PMC-44120',
    experience: '11 Years',
    examScore: '95%',
    submitted: '1d ago',
    status: 'Pending',
    docs: ['MBBS Degree.pdf', 'PMC License.pdf'],
  },
  {
    id: 4,
    name: 'Dr. Hina Farooq',
    city: 'Rawalpindi',
    specialty: 'Neonatologist',
    pmc: 'PMC-53018',
    experience: '7 Years',
    examScore: '84%',
    submitted: '1d ago',
    status: 'Pending',
    docs: ['MBBS Degree.pdf', 'FCPS Pediatrics.pdf', 'PMC License.pdf'],
  },
];

const initialQuestions = [
  {
    id: 1,
    question: 'At what gestational blood pressure threshold is Preeclampsia typically suspected?',
    category: 'High-Risk OB',
    options: ['120/80 mmHg', '130/85 mmHg', '140/90 mmHg', '160/110 mmHg'],
    correct: '140/90 mmHg',
  },
  {
    id: 2,
    question: 'Which screening test is standard between weeks 24 and 28 for Gestational Diabetes?',
    category: 'Diagnostics',
    options: ['CBC', 'OGTT (Oral Glucose Tolerance Test)', 'Thyroid Panel', 'Rubella Titer'],
    correct: 'OGTT (Oral Glucose Tolerance Test)',
  },
  {
    id: 3,
    question: 'What is the recommended minimum daily folic acid supplementation during early pregnancy?',
    category: 'Nutrition',
    options: ['100 mcg', '200 mcg', '400 mcg', '1000 mcg'],
    correct: '400 mcg',
  },
];

export default function DoctorVerification() {
  const [activeTab, setActiveTab] = useState('queue');
  const [doctors, setDoctors] = useState(initialDoctors);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [questions, setQuestions] = useState(initialQuestions);
  const [newQuestion, setNewQuestion] = useState('');
  const [newCategory, setNewCategory] = useState('High-Risk OB');
  const [newCorrect, setNewCorrect] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const updateStatus = (id, status) => {
    const doc = doctors.find((d) => d.id === id);
    setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
    if (selectedDoc?.id === id) setSelectedDoc({ ...doc, status });
    showToast(`${doc.name} marked as ${status}.`);
  };

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newCorrect.trim()) return;
    setQuestions((prev) => [
      {
        id: Date.now(),
        question: newQuestion.trim(),
        category: newCategory,
        options: [newCorrect.trim(), 'Option B', 'Option C', 'Option D'],
        correct: newCorrect.trim(),
      },
      ...prev,
    ]);
    setNewQuestion('');
    setNewCorrect('');
    showToast('New verification question added to Question Bank.');
  };

  const deleteQuestion = (id) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    showToast('Question removed from bank.');
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Topbar
        title="Doctor Verification"
        subtitle="Inspect PMC credentials, approve physicians, and manage exam questions "
      />

      <main className="p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-hb-indigo text-white text-sm px-4 py-3 rounded-xl shadow-lg">
            {toast}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-white border border-gray-200 p-1.5 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('queue')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              activeTab === 'queue'
                ? 'bg-hb-indigo text-white'
                : 'text-hb-muted hover:text-hb-text'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Verification Queue ({doctors.filter((d) => d.status === 'Pending').length})
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              activeTab === 'questions'
                ? 'bg-hb-indigo text-white'
                : 'text-hb-muted hover:text-hb-text'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            Exam Question Bank ({questions.length})
          </button>
        </div>

        {/* TAB 1: Verification Queue (US-3) */}
        {activeTab === 'queue' && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-xs font-medium text-hb-muted">
                    <th className="py-3 pr-4">Physician</th>
                    <th className="py-3 px-4">PMC & Experience</th>
                    <th className="py-3 px-4">Test Score</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {doctors.map((doc) => (
                    <tr key={doc.id} className="hover:bg-hb-bg/60 transition">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-hb-text">{doc.name}</p>
                        <p className="text-xs text-hb-muted">
                          {doc.specialty} · {doc.city} · {doc.submitted}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-medium text-hb-text">{doc.pmc}</p>
                        <p className="text-xs text-hb-muted">{doc.experience}</p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-hb-indigoSoft text-hb-indigo">
                          {doc.examScore}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                            doc.status === 'Approved'
                              ? 'bg-emerald-50 text-emerald-700'
                              : doc.status === 'Rejected'
                              ? 'bg-hb-roseSoft text-hb-sos'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {doc.status}
                        </span>
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => setSelectedDoc(doc)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-hb-text hover:bg-gray-50 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Inspect
                          </button>
                          {doc.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => updateStatus(doc.id, 'Approved')}
                                className="px-3 py-1.5 rounded-lg bg-hb-indigo text-white text-xs font-semibold hover:bg-hb-indigoDark cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => updateStatus(doc.id, 'Rejected')}
                                className="px-3 py-1.5 rounded-lg bg-hb-roseSoft text-hb-maroon text-xs font-semibold hover:bg-red-100 cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: Question Bank Manager (US-68) */}
        {activeTab === 'questions' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Add Question Form */}
            <form
              onSubmit={handleAddQuestion}
              className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs space-y-4 h-fit"
            >
              <h4 className="font-bold text-hb-text flex items-center gap-2">
                <Plus className="w-4 h-4 text-hb-indigo" />
                Add Exam Question
              </h4>

              <div>
                <label className="block text-xs font-medium text-hb-muted mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-hb-bg focus:outline-none focus:border-hb-indigo"
                >
                  <option>High-Risk OB</option>
                  <option>Diagnostics</option>
                  <option>Nutrition</option>
                  <option>Emergency Triage</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-hb-muted mb-1">
                  Question Prompt
                </label>
                <textarea
                  rows={3}
                  required
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Enter medical verification question..."
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-hb-bg focus:outline-none focus:border-hb-indigo"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-hb-muted mb-1">
                  Correct Answer
                </label>
                <input
                  type="text"
                  required
                  value={newCorrect}
                  onChange={(e) => setNewCorrect(e.target.value)}
                  placeholder="e.g., 140/90 mmHg"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-hb-bg focus:outline-none focus:border-hb-indigo"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-hb-indigo text-white text-sm font-semibold hover:bg-hb-indigoDark transition cursor-pointer"
              >
                Add to Question Bank
              </button>
            </form>

            {/* Questions List */}
            <div className="lg:col-span-2 space-y-3">
              {questions.map((q) => (
                <div
                  key={q.id}
                  className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs flex items-start justify-between gap-4"
                >
                  <div>
                    <span className="inline-block text-[11px] font-semibold bg-hb-indigoSoft text-hb-indigo px-2.5 py-0.5 rounded-full mb-2">
                      {q.category}
                    </span>
                    <p className="font-semibold text-hb-text text-sm mb-2">{q.question}</p>
                    <p className="text-xs text-hb-muted">
                      Correct Answer:{' '}
                      <span className="font-semibold text-emerald-700">{q.correct}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => deleteQuestion(q.id)}
                    title="Delete Question"
                    className="p-2 text-hb-muted hover:text-hb-sos hover:bg-hb-roseSoft rounded-lg transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Document Inspector Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-lg font-bold text-hb-text">{selectedDoc.name}</h4>
                <p className="text-xs text-hb-muted">
                  {selectedDoc.specialty} · {selectedDoc.pmc} · {selectedDoc.city}
                </p>
              </div>
              <button
                onClick={() => setSelectedDoc(null)}
                className="p-1 text-hb-muted hover:text-hb-text cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-hb-muted uppercase">Uploaded Documents</p>
              {selectedDoc.docs.map((file) => (
                <div
                  key={file}
                  className="flex items-center justify-between p-3 rounded-xl bg-hb-bg border border-gray-200"
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-hb-text">
                    <FileText className="w-4 h-4 text-hb-indigo" />
                    {file}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">OCR Matched</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() => updateStatus(selectedDoc.id, 'Rejected')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-hb-roseSoft text-hb-maroon text-sm font-semibold hover:bg-red-100 cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                Reject
              </button>
              <button
                onClick={() => updateStatus(selectedDoc.id, 'Approved')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-hb-indigo text-white text-sm font-semibold hover:bg-hb-indigoDark cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve Doctor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}