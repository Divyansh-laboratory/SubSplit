import React, { useState } from 'react';
import { Vote, CheckCircle2, Plus, Sparkles, Clock, AlertCircle, ArrowUpRight } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import { useAuth } from '../../context/AuthContext';
import confetti from '../../utils/confetti';

export default function GovernancePollWidget({
  vault,
  onCastVote,
  onCreatePoll,
  onClosePoll,
  onShowToast
}) {
  const { formatAmount } = useCurrency();
  const { currentUser } = useAuth();
  const [isCreating, setIsCreating] = useState(false);
  const [question, setQuestion] = useState('');
  const [description, setDescription] = useState('');
  const [proposedCost, setProposedCost] = useState('');

  const poll = vault?.governancePoll;
  const currentUserId = currentUser?.id || 'user-aanya';

  // Calculate vote totals
  const totalVotesCast = poll?.options?.reduce((sum, opt) => sum + (opt.votes?.length || 0), 0) || 0;
  const totalEligibleMembers = Math.max(1, (vault?.members?.length || 0));

  const handleVote = (optionId) => {
    try {
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
    } catch (e) {}

    onCastVote(vault.id, optionId);
    if (onShowToast) {
      onShowToast('Your vote has been cast and recorded on the group ledger!');
    }
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!question.trim()) {
      if (onShowToast) onShowToast('Please provide a proposal question.');
      return;
    }

    const pollData = {
      question: question.trim(),
      description: description.trim(),
      proposedCost: proposedCost ? Number(proposedCost) : undefined,
      endsInDays: 5,
      options: [
        { id: 'opt-yes', label: 'Yes, proceed with this proposal', votes: [currentUserId] },
        { id: 'opt-no', label: 'No, keep things as they are', votes: [] }
      ]
    };

    onCreatePoll(vault.id, pollData);
    setIsCreating(false);
    setQuestion('');
    setDescription('');
    setProposedCost('');
    if (onShowToast) {
      onShowToast('Group proposal created! Members have been notified to cast their vote.');
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[rgba(15,33,56,0.1)] shadow-2xs space-y-4">
      {/* Widget Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[rgba(15,33,56,0.08)]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#ECFDF5] text-[#1F8F5C] flex items-center justify-center font-bold shadow-2xs">
            <Vote className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-heading text-sm sm:text-base font-bold text-[#0F2138]">
                Group Governance & Polling
              </h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5F3EC] text-[#4B5970] border border-[rgba(15,33,56,0.08)]">
                Democratic Vault
              </span>
            </div>
            <p className="text-[11px] text-[#63728A]">
              Vote on subscription tier upgrades, add-ons, or cycle changes with transparent consensus
            </p>
          </div>
        </div>

        {!poll && !isCreating && (
          <button
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5 text-[#2FBE7B]" />
            <span>New Proposal</span>
          </button>
        )}
      </div>

      {/* State A: Create Proposal Form */}
      {isCreating && (
        <form onSubmit={handleCreateSubmit} className="space-y-3 bg-[#FBF9F5] p-4 rounded-xl border border-[rgba(15,33,56,0.08)] animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0F2138]">Create a New Group Proposal</span>
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="text-xs text-[#63728A] hover:text-[#0F2138] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#0F2138] mb-1">
              Proposal Question <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Upgrade to 4K Ultra HD Plan next cycle?"
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-[rgba(15,33,56,0.15)] bg-white focus:outline-none focus:ring-1 focus:ring-[#0F2138]"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#0F2138] mb-1">
              Context / Details (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain how this benefits the group and price impact per seat..."
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-[rgba(15,33,56,0.15)] bg-white focus:outline-none focus:ring-1 focus:ring-[#0F2138]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#0F2138] mb-1">
                Proposed Total Cost (Optional)
              </label>
              <input
                type="number"
                value={proposedCost}
                onChange={(e) => setProposedCost(e.target.value)}
                placeholder={`Current is ${vault?.totalCost || 0}`}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[rgba(15,33,56,0.15)] bg-white font-mono"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-1.5 rounded-lg bg-[#2FBE7B] hover:bg-[#1F8F5C] text-[#0F2138] hover:text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                Submit Proposal
              </button>
            </div>
          </div>
        </form>
      )}

      {/* State B: Active Poll Display */}
      {poll ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  poll.resolved ? 'bg-gray-100 text-gray-600' : 'bg-[#ECFDF5] text-[#1F8F5C] border border-[#A7F3D0]'
                }`}>
                  {poll.resolved ? 'Voting Closed' : 'Active Proposal'}
                </span>
                <span className="text-xs text-[#63728A] flex items-center gap-1 font-medium">
                  <Clock className="w-3 h-3" />
                  {poll.resolved ? 'Completed' : `Ends in ${poll.endsInDays || 3} days`}
                </span>
              </div>
              <h5 className="font-heading text-sm sm:text-base font-bold text-[#0F2138] mt-1.5">
                {poll.question}
              </h5>
              {poll.description && (
                <p className="text-xs text-[#63728A] mt-0.5 leading-relaxed">
                  {poll.description}
                </p>
              )}
            </div>

            {poll.proposedCost && (
              <div className="bg-[#F5F3EC] p-2.5 rounded-xl border border-[rgba(15,33,56,0.08)] text-right self-start sm:self-auto flex-shrink-0">
                <span className="text-[10px] text-[#63728A] block font-medium">Proposed Cost</span>
                <span className="font-heading text-sm font-extrabold text-[#0F2138]">
                  {formatAmount(poll.proposedCost)}
                </span>
                <span className="text-[10px] text-[#1F8F5C] block font-semibold">
                  ~{formatAmount(Math.round(poll.proposedCost / totalEligibleMembers))}/seat
                </span>
              </div>
            )}
          </div>

          {/* Voting Options */}
          <div className="space-y-2.5">
            {poll.options?.map((option) => {
              const voteCount = option.votes?.length || 0;
              const hasVotedThis = option.votes?.includes(currentUserId);
              const percentage = totalVotesCast > 0 ? Math.round((voteCount / totalVotesCast) * 100) : 0;

              return (
                <div
                  key={option.id}
                  onClick={() => !poll.resolved && handleVote(option.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                    hasVotedThis
                      ? 'border-[#2FBE7B] bg-[#ECFDF5]/30 shadow-xs'
                      : 'border-[rgba(15,33,56,0.1)] bg-white hover:border-[rgba(15,33,56,0.2)]'
                  } ${poll.resolved ? 'cursor-default' : ''}`}
                >
                  {/* Background Progress Fill */}
                  <div
                    className="absolute left-0 top-0 bottom-0 bg-[#2FBE7B]/10 transition-all duration-500 ease-out"
                    style={{ width: `${percentage}%` }}
                  />

                  <div className="relative flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                        hasVotedThis
                          ? 'border-[#2FBE7B] bg-[#2FBE7B] text-white'
                          : 'border-gray-300 bg-white'
                      }`}>
                        {hasVotedThis && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className={`text-xs font-semibold ${hasVotedThis ? 'text-[#0F2138] font-bold' : 'text-[#4B5970]'}`}>
                        {option.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs font-mono font-bold text-[#0F2138]">
                        {voteCount} {voteCount === 1 ? 'vote' : 'votes'} ({percentage}%)
                      </span>
                      {hasVotedThis && (
                        <span className="text-[10px] font-bold text-[#1F8F5C] bg-[#ECFDF5] px-1.5 py-0.5 rounded-full border border-[#A7F3D0]">
                          Your vote
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Consensus Meta */}
          <div className="flex items-center justify-between pt-1 text-[11px] text-[#63728A]">
            <span>
              {totalVotesCast} of {totalEligibleMembers} members voted
            </span>

            {!poll.resolved && onClosePoll && (
              <button
                type="button"
                onClick={() => {
                  onClosePoll(vault.id);
                  if (onShowToast) onShowToast('Governance poll resolved and closed.');
                }}
                className="text-[11px] text-[#1F8F5C] hover:underline font-semibold cursor-pointer"
              >
                Resolve & Finalize Decision
              </button>
            )}
          </div>
        </div>
      ) : (
        !isCreating && (
          <div className="text-center py-6 px-4 bg-[#FBF9F5] rounded-xl border border-dashed border-[rgba(15,33,56,0.12)] space-y-2">
            <span className="text-2xl">🗳️</span>
            <p className="text-xs font-bold text-[#0F2138]">No Active Group Proposals</p>
            <p className="text-[11px] text-[#63728A] max-w-sm mx-auto">
              Want to upgrade streaming quality, switch to an annual discount, or change seats? Create a proposal for group consensus.
            </p>
            <button
              onClick={() => setIsCreating(true)}
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-semibold transition-all cursor-pointer shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5 text-[#2FBE7B]" />
              <span>Create First Proposal</span>
            </button>
          </div>
        )
      )}
    </div>
  );
}
