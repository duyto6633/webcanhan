import React, { useState, useRef, useCallback } from 'react';
import { Send, ImagePlus, X, Loader2 } from 'lucide-react';
import { Attachment } from '../types';

interface InputAreaProps {
  onSendMessage: (text: string, attachments: Attachment[]) => void;
  isLoading: boolean;
}

const InputArea: React.FC<InputAreaProps> = ({ onSendMessage, isLoading }) => {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      // Basic validation
      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file.');
        return;
      }

      try {
        const base64Data = await convertFileToBase64(file);
        // Provide pure base64 to the app logic, strip prefix
        const base64String = base64Data.split(',')[1]; 
        
        setAttachments((prev) => [
          ...prev,
          { mimeType: file.type, data: base64String }
        ]);
      } catch (error) {
        console.error("Error reading file", error);
        alert("Failed to read file.");
      }
      
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSend = () => {
    if ((!text.trim() && attachments.length === 0) || isLoading) return;
    onSendMessage(text, attachments);
    setText('');
    setAttachments([]);
    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    // Auto-resize
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
  };

  return (
    <div className="bg-white border-t border-slate-200 p-4 pb-6 md:pb-8 w-full max-w-4xl mx-auto">
      
      {/* Attachment Previews */}
      {attachments.length > 0 && (
        <div className="flex gap-3 mb-3 overflow-x-auto pb-2">
          {attachments.map((att, idx) => (
            <div key={idx} className="relative group">
              <img 
                src={`data:${att.mimeType};base64,${att.data}`} 
                alt="Preview" 
                className="h-20 w-20 object-cover rounded-lg border border-slate-200 shadow-sm"
              />
              <button
                onClick={() => removeAttachment(idx)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input Bar */}
      <div className="relative flex items-end gap-2 bg-slate-50 border border-slate-300 rounded-2xl px-2 py-2 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
        
        {/* Upload Button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors shrink-0"
          title="Upload image"
          disabled={isLoading}
        >
          <ImagePlus size={22} />
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept="image/*"
        />

        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ask a math question or upload a photo..."
          className="w-full bg-transparent border-none focus:ring-0 text-slate-700 placeholder-slate-400 resize-none py-3 max-h-[150px] min-h-[44px]"
          rows={1}
          disabled={isLoading}
        />

        {/* Send Button */}
        <button
          onClick={handleSend}
          disabled={isLoading || (!text.trim() && attachments.length === 0)}
          className={`p-2 rounded-xl shrink-0 mb-0.5 transition-all ${
            (!text.trim() && attachments.length === 0) || isLoading
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg'
          }`}
        >
          {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
        </button>
      </div>
      
      <p className="text-center text-xs text-slate-400 mt-3">
        Gemini 1.5 Pro may display inaccurate info, including about people, so double-check its math responses.
      </p>
    </div>
  );
};

export default InputArea;
