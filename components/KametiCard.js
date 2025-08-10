import { useState } from "react";

export default function KametiCard({ kameti, onToggleStatus, isCreator }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  async function handleToggle(participantId, nextStatus) {
    try {
      setIsSubmitting(true);
      setUpdatingId(participantId);
      await onToggleStatus(participantId, nextStatus, kameti.created_by);
    } finally {
      setIsSubmitting(false);
      setUpdatingId(null);
    }
  }

  const paidCount = kameti.participants?.filter(p => p.status === 'paid').length || 0;
  const totalCount = kameti.participants?.length || 0;
  const progressPercentage = totalCount > 0 ? (paidCount / totalCount) * 100 : 0;

  return (
    <div className="card-hover rounded-2xl border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-6 shadow-card animate-fadeIn">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{kameti.title}</h3>
            {isCreator && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-200">
                <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Admin
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mb-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-200">
              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              {kameti.frequency}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
              </svg>
              {kameti.duration_months} months
            </span>
          </div>
          <p className="text-lg font-semibold text-brand-600 dark:text-brand-400">
            Rs {kameti.amount_per_cycle} per cycle
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Payment Progress</span>
          <span className="text-sm text-gray-500 dark:text-gray-400">{paidCount}/{totalCount} paid</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-brand-500 to-brand-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Participants ({totalCount})
        </h4>
        <ul className="space-y-3">
          {kameti.participants?.map((p) => (
            <li key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600">
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-3 ${
                  p.status === 'paid' ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{p.participant_name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{p.status}</p>
                </div>
              </div>
              {isCreator ? (
                <button
                  disabled={isSubmitting}
                  onClick={() => handleToggle(p.id, p.status === "paid" ? "pending" : "paid")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                    p.status === "paid"
                      ? "bg-red-500 hover:bg-red-600 text-white shadow-lg hover:shadow-xl"
                      : "bg-green-500 hover:bg-green-600 text-white shadow-lg hover:shadow-xl"
                  } ${isSubmitting && updatingId === p.id ? 'opacity-75' : ''}`}
                >
                  {isSubmitting && updatingId === p.id ? (
                    <>
                      <div className="spinner w-4 h-4"></div>
                      Updating...
                    </>
                  ) : (
                    <>
                      {p.status === "paid" ? "Mark Pending" : "Mark Paid"}
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </>
                  )}
                </button>
              ) : (
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  p.status === "paid" 
                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200" 
                    : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200"
                }`}>
                  {p.status === "paid" ? "Paid" : "Pending"}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
