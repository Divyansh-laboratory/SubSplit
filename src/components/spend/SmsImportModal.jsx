import React, { useState } from 'react';
import { AlertCircle, Check, ClipboardPaste, Smartphone, Upload, X } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import { parseBatchBankSms } from '../../api/vaultService';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

export default function SmsImportModal({ isOpen, onClose, accounts = [], onBatchIngest, onShowToast }) {
  const { formatAmount } = useCurrency();
  const [rawText, setRawText] = useState('');
  const [parsedItems, setParsedItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [fileError, setFileError] = useState('');
  const dialogRef = React.useRef(null);

  useFocusTrap(dialogRef, isOpen);
  useBodyScrollLock(isOpen);

  React.useEffect(() => {
    if (!isOpen) return;
    async function autoReadClipboard() {
      try {
        if (!navigator.clipboard?.readText) return;
        const text = await navigator.clipboard.readText();
        if (text && (text.includes('Rs') || text.includes('INR') || text.includes('debited') || text.includes('credited') || text.includes('paid') || text.includes('A/c'))) {
          updateText(text);
          onShowToast?.('SMS automatically read and parsed from your clipboard!');
        }
      } catch {
        // Clipboard read blocked or requires gesture
      }
    }
    autoReadClipboard();
  }, [isOpen]);

  const updateText = text => {
    setRawText(text);
    setFileError('');
    const parsed = parseBatchBankSms(text);
    setParsedItems(parsed);
    setSelectedItems(new Set(parsed.map((_, index) => index)));
  };

  const handleFileUpload = event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setFileError('Choose a text export smaller than 1 MB.');
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setFileError('The selected file could not be read as text.');
        return;
      }
      updateText(reader.result);
    };
    reader.onerror = () => setFileError('The selected file could not be read.');
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleClipboardPaste = async () => {
    try {
      if (!navigator.clipboard?.readText) {
        setFileError('Clipboard read is not supported in this browser.');
        return;
      }
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setFileError('Clipboard is empty.');
        return;
      }
      updateText(text);
      onShowToast?.('SMS read automatically from clipboard!');
    } catch {
      setFileError('Could not read clipboard. Please paste manually or check permissions.');
    }
  };

  const toggleSelection = index => {
    setSelectedItems(previous => {
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const handleImport = () => {
    const selected = parsedItems.filter((_, index) => selectedItems.has(index));
    if (!selected.length) {
      onShowToast?.('Select at least one parsed bank alert to import.');
      return;
    }
    const transactions = selected.map(item => {
      const matchedAccount = accounts.find(account =>
        item.accountLast4 && (account?.accountNumber || '').includes(item.accountLast4)
      ) || accounts[0];
      return {
        merchant: item.merchant,
        amount: item.amount,
        type: item.type,
        category: item.category,
        accountId: matchedAccount?.id || 'acc-hdfc',
        accountLabel: matchedAccount ? `${matchedAccount.name} (${matchedAccount.accountNumber})` : 'Bank A/c',
        paymentMode: item.paymentMode,
        isShared: false,
        notes: `User-imported bank SMS (${item.bankName})`,
        refId: item.refId,
        date: item.date
      };
    });
    const added = onBatchIngest(transactions) || [];
    onClose();
    onShowToast?.(added.length
      ? `Imported ${added.length} bank alert${added.length === 1 ? '' : 's'} for review in your spend ledger.`
      : 'Those bank alerts were already imported.');
  };

  if (!isOpen) return null;

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 subsplit-modal-backdrop animate-fadeIn"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sms-import-title"
        onClick={event => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <section ref={dialogRef} className="bg-[#FBF9F5] rounded-[26px] max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-[rgba(15,33,56,0.15)]">
          <header className="bg-[#16324F] text-white p-5 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#2FBE7B] text-[#0F2138] flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h2 id="sms-import-title" className="font-heading text-lg sm:text-xl font-bold">Import bank SMS</h2>
                <p className="text-xs text-[#CBD5E1] mt-0.5">Paste or upload alerts; nothing reads your inbox in the background.</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white" aria-label="Close">
              <X className="w-5 h-5" />
            </button>
          </header>

          <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
            <label className="block space-y-2">
              <span className="text-sm font-bold text-[#0F2138]">Paste one or more bank messages</span>
              <textarea
                value={rawText}
                onChange={event => updateText(event.target.value)}
                rows={6}
                className="w-full p-3 rounded-xl border border-[rgba(15,33,56,0.16)] bg-white text-sm text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#2FBE7B]"
                placeholder="Paste the bank SMS text here. Separate multiple messages with a blank line."
              />
            </label>

            <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-xs text-blue-900 space-y-1">
              <p className="font-semibold">Browser limitation notice:</p>
              <p>Web browsers cannot read device SMS inboxes directly. Use manual paste, clipbaord import, file upload, or connect the Android companion app for automatic background SMS sync.</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClipboardPaste}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-[rgba(15,33,56,0.12)] bg-white text-xs font-bold text-[#0F2138] hover:bg-gray-50"
                >
                  <ClipboardPaste className="w-4 h-4 text-[#2FBE7B]" />
                  Import from clipboard
                </button>
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-[rgba(15,33,56,0.12)] bg-white text-xs font-bold text-[#0F2138] cursor-pointer hover:bg-gray-50">
                  <Upload className="w-4 h-4" />
                  Upload text export
                  <input type="file" accept=".txt,.csv,.xml,.json,text/plain,text/csv,application/json" onChange={handleFileUpload} className="sr-only" />
                </label>
              </div>
              <span className="text-xs text-[#63728A]">Only parsed fields are saved.</span>
            </div>
            {fileError && <p role="alert" className="text-sm text-red-700">{fileError}</p>}

            {rawText && !parsedItems.length && (
              <p className="flex gap-2 items-start text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                No transaction could be parsed. Check the message text or add the transaction manually.
              </p>
            )}

            {parsedItems.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0F2138]">Review parsed transactions ({parsedItems.length})</h3>
                  <button
                    onClick={() => setSelectedItems(
                      selectedItems.size === parsedItems.length
                        ? new Set()
                        : new Set(parsedItems.map((_, index) => index))
                    )}
                    className="text-xs font-bold text-[#1F8F5C]"
                  >
                    {selectedItems.size === parsedItems.length ? 'Clear selection' : 'Select all'}
                  </button>
                </div>
                {parsedItems.map((item, index) => (
                  <button
                    key={`${item.refId}-${index}`}
                    type="button"
                    onClick={() => toggleSelection(index)}
                    aria-pressed={selectedItems.has(index)}
                    className={`w-full text-left p-3 rounded-xl border flex items-center justify-between gap-3 ${
                      selectedItems.has(index) ? 'bg-white border-[#2FBE7B]' : 'bg-[#FAF9F5] border-[rgba(15,33,56,0.1)]'
                    }`}
                  >
                    <span className="flex items-start gap-3 min-w-0">
                      <span className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border ${
                        selectedItems.has(index) ? 'bg-[#1F8F5C] border-[#1F8F5C] text-white' : 'bg-white border-gray-300'
                      }`}>
                        {selectedItems.has(index) && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-[#0F2138] truncate">{item.merchant}</span>
                        <span className="block text-xs text-[#63728A]">{item.bankName} · {item.date}</span>
                      </span>
                    </span>
                    <span className={`shrink-0 text-sm font-bold ${item.type === 'credit' ? 'text-[#1F8F5C]' : 'text-[#0F2138]'}`}>
                      {item.type === 'credit' ? '+' : '−'}{formatAmount(item.amount)}
                    </span>
                  </button>
                ))}
                <p className="text-xs text-[#63728A]">Verify each amount before importing. Re-imported bank reference numbers are ignored.</p>
              </div>
            )}
          </div>

          <footer className="p-4 border-t border-[rgba(15,33,56,0.1)] flex justify-end gap-2 bg-white">
            <button onClick={onClose} className="px-4 py-2 rounded-full text-sm font-semibold text-[#4B5970] hover:bg-gray-100">Cancel</button>
            <button
              onClick={handleImport}
              disabled={!parsedItems.length || !selectedItems.size}
              className="px-4 py-2 rounded-full text-sm font-bold bg-[#2FBE7B] text-[#0F2138] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Import selected
            </button>
          </footer>
        </section>
      </div>
    </ModalPortal>
  );
}
