import React, { useEffect, useRef, useState } from 'react';
import { Database, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import { formatEpochInTz } from '../../data/marketData/sessionWindows';
import {
  barsToTuples,
  CUSTOM_INSTRUMENT_PRESETS,
  deleteCustomDataset,
  listCustomDatasets,
  loadCustomDataset,
  parseCustomOhlcvFile,
  saveCustomDataset,
  type CustomDatasetMeta,
  type CustomInstrumentPresetId,
  type ParsedOhlcvResult,
  type StoredCustomDataset,
} from '../../lib/studioChart/customOhlcvStore';
import '../../styles/custom-dataset-modal.css';

export interface CustomDatasetModalProps {
  open: boolean;
  activeDatasetId: string | null;
  activeDatasetLabel: string;
  onClose: () => void;
  onActivateDataset: (dataset: StoredCustomDataset) => void;
  onResetBuiltIn: () => void;
}

export const CustomDatasetModal: React.FC<CustomDatasetModalProps> = ({
  open,
  activeDatasetId,
  activeDatasetLabel,
  onClose,
  onActivateDataset,
  onResetBuiltIn,
}) => {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pressedOutsideRef = useRef<boolean>(false);

  const [dragOver, setDragOver] = useState(false);
  const [savedList, setSavedList] = useState<CustomDatasetMeta[]>([]);
  const [idbError, setIdbError] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ParsedOhlcvResult | null>(null);
  const [datasetName, setDatasetName] = useState<string>('');
  const [presetId, setPresetId] = useState<CustomInstrumentPresetId>('MNQ');
  const [symbol, setSymbol] = useState<string>('MNQ');
  const [pointValue, setPointValue] = useState<number>(2);
  const [rtCommission, setRtCommission] = useState<number>(1.24);
  const [tickSize, setTickSize] = useState<number>(0.25);

  const refreshList = async () => {
    try {
      const items = await listCustomDatasets();
      setSavedList(items);
      setIdbError(null);
    } catch (err) {
      setIdbError(err instanceof Error ? err.message : t('IndexedDB is unavailable in this browser context.'));
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      void refreshList();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handlePresetChange = (nextId: CustomInstrumentPresetId) => {
    setPresetId(nextId);
    const p = CUSTOM_INSTRUMENT_PRESETS.find((x) => x.id === nextId);
    if (!p) return;
    if (nextId !== 'CUSTOM') setSymbol(p.symbol);
    setPointValue(p.pointValue);
    setRtCommission(p.rtCommission);
    setTickSize(p.tickSize);
  };

  const handleFile = async (file: File) => {
    setParseError(null);
    try {
      const text = await file.text();
      const res = parseCustomOhlcvFile(text, file.name);
      if (res.error) {
        setPreview(null);
        setParseError(res.error);
        return;
      }
      setPreview(res);
      setDatasetName(file.name.replace(/\.[^.]+$/, '') || 'Custom OHLCV');
      const matchedPreset = CUSTOM_INSTRUMENT_PRESETS.find((p) => p.id === res.symbolGuess);
      if (matchedPreset) {
        handlePresetChange(matchedPreset.id);
      } else {
        setSymbol(res.symbolGuess);
      }
    } catch {
      setPreview(null);
      setParseError(t('Failed to read the selected file.'));
    }
  };

  const handleSaveAndLoad = async () => {
    if (!preview || !preview.bars.length) return;
    const dataset: StoredCustomDataset = {
      id: `ds_${Date.now()}`,
      name: datasetName.trim() || symbol.trim() || 'Custom OHLCV',
      symbol: symbol.trim().toUpperCase() || 'CUSTOM',
      baseTf: preview.baseTf,
      barCount: preview.bars.length,
      startTs: preview.startTs,
      endTs: preview.endTs,
      pointValue: Math.max(0.01, pointValue),
      rtCommission: Math.max(0, rtCommission),
      tickSize: Math.max(0.0001, tickSize),
      createdAt: Date.now(),
      tuples: barsToTuples(preview.bars),
    };
    try {
      await saveCustomDataset(dataset);
      setIdbError(null);
    } catch (err) {
      setIdbError(err instanceof Error ? err.message : t('Saved in memory only (IndexedDB unavailable).'));
    }
    onActivateDataset(dataset);
    setPreview(null);
    onClose();
  };

  const handleLoadSaved = async (id: string) => {
    try {
      const ds = await loadCustomDataset(id);
      if (ds) {
        onActivateDataset(ds);
        onClose();
      }
    } catch (err) {
      setIdbError(err instanceof Error ? err.message : t('Failed to load dataset.'));
    }
  };

  const handleDeleteSaved = async (id: string) => {
    try {
      await deleteCustomDataset(id);
      if (activeDatasetId === id) {
        onResetBuiltIn();
      }
      await refreshList();
    } catch (err) {
      setIdbError(err instanceof Error ? err.message : t('Failed to delete dataset.'));
    }
  };

  const isOutsideDialog = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  return (
    <dialog
      ref={dialogRef}
      className="bt-cdm-dialog"
      aria-labelledby="bt-cdm-title"
      {...({ closedby: 'any' } as Record<string, string>)}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutsideDialog(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutsideDialog(e)) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
    >
      <div className="bt-cdm-head">
        <h1 id="bt-cdm-title" className="bt-cdm-title">
          {t('Custom OHLCV Dataset Importer')}
        </h1>
        <button
          type="button"
          className="bt-cdm-btn-secondary"
          aria-label={t('Close')}
          onClick={onClose}
        >
          <X size={15} />
        </button>
      </div>

      <div className="bt-cdm-body">
        <div className="bt-cdm-source-bar">
          <span>
            {t('Active Data Source')}: <strong><bdi dir="ltr">{activeDatasetLabel}</bdi></strong>
          </span>
          {activeDatasetId && (
            <button
              type="button"
              className="bt-cdm-btn-secondary"
              onClick={() => {
                onResetBuiltIn();
                onClose();
              }}
            >
              <RotateCcw size={13} />
              <span>{t('Reset to Built-in NQ=F')}</span>
            </button>
          )}
        </div>

        {idbError && (
          <div className="bt-cdm-alert" role="status">
            {idbError}
          </div>
        )}

        <div
          className={`bt-cdm-dropzone${dragOver ? ' is-dragover' : ''}`}
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
        >
          <Upload size={20} aria-hidden="true" />
          <strong>
            {t('Drop a CSV or JSON file here, or click to browse')} (<bdi dir="ltr">.csv</bdi>, <bdi dir="ltr">.json</bdi>)
          </strong>
          <span className="bt-cdm-hint">
            <bdi dir="ltr">TradingView CSV: time,open,high,low,close</bdi> · {t('Stored locally in IndexedDB')}
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json,text/csv,application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void handleFile(file);
            }}
          />
        </div>

        {parseError && (
          <div className="bt-cdm-alert" role="alert">
            {t(parseError)}
          </div>
        )}

        {preview && (
          <div className="bt-cdm-preview">
            <div className="bt-cdm-meta-grid">
              <div className="bt-cdm-meta-item">
                <span className="bt-cdm-hint">{t('Detected Timeframe')}</span>
                <strong><bdi dir="ltr">{preview.baseTf}</bdi></strong>
              </div>
              <div className="bt-cdm-meta-item">
                <span className="bt-cdm-hint">{t('Valid Bars')}</span>
                <strong><bdi dir="ltr">{preview.bars.length.toLocaleString('en-US')}</bdi></strong>
              </div>
              <div className="bt-cdm-meta-item">
                <span className="bt-cdm-hint">{t('Skipped Rows')}</span>
                <strong><bdi dir="ltr">{preview.skippedRows}</bdi></strong>
              </div>
              <div className="bt-cdm-meta-item">
                <span className="bt-cdm-hint">{t('Date Range')}</span>
                <strong>
                  <bdi dir="ltr">
                    {formatEpochInTz(preview.startTs, 'ET', true).slice(0, 10)} → {formatEpochInTz(preview.endTs, 'ET', true).slice(0, 10)}
                  </bdi>
                </strong>
              </div>
            </div>

            <div className="bt-cdm-form-grid">
              <label className="bt-cdm-field">
                <span>{t('Dataset Name')}</span>
                <input
                  className="bt-cdm-input"
                  type="text"
                  value={datasetName}
                  onChange={(e) => setDatasetName(e.target.value)}
                />
              </label>

              <label className="bt-cdm-field">
                <span>{t('Instrument Preset')}</span>
                <select
                  className="bt-cdm-select"
                  value={presetId}
                  onChange={(e) => handlePresetChange(e.target.value as CustomInstrumentPresetId)}
                >
                  {CUSTOM_INSTRUMENT_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id === 'CUSTOM' ? t('Custom') : p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="bt-cdm-field">
                <span>{t('Symbol')}</span>
                <input
                  className="bt-cdm-input"
                  type="text"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                />
              </label>

              <label className="bt-cdm-field">
                <span>{t('Point Value ($)')}</span>
                <input
                  className="bt-cdm-input"
                  type="number"
                  min={0.01}
                  step={0.5}
                  value={pointValue}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setPointValue(Math.max(0.01, v));
                  }}
                />
              </label>

              <label className="bt-cdm-field">
                <span>{t('RT Commission ($)')}</span>
                <input
                  className="bt-cdm-input"
                  type="number"
                  min={0}
                  step={0.05}
                  value={rtCommission}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setRtCommission(Math.max(0, v));
                  }}
                />
              </label>

              <label className="bt-cdm-field">
                <span>{t('Tick Size')}</span>
                <input
                  className="bt-cdm-input"
                  type="number"
                  min={0.0001}
                  step={0.01}
                  value={tickSize}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setTickSize(Math.max(0.0001, v));
                  }}
                />
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="bt-cdm-btn-secondary"
                onClick={() => setPreview(null)}
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                className="bt-cdm-btn-primary"
                onClick={() => void handleSaveAndLoad()}
              >
                {t('Save & Load into Replay')}
              </button>
            </div>
          </div>
        )}

        <div>
          <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Database size={13} aria-hidden="true" />
            <span>{t('Saved Custom Datasets')} (<bdi dir="ltr">{savedList.length}</bdi>)</span>
          </div>
          {savedList.length === 0 ? (
            <div className="bt-cdm-hint">{t('No custom datasets saved in IndexedDB yet.')}</div>
          ) : (
            <div className="bt-cdm-saved-list">
              {savedList.map((ds) => (
                <div key={ds.id} className="bt-cdm-saved-row">
                  <div>
                    <strong><bdi dir="ltr">{ds.name}</bdi></strong>{' '}
                    <span className="bt-cdm-hint">
                      <bdi dir="ltr">
                        ({ds.symbol} · {ds.baseTf} · {ds.barCount.toLocaleString('en-US')} bars · ${ds.pointValue}/pt)
                      </bdi>
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="bt-cdm-btn-secondary"
                      onClick={() => void handleLoadSaved(ds.id)}
                    >
                      {activeDatasetId === ds.id ? t('Active') : t('Load')}
                    </button>
                    <button
                      type="button"
                      className="bt-cdm-btn-secondary"
                      aria-label={t('Delete dataset')}
                      onClick={() => void handleDeleteSaved(ds.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
};

export default CustomDatasetModal;
