import { useState } from 'react';
import { client } from '@/api/client';
import { Upload, Loader2 } from 'lucide-react';

export default function ImageUploadOption({ onUploaded, disabled }) {
  const [loading, setLoading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);
    const { file_url } = await client.integrations.Core.UploadFile({ file });
    const customId = `custom_${Date.now()}`;
    onUploaded({ id: customId, url: file_url, label: file.name.replace(/\.[^/.]+$/, '') });
    setLoading(false);
    e.target.value = '';
  };

  return (
    <label className={`flex items-center gap-2 cursor-pointer border-2 border-dashed border-border rounded-2xl px-4 py-3 mb-4 text-sm font-inter text-muted-foreground hover:border-primary hover:text-primary transition-all ${disabled ? 'opacity-40 pointer-events-none' : ''}`}>
      <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={disabled || loading} />
      {loading ? <><Loader2 size={16} className="animate-spin" /> Uploading…</> : <><Upload size={16} /> Upload your own image</>}
    </label>
  );
}