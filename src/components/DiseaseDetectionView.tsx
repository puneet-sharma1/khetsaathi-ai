import React, { useEffect, useState } from 'react';
import { Leaf, Loader2, Lock, Upload } from 'lucide-react';
import { HERO_IMAGES } from '../data/indianAgri';
import { authFetch } from '../lib/firebase';
import { t, UI_TEXT } from '../i18n';
import type { DiseaseAnalysisResult, Language } from '../types';
import { validateLeafImageFile } from '../utils/validation';
import { ResilientImage } from './ResilientImage';

interface DiseaseDetectionViewProps {
  language: Language;
  userSignedIn: boolean;
  onRequestSignIn?: () => void;
}

export const DiseaseDetectionView: React.FC<DiseaseDetectionViewProps> = ({
  language,
  userSignedIn,
  onRequestSignIn,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cropHint, setCropHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<DiseaseAnalysisResult | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);
  const [history, setHistory] = useState<
    Array<{ id: number; fileName: string; analysisJson: string; createdAt: string }>
  >([]);

  useEffect(() => {
    if (!userSignedIn) return;
    authFetch('/api/history/diseases')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items) setHistory(d.items);
      })
      .catch(() => {});
  }, [userSignedIn, savedFlag]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    setError(null);
    setAnalysis(null);
    setSavedFlag(false);
    if (!selected) return;

    const validation = validateLeafImageFile(selected);
    if (!validation.valid) {
      setError(validation.error || 'Invalid image file.');
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    setFile(selected);
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(typeof reader.result === 'string' ? reader.result : null);
    };
    reader.readAsDataURL(selected);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !previewUrl) {
      setError(
        language === 'hi'
          ? 'कृपया पहले पत्ती की एक स्पष्ट फोटो चुनें।'
          : 'Please select a clear plant or leaf image first.',
      );
      return;
    }

    setError(null);
    setLoading(true);
    setSavedFlag(false);
    try {
      const resp = await authFetch('/api/ai/disease-detect', {
        method: 'POST',
        body: JSON.stringify({
          imageBase64: previewUrl,
          mimeType: file.type,
          fileName: file.name,
          cropHint,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to analyze image.');
      }
      setAnalysis(data.analysis);
      setSavedFlag(Boolean(data.saved));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze leaf photo right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Intro Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 overflow-hidden items-stretch">
        <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto">
          <ResilientImage
            src={HERO_IMAGES.leaf}
            alt="Healthy green crop leaf close-up with natural morning dew"
            fallbackTitle="AI Crop Doctor"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-[#102D1C]">
            {language === 'hi' ? 'एआई फसल डॉक्टर — पत्ती जांच' : 'AI Crop Doctor — Leaf Screening'}
          </h2>
          <p className="mt-2 text-sm text-[#183D27]/80 leading-relaxed">
            {language === 'hi'
              ? 'फसल की पत्ती की साफ और अच्छी रोशनी वाली फोटो अपलोड करें। यह प्रणाली केवल संभावित लक्षण और बचाव बताती है — यह अंतिम निदान नहीं है।'
              : 'Upload a well-lit photo of a crop leaf (JPG, PNG, or WebP, max 5 MB). Results describe visible signs and possible next steps—never a definitive diagnosis.'}
          </p>
        </div>
      </div>

      {/* Upload & Preview Form */}
      <form
        onSubmit={handleAnalyze}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-6 bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 space-y-4">
          <label
            htmlFor="leaf-upload"
            className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#39834B]/60 bg-[#F7F5ED]/60 px-6 py-10 text-center cursor-pointer hover:bg-[#F7F5ED] transition-colors"
          >
            <Upload className="w-7 h-7 text-[#39834B] mb-2" />
            <span className="text-sm font-semibold text-[#102D1C]">
              {file
                ? file.name
                : language === 'hi'
                  ? 'फसल या पत्ती की फोटो चुनें'
                  : 'Choose a crop or leaf photo'}
            </span>
            <span className="text-xs text-[#75563B] mt-1">
              JPG, PNG, WebP · Max 5 MB
            </span>
            <input
              id="leaf-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          <div>
            <label htmlFor="crop-hint" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'फसल का नाम (वैकल्पिक)' : 'Crop name hint (optional)'}
            </label>
            <input
              id="crop-hint"
              type="text"
              value={cropHint}
              onChange={(e) => setCropHint(e.target.value)}
              placeholder={language === 'hi' ? 'जैसे: गेहूं, धान, टमाटर' : 'e.g. Wheat, Paddy, Tomato'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            />
          </div>

          {error && (
            <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !file}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#183D27] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Leaf className="w-4 h-4" />}
            <span>
              {loading
                ? language === 'hi'
                  ? 'फोटो का विश्लेषण हो रहा है…'
                  : 'Analyzing Leaf Image…'
                : language === 'hi'
                  ? 'जांच शुरू करें'
                  : 'Analyze Leaf Image'}
            </span>
          </button>
          {savedFlag && (
            <p className="text-xs font-semibold text-[#39834B]">
              {language === 'hi' ? 'जांच रिपोर्ट आपके इतिहास में सहेजी गई' : 'Report saved to your history'}
            </p>
          )}
        </div>

        {/* Preview Box */}
        <div className="lg:col-span-6 bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6">
          <p className="text-xs font-semibold text-[#75563B] mb-3">
            {language === 'hi' ? 'फोटो पूर्वावलोकन' : 'Image Preview'}
          </p>
          {previewUrl ? (
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F7F5ED]">
              <img
                src={previewUrl}
                alt="Uploaded crop leaf preview"
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="aspect-[4/3] rounded-xl bg-[#F7F5ED]/60 flex items-center justify-center text-sm text-[#75563B] p-6 text-center">
              {language === 'hi'
                ? 'चयनित पत्ती की फोटो यहाँ दिखाई देगी।'
                : 'Your selected leaf photograph will appear here before analysis.'}
            </div>
          )}
        </div>
      </form>

      {/* Structured Screening Results */}
      {analysis && (
        <section className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#102D1C]/10 pb-5">
            <p className="text-xs text-[#75563B]">
              {language === 'hi' ? 'संभावित फसल' : 'Possible crop'}: {analysis.possibleCrop}
              <span className="mx-2" aria-hidden="true">·</span>
              {analysis.severityEstimate}
            </p>
            <h3 className="text-2xl font-bold text-[#102D1C] mt-1">{analysis.possibleIssue}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-bold text-[#102D1C] mb-2">
                {language === 'hi' ? 'दिखने वाले लक्षण' : 'Visible Symptoms'}
              </h4>
              <ul className="space-y-1.5 text-sm text-[#183D27] list-disc pl-5">
                {analysis.visibleSymptoms.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#102D1C] mb-2">
                {language === 'hi' ? 'संभावित कारण' : 'Possible Causes'}
              </h4>
              <ul className="space-y-1.5 text-sm text-[#183D27] list-disc pl-5">
                {analysis.possibleCauses.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#102D1C] mb-2">
                {language === 'hi' ? 'सुझाए गए अगले कदम' : 'Suggested Next Steps'}
              </h4>
              <ul className="space-y-1.5 text-sm text-[#183D27] list-disc pl-5">
                {analysis.suggestedNextSteps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#102D1C] mb-2">
                {language === 'hi' ? 'बचाव के उपाय' : 'Preventive Measures'}
              </h4>
              <ul className="space-y-1.5 text-sm text-[#183D27] list-disc pl-5">
                {analysis.preventiveMeasures.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-[#102D1C]/10 space-y-2 text-xs text-[#75563B]">
            <p>
              <span className="font-semibold text-[#102D1C]">
                {language === 'hi' ? 'अनिश्चितता व सीमा: ' : 'Uncertainty note: '}
              </span>
              {analysis.uncertaintyExplanation}
            </p>
            <p>
              <span className="font-semibold text-[#102D1C]">
                {language === 'hi' ? 'KVK सलाह: ' : 'Local expert advice: '}
              </span>
              {analysis.kvkAdvice}
            </p>
          </div>
        </section>
      )}

      {/* Analysis History */}
      {!userSignedIn && onRequestSignIn ? (
        <section className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F7F5ED] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-[#39834B]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#102D1C]">
                {language === 'hi'
                  ? 'व्यक्तिगत पत्ती जांच इतिहास सहेजें'
                  : 'Save your personal leaf screening history'}
              </h3>
              <p className="text-xs text-[#183D27]/75 mt-0.5 leading-relaxed">
                {language === 'hi'
                  ? 'अतिथि के रूप में आप तुरंत जांच कर सकते हैं। पुरानी रिपोर्टें सुरक्षित रखने के लिए साइन इन करें।'
                  : 'You can screen leaves as a guest right now. Sign in with Google to keep past reports saved privately.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRequestSignIn}
            className="px-4 py-2.5 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-xs font-semibold hover:bg-[#183D27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(UI_TEXT.common.signInGoogle, language)}
          </button>
        </section>
      ) : (
        userSignedIn &&
        history.length > 0 && (
          <section className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6">
            <h3 className="text-base font-bold text-[#102D1C] mb-4">
              {language === 'hi' ? 'पिछली पत्ती जांच रिपोर्ट' : 'Saved Leaf Screening History'}
            </h3>
            <div className="divide-y divide-[#102D1C]/8">
              {history.slice(0, 6).map((item) => {
                let parsed: DiseaseAnalysisResult | null = null;
                try {
                  parsed = JSON.parse(item.analysisJson);
                } catch {
                  parsed = null;
                }
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => parsed && setAnalysis(parsed)}
                    className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-[#F7F5ED] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <span className="text-sm font-medium text-[#102D1C] truncate">
                      {parsed?.possibleIssue || item.fileName}
                      {parsed?.possibleCrop ? ` · ${parsed.possibleCrop}` : ''}
                    </span>
                    <span className="text-xs text-[#75563B] tabular-nums shrink-0">
                      {new Date(item.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )
      )}
    </div>
  );
};
