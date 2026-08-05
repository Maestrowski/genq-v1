interface PasteTextModalProps {
    pastedText: string;
    onChangeText: (text: string) => void;
    onSave: (text: string) => void;
    onClose: () => void;
}

export function PasteTextModal({ pastedText, onChangeText, onSave, onClose }: PasteTextModalProps) {
    const handleSave = () => {
        if (pastedText.trim()) {
            onSave(pastedText);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl border border-[#EDD1B0]/40 bg-[#1A1A1A] p-6 shadow-2xl">
                <h3 className="text-lg font-semibold text-[#F8F9FA]">Paste Course Material</h3>
                <p className="mt-1 text-xs text-neutral-400">Paste text here to generate a quiz from it</p>
                <textarea
                    rows={6}
                    placeholder="Paste your notes or document text here..."
                    value={pastedText}
                    onChange={(e) => onChangeText(e.target.value)}
                    className="mt-4 w-full rounded-xl border border-[#EDD1B0]/30 bg-[#121212] p-3 text-sm text-[#F8F9FA] placeholder:text-neutral-500 focus:border-[#EDD1B0] focus:outline-none" />
                <div className="mt-4 flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full px-4 py-2 text-xs text-neutral-400 hover:text-white">
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        className="rounded-full bg-[#EDD1B0] px-5 py-2 text-xs font-semibold text-[#121212]">
                        Save
                    </button>
                </div>
            </div>
        </div>
    );
}