import { useState } from 'react';
import {
  Star,
  CheckCircle2,
  Flag,
  Trash2,
  MessageSquare,
} from 'lucide-react';
import Topbar from '../components/Topbar';

const initialReviews = [
  {
    id: 1,
    patient: 'Amna Zafar',
    doctor: 'Dr. Ayesha Noor',
    specialty: 'OB/GYN',
    rating: 5,
    comment: 'Very caring and responsive throughout my third trimester. Always answered my BP alert messages quickly.',
    date: '26 Dec 2026',
    status: 'Published',
  },
  {
    id: 2,
    patient: 'Zainab Malik',
    doctor: 'Dr. Tariq Mahmood',
    specialty: 'OB/GYN',
    rating: 2,
    comment: 'Missed our scheduled video consultation and did not reschedule for two days.',
    date: '25 Dec 2026',
    status: 'Flagged',
  },
  {
    id: 3,
    patient: 'Hira Usman',
    doctor: 'Dr. Sanaullah Khan',
    specialty: 'OB/GYN',
    rating: 4,
    comment: 'Good advice on gestational diabetes diet plan. Video call audio was slightly delayed once.',
    date: '23 Dec 2026',
    status: 'Published',
  },
  {
    id: 4,
    patient: 'Anonymous User',
    doctor: 'Dr. Mehwish Raza',
    specialty: 'Pediatrician',
    rating: 1,
    comment: 'Spam link promotion — click here for cheap supplements!',
    date: '22 Dec 2026',
    status: 'Flagged',
  },
];

export default function ReviewsRatings() {
  const [reviews, setReviews] = useState(initialReviews);
  const [filter, setFilter] = useState('All');
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const updateStatus = (id, status) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    showToast(`Review marked as ${status}.`);
  };

  const deleteReview = (id) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    showToast('Review permanently deleted.');
  };

  const filtered = reviews.filter(
    (r) => filter === 'All' || r.status === filter
  );

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Topbar
        title="Reviews & Ratings"
        subtitle="Examine and moderate patient feedback for physicians "
      />

      <main className="p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-hb-indigo text-white text-sm px-4 py-3 rounded-xl shadow-lg">
            {toast}
          </div>
        )}

        {/* Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">Average Rating</p>
              <p className="text-2xl font-bold text-hb-text mt-1">{avgRating} / 5.0</p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
              <Star className="w-5 h-5 fill-amber-400" />
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">Total Reviews</p>
              <p className="text-2xl font-bold text-hb-text mt-1">{reviews.length}</p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-hb-indigoSoft text-hb-indigo flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">Flagged for Moderation</p>
              <p className="text-2xl font-bold text-hb-sos mt-1">
                {reviews.filter((r) => r.status === 'Flagged').length}
              </p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-hb-roseSoft text-hb-sos flex items-center justify-center">
              <Flag className="w-5 h-5" />
            </span>
          </div>
        </section>

        {/* Filters */}
        <div className="flex items-center gap-2">
          {['All', 'Published', 'Flagged'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                filter === tab
                  ? 'bg-hb-indigo text-white'
                  : 'bg-white border border-gray-200 text-hb-muted hover:text-hb-text'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Reviews List */}
        <section className="space-y-4">
          {filtered.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-hb-muted text-sm">
              No reviews found in this category.
            </div>
          ) : (
            filtered.map((r) => (
              <div
                key={r.id}
                className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-hb-text text-sm">{r.doctor}</span>
                    <span className="text-xs text-hb-muted">· {r.specialty}</span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        r.status === 'Published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-hb-roseSoft text-hb-sos'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>

                  {/* Star Rating */}
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= r.rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-gray-200'
                        }`}
                      />
                    ))}
                    <span className="text-xs text-hb-muted ml-2">
                      by <span className="font-medium text-hb-text">{r.patient}</span> · {r.date}
                    </span>
                  </div>

                  <p className="text-sm text-hb-text/90 pt-1">{r.comment}</p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {r.status !== 'Published' && (
                    <button
                      onClick={() => updateStatus(r.id, 'Published')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-hb-indigo text-white text-xs font-semibold hover:bg-hb-indigoDark cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  )}
                  {r.status !== 'Flagged' && (
                    <button
                      onClick={() => updateStatus(r.id, 'Flagged')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-hb-roseSoft text-hb-maroon text-xs font-semibold hover:bg-red-100 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      Flag
                    </button>
                  )}
                  <button
                    onClick={() => deleteReview(r.id)}
                    title="Delete Review"
                    className="p-1.5 rounded-lg text-hb-muted hover:text-hb-sos hover:bg-hb-roseSoft transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}